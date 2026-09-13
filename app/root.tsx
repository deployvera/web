import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  useRouteLoaderData,
} from "react-router";

import type { Route } from "./+types/root";
import {
  DEFAULT_LANGUAGE,
  DEFAULT_THEME,
  THEME_COOKIE,
  isTheme,
  readCookie,
  type Language,
  type Theme,
} from "./i18n/config";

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


  return {
    theme: isTheme(rawTheme) ? rawTheme : DEFAULT_THEME,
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
export function headers(_: Route.HeadersArgs) {
  const configuredApi = import.meta.env.VITE_API_URL;
  try {
    if (configuredApi) apiOrigin = new URL(configuredApi).origin;
  } catch {
    // Bozuk build değişkeni CSP'yi genişletmesin; güvenli üretim adresinde kal.
  }

  // `VITE_API_URL` tanımlı değilken istemci (bkz. app/api/client.ts
  // resolveBaseUrl) API adresini çalışma anında `<sayfa-host>:8000` olarak
  // türetiyor — üretim adresi apiOrigin'de sabit kaldığı için bu istek CSP
  // tarafından reddedilirdi. Yalnızca geliştirme derlemesinde ve `.env`
  // henüz ayarlanmamışken bu yerel port için izin ekleniyor; üretim build'i
  // `import.meta.env.DEV` false olduğundan bundan etkilenmiyor.
  if (import.meta.env.DEV && !configuredApi) {
    connectSources.push("*:8000");
  }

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
    "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
  };
}

export function Layout({ children }: { children: React.ReactNode }) {
  // Hata sınırında loader verisi olmayabilir; varsayılana düşeriz.
  const data = useRouteLoaderData<typeof loader>("root");
  const lang: Language = data?.lang ?? DEFAULT_LANGUAGE;
  const theme: Theme = data?.theme ?? DEFAULT_THEME;

  return (
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Links />
        {/* JavaScript kapalıyken giriş animasyonları içeriği gizlemesin */}
        <noscript>
        </noscript>
      </head>
      <body>
        </PreferencesProvider>
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return <Outlet />;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let stack: string | undefined;

  if (isRouteErrorResponse(error)) {
    details =
        : error.statusText || details;
  } else if (import.meta.env.DEV && error && error instanceof Error) {
    details = error.message;
    stack = error.stack;
  }

  return (
  );
}
