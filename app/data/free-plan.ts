import type { Language } from "../i18n/config";
export const FREE_PLAN_ID = "container-free";
const copy = {
  tr: {
    accountLimit: "Hesap başına yalnızca 1 ücretsiz paket.",
    existing: "Bu hesapta zaten bir ücretsiz paket var. Yeni paket açmak yerine mevcut hizmetini kullanabilirsin.",
    openExisting: "Ücretsiz paketini aç",

    start: "Ücretsiz başla",
    alt: "Ücretsiz paketle başla",
    activate: "Ücretsiz etkinleştir",
    permanent: "Süre sınırı yok. Kart ve fatura da yok.",
    scope:
      "1 uygulama · 0,5 vCPU · 512 MB RAM · 2 GB SSD. Deneme süresi ve otomatik ücretliye geçiş yok.",
    resources: "Paylaşımlı altyapıda CPU, RAM ve disk limitleri pakete bağlı uygulamalar arasında ortak kullanılır.",
    paidProfile:
      "Ücretli paketler için ad, soyad ve ülkenizi tamamlayın. Türkiye için e-fatura gereği telefon, adres ve kimlik bilgileri de gerekir; Türkiye dışında faturalama bilgilerini ödemede Paddle toplar.",
    ready: "Ücretsiz paketin hazır",
  },
  en: {
    accountLimit: "One free plan per account.",
    existing: "This account already has a free plan. Use your existing service instead of creating another.",
    openExisting: "Open your free plan",

    start: "Start free",
    alt: "Or start on the free plan",
    activate: "Activate free plan",
    permanent: "No time limit. No card, no invoice.",
    scope:
      "1 app · 0.5 vCPU · 512 MB RAM · 2 GB SSD. No trial expiry or automatic paid conversion.",
    resources: "On shared infrastructure, CPU, RAM and disk limits are shared by applications within the plan.",
    paidProfile:
      "For paid plans, complete your first name, last name and country. Turkey also needs phone, address and ID details for e-invoicing; elsewhere Paddle collects billing details at checkout.",
    ready: "Your free plan is ready",
  },
  de: {
    accountLimit: "Ein kostenloser Tarif pro Konto.",
    existing: "Dieses Konto hat bereits einen kostenlosen Tarif. Nutze deinen bestehenden Dienst.",
    openExisting: "Kostenlosen Tarif öffnen",

    start: "Kostenlos starten",
    alt: "Oder mit dem kostenlosen Tarif starten",
    activate: "Kostenlosen Tarif aktivieren",
    permanent: "Dauerhaft kostenlos. Keine Karte oder Rechnung.",
    scope:
      "1 App · 0,5 vCPU · 512 MB RAM · 2 GB SSD. Kein Testablauf oder automatischer Wechsel in einen Bezahltarif.",
    resources: "Auf gemeinsamer Infrastruktur teilen sich die Anwendungen eines Tarifs CPU, RAM und Speicher.",
    paidProfile:
      "Für kostenpflichtige Tarife genügen Vorname, Nachname und Land. Für die Türkei sind wegen der E-Rechnung zusätzlich Telefon, Adresse und Ausweisdaten nötig; sonst erfasst Paddle die Rechnungsdaten beim Bezahlen.",
    ready: "Dein kostenloser Tarif ist bereit",
  },
  fr: {
    accountLimit: "Un seul forfait gratuit par compte.",
    existing: "Ce compte possède déjà un forfait gratuit. Utilisez votre service existant.",
    openExisting: "Ouvrir mon forfait gratuit",

    start: "Commencer gratuitement",
    alt: "Ou commencer avec l’offre gratuite",
    activate: "Activer le forfait gratuit",
    permanent: "Gratuit sans limite de temps. Sans carte ni facture.",
    scope:
      "1 application · 0,5 vCPU · 512 Mo RAM · 2 Go SSD. Sans expiration ni passage automatique à une offre payante.",
    resources: "Sur une infrastructure partagée, les applications du forfait partagent les limites CPU, RAM et disque.",
    paidProfile:
      "Pour les offres payantes, renseignez prénom, nom et pays. La Turquie exige aussi téléphone, adresse et pièce d’identité (e-facture) ; ailleurs, Paddle collecte les informations de facturation au paiement.",
    ready: "Votre forfait gratuit est prêt",
  },
  zh: {
    accountLimit: "每个账户仅限一个免费套餐。",
    existing: "此账户已有免费套餐，请使用现有服务，无需再次创建。",
    openExisting: "打开免费套餐",

    start: "免费开始",
    alt: "或从免费套餐开始",
    activate: "启用免费套餐",
    permanent: "不限时长。无需绑卡，不产生账单。",
    scope:
      "1 个应用 · 0.5 vCPU · 512 MB RAM · 2 GB SSD。不设试用期限，也不会自动转为付费。",
    resources: "在共享基础设施中，套餐内应用共享 CPU、内存和磁盘配额。",
    paidProfile:
      "付费套餐只需填写名、姓和国家/地区。土耳其因电子发票还需电话、地址和身份资料；其他地区的账单信息由 Paddle 在付款时收集。",
    ready: "免费套餐已准备就绪",
  },
};
export const freePlanCopy = (lang: Language) => copy[lang];
