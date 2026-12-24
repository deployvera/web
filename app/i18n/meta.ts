import { DEFAULT_LANGUAGE, type Language, isLanguage } from "./config";
import { brandText } from "../lib/brand";
import { internalMode } from "../lib/internal-mode";

/**
 * `meta` fonksiyonları React bileşeni olmadığı için hook kullanamaz;
 * dili root loader verisinden okuruz.
 */
export function langFromMatches(
  matches: ReadonlyArray<{ id: string; loaderData?: unknown } | undefined>,
): Language {
  const root = matches.find((match) => match?.id === "root");
  const lang = (root?.loaderData as { lang?: unknown } | undefined)?.lang;
  return isLanguage(lang) ? lang : DEFAULT_LANGUAGE;
}

type MetaText = Record<Language, { title: string; description?: string }>;

export const META: Record<string, MetaText> = {
  home: {
    tr: {
      title: "DeployVera — Botlar, otomasyonlar ve uygulamalar için hosting",
      description:
        "Yaptığınız uygulama ya da bot, bilgisayarı kapatınca duruyor mu? DeployVera onu gece gündüz çevrimiçi tutar; aylık fiyat sabittir. İlk kurulumu birlikte yaparız.",
    },
    en: {
      title: "DeployVera — Hosting for bots, automations and apps",
      description:
        "Built an app or bot that stops when you close your laptop? DeployVera keeps it online day and night for one fixed monthly price. We do the first setup with you.",
    },
 de: {
      title: "DeployVera — Hosting für Bots, Automationen und Apps",
      description:
        "Ihre App oder Ihr Bot stoppt, sobald der Laptop zu ist? DeployVera hält beides rund um die Uhr online, zum festen Monatspreis. Die erste Einrichtung machen wir zusammen.",
    },
 fr: {
      title: "DeployVera — Hébergement de bots, automatisations et applications",
      description:
        "Votre application ou bot s’arrête quand vous fermez l’ordinateur ? DeployVera la garde en ligne jour et nuit, à prix mensuel fixe. La première mise en ligne se fait avec vous.",
    },
    zh: {
      title: "DeployVera — 机器人、自动化与应用托管",
      description:
        "你做的应用或机器人，合上电脑就停了？DeployVera 让它日夜在线，固定月费，首次部署与你一起完成。",
    },
  },
  // Düz `/` x-default'tur (ziyaretçi diline göre açılır); /en ile aynı başlık/açıklamayı paylaşmasın diye ayrı kart metni.
  homeRoot: {
    tr: {
      title: "DeployVera — Bot ve uygulamalar için 7/24 çalışan hosting",
      description: "Botunuzu, otomasyonunuzu ya da uygulamanızı sabit aylık fiyatla 7/24 çevrimiçi tutun. GitHub veya GitLab’dan bağlayın, Dockerfile ya da Railpack ile yayınlayın.",
    },
    en: {
      title: "DeployVera — Always-on hosting for your bots and apps",
      description: "Keep your bot, automation or app online 24/7 for one fixed monthly price. Connect GitHub or GitLab and deploy from a Dockerfile or Railpack.",
    },
    de: {
      title: "DeployVera — Hosting rund um die Uhr für Bots und Apps",
      description: "Halten Sie Bot, Automation oder App rund um die Uhr online, zu einem festen Monatspreis. GitHub oder GitLab verbinden, mit Dockerfile oder Railpack deployen.",
    },
    fr: {
      title: "DeployVera — Hébergement 24 h/24 pour bots et applications",
      description: "Gardez votre bot, automatisation ou application en ligne 24 h/24 à prix mensuel fixe. Connectez GitHub ou GitLab, déployez avec Dockerfile ou Railpack.",
    },
    zh: {
      title: "DeployVera — 机器人与应用 7×24 托管",
      description: "固定月费，让机器人、自动化和应用 7×24 在线。连接 GitHub 或 GitLab，用 Dockerfile 或 Railpack 部署。",
    },
  },
  login: {
    tr: { title: "Giriş Yap — DeployVera" },
    en: { title: "Sign in — DeployVera" },
 de: { title: "Anmelden — DeployVera" },
 fr: { title: "Connexion — DeployVera" },
    zh: { title: "登录 — DeployVera" },
  },
  register: {
    tr: { title: "Kayıt Ol — DeployVera" },
    en: { title: "Sign up — DeployVera" },
 de: { title: "Registrieren — DeployVera" },
 fr: { title: "Inscription — DeployVera" },
    zh: { title: "注册 — DeployVera" },
  },
  verifyOtp: {
    tr: { title: "Hesap Doğrulama — DeployVera" },
    en: { title: "Verify account — DeployVera" },
 de: { title: "Prüfen des Kontos — DeployVera" },
 fr: { title: "Vérifier le compte — DeployVera" },
    zh: { title: "账户验证 — DeployVera" },
  },
  forgot: {
    tr: { title: "Şifremi Unuttum — DeployVera" },
    en: { title: "Forgot password — DeployVera" },
 de: { title: "Passwort vergessen — DeployVera" },
 fr: { title: "Mot de passe oublié — DeployVera" },
    zh: { title: "忘记密码 — DeployVera" },
  },
  legal: {
    tr: {
      title: "Sözleşmeler ve Politikalar — DeployVera",
      description:
        "DeployVera kullanıcı sözleşmesi, gizlilik politikası, KVKK aydınlatma metni, mesafeli satış sözleşmesi ve diğer yasal belgeler.",
    },
    en: {
      title: "Agreements and Policies — DeployVera",
      description:
        "DeployVera terms of service, privacy policy, KVKK notice, distance sales agreement and other legal documents.",
    },
 de: {
      title: "Vereinbarungen und Politiken — DeployVera",
      description:
        "DeployVera Nutzungsbedingungen, Datenschutzerklärung, KVKK-Meldung, Fernabsatzvertrag und andere rechtliche Dokumente.",
    },
 fr: {
      title: "Accords et politiques — DeployVera",
      description:
        "DeployVera conditions de service, politique de confidentialité, avis KVKK, contrat de vente à distance et autres documents juridiques.",
    },
    zh: {
      title: "协议与政策 — DeployVera",
      description: "DeployVera 用户协议、隐私政策、KVKK 声明、远程销售协议及其他法律文件。",
    },
  },
  dashboard: {
    tr: { title: "Panel — DeployVera" },
    en: { title: "Dashboard — DeployVera" },
 de: { title: "Dashboard — DeployVera" },
 fr: { title: "Tableau de bord — DeployVera" },
    zh: { title: "控制台 — DeployVera" },
  },
  services: {
    tr: { title: "Hizmetlerim — DeployVera" },
    en: { title: "My services — DeployVera" },
 de: { title: "Meine Dienste — DeployVera" },
 fr: { title: "Mes services — DeployVera" },
    zh: { title: "我的服务 — DeployVera" },
  },
  domains: {
    tr: { title: "Alan Adları — DeployVera" },
    en: { title: "Domains — DeployVera" },
 de: { title: "Domänen — DeployVera" },
 fr: { title: "Domaines — DeployVera" },
    zh: { title: "域名 — DeployVera" },
  },
  invoices: {
    tr: { title: "Faturalar — DeployVera" },
    en: { title: "Invoices — DeployVera" },
 de: { title: "Rechnungen — DeployVera" },
 fr: { title: "Factures — DeployVera" },
    zh: { title: "账单 — DeployVera" },
  },
  support: {
    tr: { title: "Destek — DeployVera" },
    en: { title: "Support — DeployVera" },
 de: { title: "Unterstützung — DeployVera" },
 fr: { title: "Soutien — DeployVera" },
    zh: { title: "支持 — DeployVera" },
  },
  feedback: {
    tr: { title: "Geri Bildirim — DeployVera" },
    en: { title: "Feedback — DeployVera" },
 de: { title: "Rückkopplung — DeployVera" },
 fr: { title: "Commentaires — DeployVera" },
    zh: { title: "反馈 — DeployVera" },
  },
  profile: {
    tr: { title: "Profil — DeployVera" },
    en: { title: "Profile — DeployVera" },
 de: { title: "Profil — DeployVera" },
 fr: { title: "Profil — DeployVera" },
    zh: { title: "个人资料 — DeployVera" },
  },
  settings: {
    tr: { title: "Ayarlar — DeployVera" },
    en: { title: "Settings — DeployVera" },
 de: { title: "Einstellungen — DeployVera" },
 fr: { title: "Paramètres — DeployVera" },
    zh: { title: "设置 — DeployVera" },
  },
  deployments: {
    tr: { title: "Dağıtımlar — DeployVera" },
    en: { title: "Deployments — DeployVera" },
 de: { title: "Einsatzmöglichkeiten — DeployVera" },
 fr: { title: "Déploiement — DeployVera" },
    zh: { title: "部署 — DeployVera" },
  },
  domainConnect: {
    tr: { title: "Alan Adı Bağla — DeployVera" },
    en: { title: "Connect a Domain — DeployVera" },
    de: { title: "Domain verbinden — DeployVera" },
    fr: { title: "Connecter un domaine — DeployVera" },
    zh: { title: "连接域名 — DeployVera" },
  },
  domainRegister: {
    tr: { title: "Alan Adı Kaydet — DeployVera" },
    en: { title: "Register a Domain — DeployVera" },
 de: { title: "Eine Domain registrieren — DeployVera" },
 fr: { title: "Enregistrer un domaine — DeployVera" },
    zh: { title: "注册域名 — DeployVera" },
  },
  order: {
    tr: { title: "Yeni Hizmet Al — DeployVera" },
    en: { title: "Add a Service — DeployVera" },
 de: { title: "Einen Dienst hinzufügen — DeployVera" },
 fr: { title: "Ajouter un service — DeployVera" },
    zh: { title: "新增服务 — DeployVera" },
  },
  notFound: {
    tr: { title: "Belge bulunamadı — DeployVera" },
    en: { title: "Document not found — DeployVera" },
 de: { title: "Nicht gefundenes Dokument — DeployVera" },
 fr: { title: "Document introuvable — DeployVera" },
    zh: { title: "未找到文件 — DeployVera" },
  },
};

/** Kanonik alan adı — Open Graph/Twitter Card `url` ve `image` alanları için. */
export const SITE_URL = "https://deployvera.com";

export function canonicalTag(path: string): Record<string, string> {
  return { tagName: "link", rel: "canonical", href: `${SITE_URL}${path}` };
}

/** Stable language URLs plus the visitor-language-aware x-default homepage. */
export function homeAlternateTags(): Array<Record<string, string>> {
  return [
    { tagName: "link", rel: "alternate", hrefLang: "tr", href: `${SITE_URL}/tr` },
    { tagName: "link", rel: "alternate", hrefLang: "en", href: `${SITE_URL}/` },
    { tagName: "link", rel: "alternate", hrefLang: "zh", href: `${SITE_URL}/zh` },
    { tagName: "link", rel: "alternate", hrefLang: "x-default", href: `${SITE_URL}/` },
  ];
}

/**
 * Paylaşım kartı görseli (1200×630). `zh` için ayrı bir kart tasarlanmadı;
 * İngilizce kart nötr bir yedek olarak kullanılıyor.
 */
const OG_IMAGE_VERSION = "bots-1";
const OG_IMAGE: Record<Language, string> = {
  tr: `${SITE_URL}/brand/og/deployvera-og-image-tr.png?v=${OG_IMAGE_VERSION}`,
  en: `${SITE_URL}/brand/og/deployvera-og-image.png?v=${OG_IMAGE_VERSION}`,
 de: `${SITE_URL}/brand/og/deployvera-og-image.png?v=${OG_IMAGE_VERSION}`,
 fr: `${SITE_URL}/brand/og/deployvera-og-image.png?v=${OG_IMAGE_VERSION}`,
  zh: `${SITE_URL}/brand/og/deployvera-og-image.png?v=${OG_IMAGE_VERSION}`,
};

const OG_LOCALE: Record<Language, string> = {
  tr: "tr_TR",
  en: "en_US",
 de: "de_DE",
 fr: "fr_FR",
  zh: "zh_CN",
};

/**
 * X/Twitter, LinkedIn, WhatsApp gibi platformların bir bağlantıyı
 * paylaşırken gösterdiği kart (görsel + başlık + açıklama) bu etiketlerden
 * okunur. `metaFor` bunu otomatik ekliyor; `metaFor` kullanmayan sayfa
 * (ör. company/*.tsx) kendi `meta()`'sında doğrudan çağırabilir.
 */
export function ogTags({
  title,
  description,
  path = "/",
  lang = DEFAULT_LANGUAGE,
  type = "website",
  image,
  imageAlt,
  imageWidth = 1200,
  imageHeight = 630,
}: {
  title: string;
  description?: string;
  path?: string;
  lang?: Language;
  type?: "website" | "article";
  image?: string;
  imageAlt?: string;
  imageWidth?: number;
  imageHeight?: number;
}): Array<Record<string, string>> {
  const url = `${SITE_URL}${path}`;
  const imageUrl = image
    ? image.startsWith("http") ? image : `${SITE_URL}${image}`
    : OG_IMAGE[lang] ?? OG_IMAGE[DEFAULT_LANGUAGE];
  const tags: Array<Record<string, string>> = [
    { property: "og:site_name", content: "DeployVera" },
    { property: "og:type", content: type },
    { property: "og:url", content: url },
    { property: "og:locale", content: OG_LOCALE[lang] ?? OG_LOCALE[DEFAULT_LANGUAGE] },
    { property: "og:title", content: title },
    { property: "og:image", content: imageUrl },
    { property: "og:image:width", content: String(imageWidth) },
    { property: "og:image:height", content: String(imageHeight) },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:site", content: "@deployvera" },
    { name: "twitter:title", content: title },
    { name: "twitter:image", content: imageUrl },
  ];
  if (description) {
    tags.push({ property: "og:description", content: description });
    tags.push({ name: "twitter:description", content: description });
  }
  if (imageAlt) {
    tags.push({ property: "og:image:alt", content: imageAlt });
    tags.push({ name: "twitter:image:alt", content: imageAlt });
  }
  return tags;
}

/**
 * Bir sayfa için başlık/açıklama + Open Graph/Twitter Card meta etiketlerini
 * üretir. `path`, paylaşım kartındaki `og:url`'ü doğru gösterebilmek için
 * verilir (ör. `/tr` gibi dile sabitlenmiş takma adlar).
 *
 * Kart dili (`og:*`/`twitter:*`) sayfanın görüntülendiği `lang`'den
 * KASITLI olarak bağımsız: X/Discord/LinkedIn/Reddit gibi paylaşım
 * botları ziyaretçi gibi bir Accept-Language taşımaz, bu yüzden `lang`'e
 * bırakılırsa hepsi sunucunun varsayılan diline (tr) düşerdi. Kural basit:
 * Dile sabitlenmiş yollar her zaman kendi kart dilini kullanır.
 */
export function metaFor(page: keyof typeof META, lang: Language, path?: string): Array<Record<string, unknown>> {
  // `/en` serves the same English home as `/`; fold it into `/` so only one URL is indexed.
  if (page === "home" && path === "/en") return metaFor("homeRoot", lang, "/");
  const entry = META[page][lang] ?? META[page][DEFAULT_LANGUAGE];
  const tags: Array<Record<string, string>> = [{ title: brandText(entry.title) }];
  if (entry.description) {
    tags.push({ name: "description", content: brandText(entry.description) });
  }
  // Internal kurulumu herkese açık değildir: sosyal kart, canonical ve hreflang etiketi üretilmez.
  if (internalMode) return tags;
  const cardLang: Language = path === "/tr" || path?.startsWith("/tr/")
    ? "tr"
    : path === "/zh" || path?.startsWith("/zh/")
      ? "zh"
      : "en";
  const cardEntry = META[page][cardLang] ?? META[page][DEFAULT_LANGUAGE];
  tags.push(...ogTags({ title: brandText(cardEntry.title), description: cardEntry.description && brandText(cardEntry.description), path: path ?? "/", lang: cardLang }));
  if (path) tags.push(canonicalTag(path));
  if (page.startsWith("home")) tags.push(...homeAlternateTags());

  // Hesap/panel sayfalarının robots meta'sı app/root.tsx'te tek yerden üretilir
  // (publicationFor.noindex); burada ikinci bir etiket eklenmez.
  return tags;
}
