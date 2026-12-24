import { blogIndexPath } from "../company/blog-paths";
import { STATUS_URL, trustPath } from "../company/trust-paths";
import { ossPath } from "../company/open-source-paths";
import { Link, useLocation } from "react-router";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { ArrowRight, ChevronDown } from "lucide-react";
import { LEGAL_DOCUMENTS } from "../legal/documents";
import { BRAND_NAME, LogoMark } from "./logo";
import { usePreferences } from "../i18n/context";
import type { Language } from "../i18n/config";
import type { TranslationKey } from "../i18n/translations";
import FooterWordmark from "./footer-wordmark";
import { TurnstileWidget, turnstileEnabled, type TurnstileHandle } from "../auth/turnstile";
import "./site-footer.css";
import { api, HostingApiError } from "../api/client";

const NEWSLETTER_COPY = {
  tr: {
    button: "Abone ol",
    pending: "Kaydediliyor…",
    success: "Onay e-postası gönderdik; bağlantıya tıklayınca abonelik başlar.",
    unreachable: "Bu e-posta adresine posta gönderilemiyor.",
    disposable: "Geçici e-posta adresleri kullanılamıyor. Lütfen her gün kullandığınız bir adresle kaydolun.",
    captcha: "Doğrulama tamamlanamadı. Lütfen tekrar deneyin.",
    invalid: "Geçerli bir e-posta adresi girin.",
    failed: "Şu anda kaydedemedik. Lütfen tekrar deneyin.",
    privacy: "Abone olarak Gizlilik Politikası'nı kabul edersiniz.",
  },
  en: {
    button: "Subscribe",
    pending: "Saving…",
    success: "We sent a confirmation email; your subscription starts when you click the link.",
    unreachable: "We can't deliver email to this address.",
    disposable: "Temporary email addresses can't be used. Please sign up with an address you use every day.",
    captcha: "We couldn't verify you're human. Please try again.",
    invalid: "Enter a valid email address.",
    failed: "We could not subscribe you right now. Please try again.",
    privacy: "By subscribing, you agree to the Privacy Policy.",
  },
  de: {
    button: "Abonnieren",
    pending: "Wird gespeichert…",
    success: "Wir haben eine Bestätigungs-E-Mail gesendet; das Abo beginnt, sobald Sie auf den Link klicken.",
    unreachable: "An diese E-Mail-Adresse können keine Nachrichten zugestellt werden.",
    disposable: "Temporäre E-Mail-Adressen können nicht verwendet werden. Bitte registrieren Sie sich mit einer Adresse, die Sie täglich nutzen.",
    captcha: "Wir konnten nicht bestätigen, dass Sie ein Mensch sind. Bitte versuchen Sie es erneut.",
    invalid: "Geben Sie eine gültige E-Mail-Adresse ein.",
    failed:
      "Wir konnten Sie jetzt nicht abonnieren. Bitte versuchen Sie es noch einmal.",
    privacy: "Mit der Anmeldung stimmen Sie der Datenschutzerklärung zu.",
  },
  fr: {
    button: "S’abonner",
    pending: "Enregistrement…",
    success: "Nous avons envoyé un e-mail de confirmation ; l’abonnement commence dès que vous cliquez sur le lien.",
    unreachable: "Impossible d’envoyer des e-mails à cette adresse.",
    disposable: "Les adresses e-mail temporaires ne sont pas acceptées. Inscrivez-vous avec une adresse que vous utilisez tous les jours.",
    captcha: "Nous n’avons pas pu vérifier que vous êtes humain. Veuillez réessayer.",
    invalid: "Saisissez une adresse e-mail valide.",
    failed: "Nous ne pouvons pas vous abonner maintenant. Veuillez réessayer.",
    privacy:
      "En vous inscrivant, vous acceptez la Politique de confidentialité.",
  },
  zh: {
    button: "订阅",
    pending: "保存中…",
    success: "我们已发送确认邮件，点击邮件中的链接后订阅才会生效。",
    unreachable: "无法向此邮箱地址发送邮件。",
    disposable: "不支持临时邮箱。请使用你日常使用的邮箱注册。",
    captcha: "无法确认你是真人，请重试。",
    invalid: "请输入有效的电子邮箱。",
    failed: "暂时无法订阅，请重试。",
    privacy: "订阅即表示你同意隐私政策。",
  },
};

/** Footer'da önem sırasına göre izlenen bağlantılar (dilden bağımsız, sabit adlar). */
const FOOTER_TRACK: Partial<Record<TranslationKey, string>> = {
  "footer.docker": "footer-docker",
  "footer.n8nHosting": "footer-n8n",
  "footer.mcpHosting": "footer-mcp-hosting",
  "footer.dockerHosting": "footer-docker-hosting",
  "footer.blog": "footer-blog",
  "footer.about": "footer-about",
  "footer.contact": "footer-contact",
  "footer.helpCenter": "footer-help",
  "footer.status": "footer-status",
  "footer.ticket": "footer-ticket",
  "footer.panel": "footer-panel",
};

/** lucide bu sürümde marka ikonlarını içermiyor; basit inline SVG'ler kullanıyoruz. */
type SocialLink = {
  label: string;
  href: string;
  path: string;
  languages?: Language[];
};

const SOCIALS: SocialLink[] = [
  {
    label: "GitHub",
    href: "https://github.com/deployvera",
    path: "M12 .5C5.73.5.5 5.73.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.54-3.88-1.54-.53-1.34-1.29-1.7-1.29-1.7-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.7 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11 11 0 0 1 5.8 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.12 3.05.74.81 1.18 1.84 1.18 3.1 0 4.43-2.69 5.4-5.25 5.69.41.36.78 1.06.78 2.14v3.17c0 .31.2.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.73 18.27.5 12 .5Z",
  },
  {
    label: "X / DeployVera",
    href: "https://x.com/deployvera",
    languages: ["en", "zh"],
    path: "M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817-5.967 6.817H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z",
  },
  {
    label: "LinkedIn / DeployVera",
    href: "https://www.linkedin.com/company/deployvera/",
    path: "M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.34V8.98h3.41v1.57h.05c.48-.9 1.63-1.85 3.35-1.85 3.58 0 4.25 2.36 4.25 5.43v6.32ZM5.32 7.41a2.07 2.07 0 1 1 0-4.14 2.07 2.07 0 0 1 0 4.14Zm1.78 13.04H3.54V8.98H7.1v11.47ZM22.23 0H1.77C.79 0 0 .77 0 1.72v20.56C0 23.23.79 24 1.77 24h20.46c.98 0 1.77-.77 1.77-1.72V1.72C24 .77 23.21 0 22.23 0Z",
  },
  {
    label: "Instagram / DeployVera",
    href: "https://www.instagram.com/deployvera/",
    languages: ["en", "zh"],
    path: "M7.8 2h8.4A5.8 5.8 0 0 1 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8A5.8 5.8 0 0 1 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2Zm-.2 2A3.6 3.6 0 0 0 4 7.6v8.8A3.6 3.6 0 0 0 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6A3.6 3.6 0 0 0 16.4 4H7.6Zm9.65 1.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z",
  },
  {
    label: "X / DeployVera Türkiye",
    href: "https://x.com/deployvera_tr",
    languages: ["tr"],
    path: "M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817-5.967 6.817H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z",
  },
  {
    label: "Instagram / DeployVera Türkiye",
    href: "https://www.instagram.com/deployvera_tr/",
    languages: ["tr"],
    path: "M7.8 2h8.4A5.8 5.8 0 0 1 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8A5.8 5.8 0 0 1 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2Zm-.2 2A3.6 3.6 0 0 0 4 7.6v8.8A3.6 3.6 0 0 0 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6A3.6 3.6 0 0 0 16.4 4H7.6Zm9.65 1.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z",
  },
];

const footerColumns = (
  lang: Language,
): Array<{
  title: TranslationKey;
  links: Array<{ label: TranslationKey; to: string }>;
}> => [
  {
    title: "footer.colPlatform",
    links: [
      { label: "footer.docker", to: "/docker" },
      { label: "footer.n8nHosting", to: lang === "tr" ? "/tr/n8n-sunucu" : "/n8n-hosting" },
    ],
  },
  {
    title: "footer.colResources",
    links: [
      { label: "footer.dockerHosting", to: lang === "tr" ? "/tr/docker-hosting" : "/en/docker-hosting" },
      {
        label: "footer.vercelAlternative",
        to:
          lang === "tr"
            ? "/tr/vercel-alternatifi"
            : lang === "zh"
              ? "/zh/vercel-alternative"
              : lang === "de"
                ? "/de/vercel-alternative"
                : lang === "fr"
                  ? "/fr/vercel-alternative"
                  : "/vercel-alternative",
      },
      { label: "footer.composeCheck", to: "/tools/compose-check" },
      { label: "footer.mcpHosting", to: "/mcp-server-hosting" },
      { label: "footer.blog", to: blogIndexPath(lang) },
    ],
  },
  {
    title: "footer.colCompany",
    links: [
      { label: "footer.about", to: "/about" },
      { label: "footer.blog", to: blogIndexPath(lang) },
      { label: "footer.contact", to: "/contact" },
    ],
  },
  {
    title: "footer.colSupport",
    links: [
      { label: "footer.helpCenter", to: "/help" },
      { label: "footer.status", to: "/status" },
      { label: "footer.ticket", to: "/clientarea/support" },
      { label: "footer.panel", to: "/clientarea" },
    ],
  },
];

function FooterLinks({title,children}:{title:string;children:ReactNode}) {
  const [expanded,setExpanded]=useState(true);
  const [armed,setArmed]=useState(false); // animate only after the visitor toggles it, never for the viewport-driven open/close
  useEffect(()=>{
    const media=matchMedia("(min-width:761px)");
    const update=()=>setExpanded(media.matches);update();
    media.addEventListener("change",update);return()=>media.removeEventListener("change",update);
  },[]);
  return <nav aria-label={title} className="footer-link-group"><details className={armed?"motion-details":undefined} open={expanded} onToggle={event=>setExpanded(event.currentTarget.open)}>
    <summary onClick={()=>setArmed(true)}><h3>{title}</h3><ChevronDown size={16} aria-hidden="true"/></summary>{children}
  </details></nav>;
}

export default function SiteFooter({
  preWordmark,
}: {
  preWordmark?: ReactNode;
}) {
  const { t, pick, lang } = usePreferences();
  const socialLinks = SOCIALS.filter(
    (social) => !social.languages || social.languages.includes(lang),
  );
  const { pathname } = useLocation();
  const newsletter = NEWSLETTER_COPY[lang];
  const [newsletterState, setNewsletterState] = useState<
    "idle" | "pending" | "success" | "invalid" | "unreachable" | "disposable" | "captcha" | "failed"
  >("idle");
  // Turnstile yalnızca e-posta alanına odaklanınca yüklenir; her sayfa görüntülemesinde değil.
  const [captchaWanted, setCaptchaWanted] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const captcha = useRef<TurnstileHandle>(null);

  const subscribe = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const email = String(new FormData(form).get("email") ?? "").trim();
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setNewsletterState("invalid");
      return;
    }
    if (turnstileEnabled && !turnstileToken) {
      setCaptchaWanted(true);
      setNewsletterState("captcha");
      return;
    }
    setNewsletterState("pending");
    try {
      await api.newsletter({ email, lang, ...(turnstileToken ? { turnstileToken } : {}) });
      captcha.current?.reset();
      setNewsletterState("success");
      form.reset();
    } catch (error) {
      const code = error instanceof HostingApiError ? error.code : undefined;
      captcha.current?.reset();
      setNewsletterState(
        code === "EMAIL_DOMAIN_UNREACHABLE" ? "unreachable"
          : code === "EMAIL_DISPOSABLE" ? "disposable"
            : code === "CAPTCHA_FAILED" ? "captcha"
              : "failed",
      );
    }
  };

  const columns = footerColumns(lang);
  const platformLinks = [...columns[0].links, ...columns[1].links];
  const companyLinks = [...columns[2].links, ...columns[3].links];

  const cookieLabel = pick({tr:"Çerez tercihleri",en:"Cookie preferences",de:"Cookie-Einstellungen",fr:"Préférences des cookies",zh:"Cookie偏好"});

  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div className="site-footer-top">
          <div className="site-footer-brand">
            <Link viewTransition
              to="/"
              className="site-footer-logo"
              aria-label={`${BRAND_NAME} — ${t("nav.home")}`}
            >
              <LogoMark size={28} />
              <span>{BRAND_NAME}</span>
            </Link>
            <h2>
              {pick({
                tr: "Siz ürününüze bakın, yayın bizde.",
                en: "Ship your app. Focus on your product.",
                de: "Sie bauen das Produkt, wir halten es online.",
                fr: "Occupez-vous du produit, on s’occupe de la mise en ligne.",
                zh: "上线交给我们，你专心做产品。",
              })}
            </h2>
            <p>
              {pick({
                tr: "Kodunuzu, uygulamanızı ve verinizi tek bir yerde yönetin.",
                en: "Manage your code, applications and data in one place.",
                de: "Verwalten Sie Code, Anwendungen und Daten an einem Ort.",
                fr: "Votre code, vos applications et vos données au même endroit.",
                zh: "代码、应用和数据，在一个地方管好。",
              })}
            </p>
            <Link viewTransition={pathname !== "/"} to="/#plans" data-track="footer-plans" className="site-footer-cta">
              {t("nav.plans")}
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <div className="site-footer-cols">
            {[
              { title: "footer.colPlatform", links: platformLinks },
              { title: "footer.colCompany", links: companyLinks },
            ].map((column) => (
              <FooterLinks key={column.title} title={t(column.title as TranslationKey)}>
                <ul>
                  {column.links.map((link) => (
                    <li key={link.to}>
                      <Link viewTransition={!link.to.startsWith("/clientarea")} to={link.to} data-track={FOOTER_TRACK[link.label]}>{t(link.label)}</Link>
                    </li>
                  ))}
                  {column.title === "footer.colCompany" && <>
                    <li><Link viewTransition to={trustPath(lang)} data-track="footer-trust">{pick({tr:"Güven ve şeffaflık",en:"Trust and transparency",de:"Vertrauen und Transparenz",fr:"Confiance et transparence",zh:"信任与透明"})}</Link></li>
                    <li><Link viewTransition to={ossPath(lang)} data-track="footer-open-source">{pick({tr:"Açık kaynak programı",en:"Open-source programme",de:"Open-Source-Programm",fr:"Programme open source",zh:"开源计划"})}</Link></li>
                    <li><a href={STATUS_URL} data-track="footer-status-page" target="_blank" rel="noopener noreferrer">{pick({tr:"Canlı durum sayfası",en:"Live status page",de:"Live-Statusseite",fr:"Page d'état en direct",zh:"实时状态页面"})}</a></li>
                  </>}
                  {column.title === "footer.colPlatform" && <li><Link viewTransition to="/docs" data-track="footer-docs">{pick({tr:"Teknik dokümantasyon",en:"Technical documentation",de:"Technische Dokumentation",fr:"Documentation technique",zh:"技术文档"})}</Link></li>}
                </ul>
              </FooterLinks>
            ))}
            <FooterLinks title={t("footer.colLegal")}>
              <ul>
                {LEGAL_DOCUMENTS.map((doc) => (
                  <li key={doc.slug}>
                    <Link viewTransition to={`/legal/${doc.slug}`}>{pick(doc.short)}</Link>
                  </li>
                ))}
              </ul>
            </FooterLinks>
          </div>
        </div>

        <section className="site-footer-newsletter">
          <h3>
            {t("footer.newsletterTitleA")} {t("footer.newsletterTitleB")}
          </h3>
          <form onSubmit={(event) => void subscribe(event)} noValidate>
            <label htmlFor="newsletter-email" className="sr-only">
              {t("footer.emailLabel")}
            </label>
            <div className="site-footer-field">
              <input
                id="newsletter-email"
                type="email"
                name="email"
                onChange={() => setNewsletterState("idle")}
                onFocus={() => { if (turnstileEnabled) setCaptchaWanted(true); }}
                autoComplete="email"
                placeholder={t("auth.emailPlaceholder")}
                aria-invalid={newsletterState === "invalid" ? true : undefined}
                aria-describedby="newsletter-message newsletter-privacy"
              />
              <button type="submit" disabled={newsletterState === "pending"}>
                {newsletterState === "pending"
                  ? newsletter.pending
                  : newsletter.button}
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            </div>
            {turnstileEnabled && captchaWanted && <TurnstileWidget ref={captcha} onToken={setTurnstileToken} />}
            <p
              id="newsletter-message"
              role="status"
              className="site-footer-status"
              data-state={newsletterState}
            >
              {newsletterState === "success"
                ? newsletter.success
                : newsletterState === "invalid"
                  ? newsletter.invalid
                  : newsletterState === "unreachable"
                    ? newsletter.unreachable
                    : newsletterState === "disposable"
                      ? newsletter.disposable
                      : newsletterState === "captcha"
                        ? newsletter.captcha
                        : newsletterState === "failed"
                          ? newsletter.failed
                          : ""}
            </p>
            <p id="newsletter-privacy" className="site-footer-privacy">
              <Link viewTransition to="/legal/privacy-policy">{newsletter.privacy}</Link>
            </p>
          </form>
        </section>

        <div className="site-footer-bottom">
          <div className="site-footer-meta">
            <p className="site-footer-copyright">{t("footer.rights")}</p>
            <button
              type="button"
              className="site-footer-cookie"
              onClick={() => window.dispatchEvent(new Event("deployvera:privacy-settings"))}
            >
              {cookieLabel}
            </button>
          </div>
          <div className="site-footer-socials">
            {socialLinks.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={social.label}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d={social.path} />
                </svg>
              </a>
            ))}
          </div>
        </div>
      </div>
      {preWordmark}
      <FooterWordmark />
    </footer>
  );
}
