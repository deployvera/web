import { ConfirmationProvider } from "./components/confirmation-dialog";
import {brandAssets} from "./components/brand-assets";
import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Link,
  redirect,
  redirectDocument,
  Scripts,
  ScrollRestoration,
  useRouteLoaderData,
} from "react-router";

import type { Route } from "./+types/root";
import appStyles from "./app.css?inline";
import interLatinUrl from "./assets/fonts/inter-latin.woff2?url";
import { dictionaryFor } from "./i18n/dictionary.server";
import { languageForRequest } from "./i18n/request-language.server";
import {
  DEFAULT_LANGUAGE,
  DEFAULT_THEME,
  THEME_COOKIE,
  isTheme,
  readCookie,
  type Language,
  type Theme,
} from "./i18n/config";
import { PreferencesProvider, usePreferences } from "./i18n/context";
import { parseSessionHint, readSessionHint, SESSION_HINT_COOKIE } from "./api/session";
import { useEffect, useState } from "react";
import PageShell from "./components/page-shell";
import MarketingMeasurement from "./marketing/analytics";
import MeasurementChoicePanel from "./marketing/measurement-choice";
import VisitorAnalytics from "./marketing/visitor-analytics-loader";
import { UMAMI_ORIGIN } from "./marketing/visitor-analytics";
import Memorial from "./memorial/memorial";
import { isMemorialActive, memorialAnniversary } from "./memorial/date";
import { installStaleAssetReload, reloadOnceForChunkError } from "./stale-asset-reload";
import { PanelErrorShell } from "./components/panel-error-shell";
import { glitchtipOrigin } from "./observability/config";
import { initErrorTracking, reportRouteError } from "./observability/client";
import ComingSoon from "./publication/coming-soon";
import { NOINDEX, publicationFor } from "./publication/publication.server";
import { internalBrandName, internalMode } from "./lib/internal-mode";
import { internalGuard } from "./lib/internal-guard";
import { brandName } from "./lib/brand";

export const middleware: Route.MiddlewareFunction[] = [async ({ request }, next) => {
  // Internal kurulumunda tek merkezi koruma: herkese açık sayfalar girişe, makine dosyaları 404'e gider.
  if (internalMode) {
    const url = new URL(request.url);
    const decision = internalGuard(url.pathname);
    const headers = { "Cache-Control": "private, no-store", "X-Robots-Tag": NOINDEX };
    if (decision.action === "notfound") return new Response("Not Found", { status: 404, headers });
    if (decision.action === "redirect") return redirectDocument(decision.to, { status: 302, headers });
  }
  const publication = publicationFor(new URL(request.url));
  if (publication.destination) {
    return redirectDocument(publication.destination, {
      status: publication.redirectStatus,
      headers: { "Cache-Control": "private, no-store", ...(publication.noindex ? { "X-Robots-Tag": NOINDEX } : {}) },
    });
  }
  const response = await next();
  if (publication.noindex) response.headers.set("X-Robots-Tag", NOINDEX);
  return response;
}];

const internalLinks = [
  { rel: "icon", href: "/brand/internal/mark.svg", type: "image/svg+xml" },
  { rel: "manifest", href: "/internal.webmanifest" },
];

export const links: Route.LinksFunction = () => internalMode ? internalLinks : [
  { rel:"icon",href:brandAssets.svg,type:"image/svg+xml" },
  { rel:"icon",href:brandAssets.png32,type:"image/png",sizes:"32x32" },
  // Google Search favicons must be a multiple of 48px; offer 48/96/192 so it picks the current mark.
  { rel:"icon",href:brandAssets.png48,type:"image/png",sizes:"48x48" },
  { rel:"icon",href:brandAssets.png96,type:"image/png",sizes:"96x96" },
  { rel:"icon",href:brandAssets.png192,type:"image/png",sizes:"192x192" },
  { rel:"shortcut icon",href:brandAssets.ico,type:"image/x-icon" },
  { rel:"apple-touch-icon",href:brandAssets.apple,sizes:"180x180" },
  { rel:"mask-icon",href:brandAssets.mask,color:"#06080b" },
  { rel:"manifest",href:brandAssets.manifest },
  // Inter (latin) is font-display: optional; preloading lets the hero headline use it on the first visit.
  { rel:"preload",href:interLatinUrl,as:"font",type:"font/woff2",crossOrigin:"anonymous" },
];

/**
 * Tema, dil ve oturum ipucunu çerezden okuruz; böylece sunucu render'ı
 * istemciyle birebir aynı olur (hydration uyumsuzluğu ve tema sıçraması
 * olmaz).
 *
 * Oturum ipucu gizli veri taşımaz ve güvenlik sınırı değildir — yalnızca
 * "girişli mi çizelim" sorusuna cevap verir. Asıl doğrulama her zaman
 * API'nin jetonu kabul etmesi.
 */
export function loader({ request }: Route.LoaderArgs) {
  const cookie = request.headers.get("Cookie");
  const rawTheme = readCookie(cookie, THEME_COOKIE);
  const rawSession = readCookie(cookie, SESSION_HINT_COOKIE);

  const url = new URL(request.url);
  const { comingSoon, noindex, panel } = publicationFor(url);
  const { pathname } = url;
  const sessionUser = parseSessionHint(rawSession ?? undefined) ?? null;

  // Yönetim yolunun istemcide 404 görünmesi yetmez: yetkisiz doğrudan
  // istekler HTTP seviyesinde de gerçekten "bulunamadı" dönsün. Böylece
  // tarayıcı, bot ve gözlem araçları yanıltıcı bir 200 kaydetmez.
  // Yönetici olmayan oturum da aynı yanıtı alır: bu alanın varlığına dair hiçbir şey görmesin.
  if ((pathname === "/tiramisu" || pathname.startsWith("/tiramisu/")) && sessionUser?.role !== "admin") {
    throw new Response(null, { status: 404, statusText: "Not Found" });
  }

  // Oturumsuz müşteri alanını istemcide boş bir kabuk çizdikten sonra değil,
  // doğrudan sunucu yanıtında girişe gönder. Böylece yenilemede görülen boş
  // ekran / "oturum kontrol ediliyor" parlaması ortadan kalkar.
  if ((pathname.startsWith("/clientarea") || pathname === "/oauth/authorize" || pathname.startsWith("/approve/")) && !sessionUser) {
    const next = `${pathname}${url.search}`;
    throw redirect(`/login?next=${encodeURIComponent(next)}`);
  }

  // Dil önekli pazarlama adresleri sabit dilde render edilir; karar sayfa loader'larıyla ortak.
  const lang = languageForRequest(request);
  return {
    lang,
    dictionary: dictionaryFor(lang),
    theme: isTheme(rawTheme) ? rawTheme : DEFAULT_THEME,
    sessionUser,
    publication: { comingSoon, noindex, panel },
    documentation: pathname === "/docs" || pathname.startsWith("/docs/"),
    memorial: isMemorialActive() ? memorialAnniversary() : null,
  };
}

/**
 * SSR çıktısı `deployvera_lang`/`deployvera_theme` çerezlerine göre değişiyor
 * (farklı dilde/temada tamamen farklı HTML üretiliyor), ama `Vary: Cookie`
 * olmadan bir CDN veya paylaşımlı proxy yanıtı yalnızca URL'e göre
 * önbelleğe alır — ilk ziyaretçinin dili/teması herkese servis edilir.
 * Hiçbir alt route kendi `headers()` fonksiyonunu tanımlamadığı için bu,
 * React Router'ın miras mekanizmasıyla (bkz. `getDocumentHeadersImpl`)
 * tüm rotalara aktarılır.
 */
/**
 * Workspace derlemesinde `VITE_API_URL` yoksa istemci API'yi `<sayfa-host>:<VITE_API_PORT|8000>` adresinde arar
 * (app/api/client.ts resolveBaseUrl). headers() isteği görmediği için CSP yalnız o portu, sayfanın şemasıyla açar.
 */
export const internalDefaultApiSource = (port: string = import.meta.env.VITE_API_PORT ?? "8000") => `*:${port}`;

export function headers(_: Route.HeadersArgs) {
  const internalPanel = process.env.INTERNAL_PANEL_ONLY === "true";
  const configuredApi = import.meta.env.VITE_API_URL;
  let apiOrigin = internalMode ? "" : "https://api.deployvera.com";
  try {
    if (configuredApi) apiOrigin = new URL(configuredApi).origin;
  } catch {
    // Bozuk build değişkeni CSP'yi genişletmesin; güvenli üretim adresinde kal.
  }

  const connectSources: string[] = internalMode ? ["'self'", ...(apiOrigin ? [apiOrigin] : [])] : ["'self'", apiOrigin, "https://*.paddle.com", "https://www.google-analytics.com", "https://region1.google-analytics.com", "https://www.googleadservices.com", UMAMI_ORIGIN];
  const errorTrackingOrigin = glitchtipOrigin();
  if (errorTrackingOrigin) connectSources.push(errorTrackingOrigin);
  // `VITE_API_URL` tanımlı değilken istemci (bkz. app/api/client.ts
  // resolveBaseUrl) API adresini çalışma anında `<sayfa-host>:8000` olarak
  // türetiyor — üretim adresi apiOrigin'de sabit kaldığı için bu istek CSP
  // tarafından reddedilirdi. Yalnızca geliştirme derlemesinde ve `.env`
  // henüz ayarlanmamışken bu yerel port için izin ekleniyor; üretim build'i
  // `import.meta.env.DEV` false olduğundan bundan etkilenmiyor.
  if (import.meta.env.DEV && !configuredApi) {
    connectSources.push("*:8000");
  } else if (internalMode && !configuredApi) {
    connectSources.push(internalDefaultApiSource());
  }

  const contentSecurityPolicy = (internalMode ? [
    "default-src 'self'",
    "base-uri 'self'",
    "frame-ancestors 'none'",
    "object-src 'none'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline'",
    "font-src 'self' data:",
    "img-src 'self' data:",
    "frame-src 'none'",
    "media-src 'self'",
    `connect-src ${connectSources.join(" ")}`,
    "form-action 'self'",
  ] : [
    "default-src 'self'",
    "base-uri 'self'",
    "frame-ancestors 'none'",
    "object-src 'none'",
    // Asıl belge yanıtında istek-başına nonce uygulanır (entry.server).
    // Buradaki güvenli varsayılan özellikle HEAD/hata yanıtlarında inline
    // script çalıştırılmasını engeller.
    "script-src 'self' https://cdn.paddle.com https://challenges.cloudflare.com",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdn.paddle.com https://*.paddle.com",
    "font-src 'self' https://fonts.gstatic.com data:",
    "img-src 'self' data: https:",
    "frame-src 'self' https://*.paddle.com https://challenges.cloudflare.com https://veyra.deployvera.com",
    "media-src 'self' https://d2ol7oe51mr4n9.cloudfront.net",
    `connect-src ${connectSources.join(" ")}`,
    "form-action 'self' https://*.iyzipay.com https://*.paddle.com",
  ]).concat([
    // Internal kurulumu yerel HTTP adresinde çalışır; bu direktif JS ve API
    // isteklerini erişilemeyen HTTPS adresine yükseltip uygulamayı kilitler.
    ...(process.env.NODE_ENV === "production" && !internalPanel ? ["upgrade-insecure-requests"] : []),
  ]).join("; ");

  return {
    Vary: "Cookie, Accept-Language",
    // `no-store` bfcache'i de devre dışı bırakıyordu: geri tuşuna basan
    // her ziyaretçi (imza içermeyen landing/hakkımızda/yardım sayfaları
    // dahil) sayfayı sıfırdan yeniden çekiyor ve React uygulaması yeniden
    // hydrate oluyordu. `private` paylaşımlı önbelleklerin (CDN/proxy)
    // kişiselleştirilmiş HTML'i saklamasını zaten engelliyor; `no-cache`
    // tarayıcının kullanmadan önce yeniden doğrulamasını zorunlu kılıyor
    // ama bfcache'i (yalnız `no-store` engeller) etkilemiyor.
    "Cache-Control": "private, no-cache",
    "Content-Security-Policy": contentSecurityPolicy,
    "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    ...(!internalPanel ? { "Strict-Transport-Security": "max-age=31536000; includeSubDomains" } : {}),
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
  };
}

installStaleAssetReload();

export function Layout({ children }: { children: React.ReactNode }) {
  // Hata sınırında loader verisi olmayabilir; varsayılana düşeriz.
  const data = useRouteLoaderData<typeof loader>("root");
  const lang: Language = data?.lang ?? DEFAULT_LANGUAGE;
  const theme: Theme = data?.theme ?? DEFAULT_THEME;

  return (
    <html lang={lang} data-theme={theme === "system" ? undefined : theme} data-memorial={data?.memorial ? "true" : undefined}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content={data?.memorial ? "#000000" : "#06080b"} />
        {/* Paint SSR content without a second render-blocking request for base styles. */}
        <style dangerouslySetInnerHTML={{ __html: appStyles }} />
        {data?.publication.comingSoon ? <title>{brandName()} — {lang === "tr" ? "Çok yakında" : lang === "de" ? "Demnächst" : lang === "fr" ? "Bientôt disponible" : lang === "zh" ? "即将上线" : "Coming soon"}</title> : <Meta />}
        {/* Tek robots meta: route meta (i18n/meta.ts) artık robots üretmez; stricter set X-Robots-Tag başlığında. */}
        {data?.publication.noindex && <meta name="robots" content="noindex, nofollow" />}
        <Links />
        {/* JavaScript kapalıyken giriş animasyonları içeriği gizlemesin */}
        <noscript>
          <style>{`.reveal,.nova [data-reveal],.nova-console li{opacity:1!important;transform:none!important;translate:none!important;animation:none!important}.orbit-ln-i,.orbit-pill,.orbit-lead,.orbit-btn,.orbit-free,.orbit-scene{transform:none!important;translate:none!important;animation:none!important}`}</style>
        </noscript>
      </head>
      <body>
        <PreferencesProvider initialLang={lang} initialTheme={theme} dictionary={data?.dictionary}>
          <ConfirmationProvider>{data?.publication.comingSoon ? <ComingSoon /> : children}</ConfirmationProvider>
          {data?.memorial ? <Memorial years={data.memorial} /> : null}
          {!internalMode && !data?.publication.comingSoon && !data?.documentation && <><MarketingMeasurement/><MeasurementChoicePanel/></>}
          {!internalMode && !data?.publication.comingSoon && <VisitorAnalytics />}
        </PreferencesProvider>
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  // After hydration and idle time; the SDK is a separate lazy chunk.
  useEffect(() => initErrorTracking(), []);
  return <Outlet />;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  const { lang } = usePreferences();
  const copy = {
    tr: { error: "Bir sorun oluştu", detail: "Beklenmeyen bir hata meydana geldi.", notFound: "Aradığınız sayfa bulunamadı.", home: "Ana sayfaya dön", title: `Sayfa bulunamadı — ${brandName()}` },
    en: { error: "Something went wrong", detail: "An unexpected error occurred.", notFound: "The page you requested could not be found.", home: "Back to home", title: `Page not found — ${brandName()}` },
 de: { error: "Irgendetwas ist schiefgelaufen.", detail: "Ein unerwarteter Fehler ist aufgetreten.", notFound: "Die von Ihnen angeforderte Seite konnte nicht gefunden werden.", home: "Zur Startseite", title: `Seite nicht gefunden — ${brandName()}` },
 fr: { error: "Quelque chose s'est mal passé.", detail: "Une erreur inattendue s'est produite.", notFound: "La page que vous avez demandée n'a pas pu être trouvée.", home: "Retour à l’accueil", title: `Page introuvable — ${brandName()}` },
    zh: { error: "出现问题", detail: "发生了意外错误。", notFound: "找不到您请求的页面。", home: "返回首页", title: `页面未找到 — ${brandName()}` },
  }[lang];
  useEffect(() => {
    // 4xx route responses (404, 401...) are expected; report real exceptions and 5xx.
    if (isRouteErrorResponse(error) && error.status < 500) return;
    reportRouteError(error);
  }, [error]);

  let message = copy.error;
  let details = copy.detail;
  let stack: string | undefined;
  let notFound = false;

  if (isRouteErrorResponse(error)) {
    notFound = error.status === 404;
    message = notFound ? "404" : copy.error;
    details =
      notFound
        ? copy.notFound
        : error.statusText || details;
  } else if (import.meta.env.DEV && error && error instanceof Error) {
    details = error.message;
    stack = error.stack;
  }

  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => {
    setSignedIn(Boolean(readSessionHint()));
    let store: Storage | undefined;
    try { store = window.sessionStorage; } catch { store = undefined; }
    reloadOnceForChunkError(error, store, Date.now(), () => window.location.reload());
  }, [error]);

  if (internalMode) {
    return (
      <>
        <title>{notFound ? `404 — ${brandName()}` : `${copy.error} — ${brandName()}`}</title>
        <PanelErrorShell brand={brandName()} lang={lang} notFound={notFound} signedIn={signedIn} detail={stack ? details : undefined} stack={stack} />
      </>
    );
  }

  return (
    <PageShell>
      <title>{notFound ? copy.title : `${copy.error} — ${brandName()}`}</title>
      <section className="mx-auto flex min-h-[65vh] max-w-xl flex-col items-center justify-center px-6 py-24 text-center">
        <p className="nv-mono font-medium text-accent">{brandName()}</p>
        <h1 className="mt-4 text-6xl tracking-[-0.05em] text-fg">{message}</h1>
        <p className="mt-4 text-fg-muted">{details}</p>
        <Link viewTransition
          to="/"
          className="nv-btn nv-btn-primary mt-8"
        >
          {copy.home}
        </Link>
        {stack && (
          <pre className="mt-8 w-full overflow-x-auto rounded-xl border border-line bg-surface p-4 text-left text-xs">
            <code>{stack}</code>
          </pre>
        )}
      </section>
    </PageShell>
  );
}
