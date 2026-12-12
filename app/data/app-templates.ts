import type { Localized } from "../i18n/config";

const L = (tr: string, en: string, zh: string, de: string, fr: string): Localized => ({ tr, en, zh, de, fr });

/**
 * Hazır uygulama şablonları: sunum verisi. `available` ise `repoUrl` herkese açık şablon deposudur ve
 * panel normal dağıtım akışıyla ondan kurar (API'de ayrı şablon uç noktası yok).
 */
export type AppTemplate = {
  name: string;
  tagline: Localized;
  available: boolean;
  /** Sihirbazı dolduran herkese açık şablon deposu; yalnız `available` iken kullanılır. */
  repoUrl?: string;
  port?: string;
};

/** Şablon kurulumunun sihirbaza gittiği yol. */
export const appTemplateInstallPath = (id: AppTemplate["id"]) => `/clientarea/deployments/new?template=${id}`;

export const APP_TEMPLATE_CATEGORY: Localized = L(
  "Hazır uygulama",
  "Ready-made apps",
  "现成应用",
  "Fertige Apps",
  "Applications prêtes",
);

export const APP_TEMPLATES: readonly AppTemplate[] = [
  {
    id: "n8n",
    name: "n8n",
    available: true,
    repoUrl: "https://github.com/deployvera/deployvera-template-n8n",
    port: "5678",
    tagline: L(
      "İş akışı otomasyonu, kendi sunucunda.",
      "Workflow automation on your own server.",
      "在您自己的服务器上运行工作流自动化。",
      "Workflow-Automatisierung auf Ihrem eigenen Server.",
      "Automatisation de workflows sur votre propre serveur.",
    ),
  },
  {
    id: "coolify",
    name: "Coolify",
    available: false,
    tagline: L(
      "Kendi PaaS panelini tek adımda kur.",
      "Run your own PaaS dashboard in one step.",
      "一步部署您自己的 PaaS 控制台。",
      "Ihr eigenes PaaS-Dashboard in einem Schritt.",
      "Votre propre tableau de bord PaaS en une étape.",
    ),
  },
  {
    id: "openclaw",
    name: "OpenClaw",
    // Kapalı: şablon açılışta yapılandırmasız ayağa kalkar; panel OPENCLAW_GATEWAY_TOKEN vermeden
    // herkese açık kurulum, ilk ziyaretçiye asistan ağ geçidini verir. Token/önizleme parolası eklenince aç.
    available: false,
    repoUrl: "https://github.com/deployvera/deployvera-template-openclaw",
    port: "18789",
    tagline: L(
      "Açık kaynak yapay zekâ asistanı, sende barınsın.",
      "An open-source AI assistant hosted by you.",
      "由您托管的开源 AI 助手。",
      "Ein Open-Source-KI-Assistent, von Ihnen gehostet.",
      "Un assistant IA open source hébergé chez vous.",
    ),
  },
];

export const APP_TEMPLATE_COPY = {
  heading: L("Hazır uygulamalar", "Ready-made apps", "现成应用", "Fertige Apps", "Applications prêtes"),
  lead: L(
    "Depo bağlamadan tek tıkla kurulan hazır uygulamalar. Kurulu olmayanlar için ilgini bildir, açıldığında haber verelim.",
    "Ready-made apps you install in one click, no repository needed. For those not open yet, tell us you are interested and we will let you know.",
    "无需仓库、一键安装的现成应用。尚未开放的应用，请告知您的兴趣，开放后我们会通知您。",
    "Fertige Apps mit Ein-Klick-Installation, ganz ohne Repository. Für noch nicht offene Apps melden Sie Interesse, wir informieren Sie.",
    "Des applications prêtes à installer en un clic, sans dépôt. Pour celles pas encore ouvertes, signalez votre intérêt et nous vous préviendrons.",
  ),
  notify: L("İlgi bildir / Haber ver", "Notify me", "通知我", "Benachrichtigen", "Me prévenir"),
  sending: L("Gönderiliyor…", "Sending…", "发送中…", "Wird gesendet…", "Envoi…"),
  sent: L("Kaydedildi, haber vereceğiz", "Noted, we will let you know", "已记录，我们会通知您", "Notiert, wir melden uns", "Noté, nous vous préviendrons"),
  failed: L("Gönderilemedi, tekrar dene", "Could not send, try again", "发送失败，请重试", "Senden fehlgeschlagen, erneut versuchen", "Échec de l’envoi, réessayez"),
  install: L("Kur", "Install", "安装", "Installieren", "Installer"),
  startFromTemplate: L("Şablondan başlat", "Start from a template", "从模板开始", "Aus Vorlage starten", "Démarrer depuis un modèle"),
  soon: L("Yakında", "Coming soon", "即将推出", "Demnächst", "Bientôt"),
  ticketSubject: L("Hazır uygulama ilgisi", "Ready-made app interest", "现成应用兴趣", "Interesse an fertiger App", "Intérêt pour une application prête"),
  discover: L("Hazır uygulamaları gör", "See ready-made apps", "查看现成应用", "Fertige Apps ansehen", "Voir les applications prêtes"),
} as const;

export const APP_TEMPLATES_ORDER_PATH = "/clientarea/order?category=apps";
