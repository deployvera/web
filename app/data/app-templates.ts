import type { Localized } from "../i18n/config";

const L = (tr: string, en: string, zh: string, de: string, fr: string): Localized => ({ tr, en, zh, de, fr });

/**
 * Hazır uygulama şablonları: sunum verisi. `available` ise `repoUrl` herkese açık şablon deposudur ve
 * panel normal dağıtım akışıyla ondan kurar (API'de ayrı şablon uç noktası yok).
 */
export type AppTemplate = {
  id: "n8n" | "whatsapp-bot" | "mcp-server" | "voice-webhook" | "coolify" | "openclaw";
  name: string;
  tagline: Localized;
  available: boolean;
  /** Sihirbazı dolduran herkese açık şablon deposu; yalnız `available` iken kullanılır. */
  repoUrl?: string;
  port?: string;
  /** İlk ziyaretçiye açık kurulum ekranı sunan uygulamalar: dağıtım önizleme parolasıyla başlar. */
  previewProtected?: boolean;
  /** Kurulumdan önce gösterilen kısa notlar. */
  ownerNote?: Localized;
  dataWarning?: Localized;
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
    previewProtected: true,
    ownerNote: L(
      "n8n ilk ziyaretçiden sahip hesabı ister: önce siteyi önizleme parolasıyla aç ve sahip hesabını sen oluştur.",
      "n8n asks the first visitor to create the owner account: open the site with the preview password and create the owner account first.",
      "n8n 会让第一位访客创建所有者账户：请先用预览密码打开站点并创建所有者账户。",
      "n8n verlangt vom ersten Besucher das Anlegen des Inhaber-Kontos: Öffnen Sie die Seite zuerst mit dem Vorschau-Passwort und legen Sie das Konto an.",
      "n8n demande au premier visiteur de créer le compte propriétaire : ouvrez d’abord le site avec le mot de passe d’aperçu et créez-le.",
    ),
    dataWarning: L(
      "Kalıcı veri için harici PostgreSQL bağla; bağlamazsan yeniden dağıtımda iş akışların silinir.",
      "Connect an external PostgreSQL for persistent data; without it your workflows are lost on redeploy.",
      "请连接外部 PostgreSQL 以持久保存数据；否则重新部署时工作流会丢失。",
      "Verbinden Sie für dauerhafte Daten eine externe PostgreSQL; sonst gehen Ihre Workflows beim erneuten Deployen verloren.",
      "Connectez un PostgreSQL externe pour conserver les données ; sinon vos workflows sont perdus au redéploiement.",
    ),
    tagline: L(
      "İş akışı otomasyonu, kendi sunucunda.",
      "Workflow automation on your own server.",
      "在您自己的服务器上运行工作流自动化。",
      "Workflow-Automatisierung auf Ihrem eigenen Server.",
      "Automatisation de workflows sur votre propre serveur.",
    ),
  },
  {
    id: "whatsapp-bot",
    name: "WhatsApp bot",
    available: true,
    repoUrl: "https://github.com/deployvera/deployvera-template-whatsapp-bot",
    port: "3000",
    ownerNote: L(
      "Kurulumdan sonra ortam değişkenlerine WHATSAPP_TOKEN, WHATSAPP_PHONE_NUMBER_ID, WHATSAPP_VERIFY_TOKEN ve WHATSAPP_APP_SECRET ekle; eksikse webhook istekleri reddeder. Meta'da geri çağırma adresi: https://alan-adin/webhook",
      "After install, add WHATSAPP_TOKEN, WHATSAPP_PHONE_NUMBER_ID, WHATSAPP_VERIFY_TOKEN and WHATSAPP_APP_SECRET as environment variables; until then the webhook refuses requests. Callback URL in Meta: https://your-domain/webhook",
      "安装后请添加环境变量 WHATSAPP_TOKEN、WHATSAPP_PHONE_NUMBER_ID、WHATSAPP_VERIFY_TOKEN 和 WHATSAPP_APP_SECRET；在此之前 webhook 会拒绝请求。Meta 回调地址：https://your-domain/webhook",
      "Fügen Sie nach der Installation WHATSAPP_TOKEN, WHATSAPP_PHONE_NUMBER_ID, WHATSAPP_VERIFY_TOKEN und WHATSAPP_APP_SECRET als Umgebungsvariablen hinzu; bis dahin lehnt der Webhook Anfragen ab. Callback-URL bei Meta: https://ihre-domain/webhook",
      "Après l’installation, ajoutez WHATSAPP_TOKEN, WHATSAPP_PHONE_NUMBER_ID, WHATSAPP_VERIFY_TOKEN et WHATSAPP_APP_SECRET en variables d’environnement ; d’ici là le webhook refuse les requêtes. URL de rappel chez Meta : https://votre-domaine/webhook",
    ),
    tagline: L(
      "WhatsApp Cloud API botu, uyumadan cevap verir.",
      "A WhatsApp Cloud API bot that never sleeps.",
      "永不休眠的 WhatsApp Cloud API 机器人。",
      "Ein WhatsApp-Cloud-API-Bot, der nie schläft.",
      "Un bot WhatsApp Cloud API qui ne dort jamais.",
    ),
  },
  {
    id: "mcp-server",
    name: "Remote MCP server",
    available: true,
    repoUrl: "https://github.com/deployvera/deployvera-template-mcp-server",
    port: "3000",
    ownerNote: L(
      "Kurulumdan sonra MCP_AUTH_TOKEN ortam değişkenini uzun, rastgele bir değerle ekle; eksikse sunucu her isteği reddeder. İstemcide adres https://alan-adin/mcp, başlık Authorization: Bearer <token>.",
      "After install, add the MCP_AUTH_TOKEN environment variable with a long random value; until then the server refuses every request. In your client use https://your-domain/mcp with the header Authorization: Bearer <token>.",
      "安装后请添加环境变量 MCP_AUTH_TOKEN（较长的随机值）；在此之前服务器会拒绝所有请求。客户端地址为 https://your-domain/mcp，请求头 Authorization: Bearer <token>。",
      "Fügen Sie nach der Installation die Umgebungsvariable MCP_AUTH_TOKEN mit einem langen Zufallswert hinzu; bis dahin lehnt der Server jede Anfrage ab. Im Client: https://ihre-domain/mcp mit dem Header Authorization: Bearer <token>.",
      "Après l’installation, ajoutez la variable MCP_AUTH_TOKEN avec une longue valeur aléatoire ; d’ici là le serveur refuse toute requête. Dans le client : https://votre-domaine/mcp avec l’en-tête Authorization: Bearer <token>.",
    ),
    tagline: L(
      "Claude Code ve Cursor için sürekli açık MCP sunucusu.",
      "An always-on MCP server for Claude Code and Cursor.",
      "为 Claude Code 和 Cursor 提供的常驻 MCP 服务器。",
      "Ein dauerhaft laufender MCP-Server für Claude Code und Cursor.",
      "Un serveur MCP toujours actif pour Claude Code et Cursor.",
    ),
  },
  {
    id: "voice-webhook",
    name: "Vapi tool server",
    available: true,
    repoUrl: "https://github.com/deployvera/deployvera-template-voice-webhook",
    port: "3000",
    ownerNote: L(
      "Kurulumdan sonra VOICE_WEBHOOK_SECRET ortam değişkenini ekle ve aynı değeri Vapi'de sunucu sırrı olarak gir; eksikse istekler reddedilir. Vapi sunucu adresi: https://alan-adin/tools",
      "After install, add the VOICE_WEBHOOK_SECRET environment variable and enter the same value as the server secret in Vapi; until then requests are refused. Vapi server URL: https://your-domain/tools",
      "安装后请添加环境变量 VOICE_WEBHOOK_SECRET，并在 Vapi 中填写相同的服务器密钥；在此之前请求会被拒绝。Vapi 服务器地址：https://your-domain/tools",
      "Fügen Sie nach der Installation die Umgebungsvariable VOICE_WEBHOOK_SECRET hinzu und tragen Sie denselben Wert in Vapi als Server-Secret ein; bis dahin werden Anfragen abgelehnt. Vapi-Server-URL: https://ihre-domain/tools",
      "Après l’installation, ajoutez la variable VOICE_WEBHOOK_SECRET et saisissez la même valeur comme secret serveur dans Vapi ; d’ici là les requêtes sont refusées. URL serveur Vapi : https://votre-domaine/tools",
    ),
    tagline: L(
      "Sesli ajanın araç çağrılarına uyumadan cevap veren sunucu.",
      "A server that answers your voice agent's tool calls without sleeping.",
      "不休眠地响应语音代理工具调用的服务器。",
      "Ein Server, der die Tool-Calls Ihres Voice-Agents ohne Schlafpause beantwortet.",
      "Un serveur qui répond aux appels d’outils de votre agent vocal sans jamais dormir.",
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
  confirmInstall: L("Anladım, devam et", "Got it, continue", "明白，继续", "Verstanden, weiter", "Compris, continuer"),
  previewLogin: L("Önizleme girişi (kaydet):", "Preview login (save it):", "预览登录（请保存）：", "Vorschau-Login (speichern):", "Accès aperçu (à noter) :"),
  startFromTemplate: L("Şablondan başlat", "Start from a template", "从模板开始", "Aus Vorlage starten", "Démarrer depuis un modèle"),
  soon: L("Yakında", "Coming soon", "即将推出", "Demnächst", "Bientôt"),
  ticketSubject: L("Hazır uygulama ilgisi", "Ready-made app interest", "现成应用兴趣", "Interesse an fertiger App", "Intérêt pour une application prête"),
  discover: L("Hazır uygulamaları gör", "See ready-made apps", "查看现成应用", "Fertige Apps ansehen", "Voir les applications prêtes"),
} as const;

export const APP_TEMPLATES_ORDER_PATH = "/clientarea/order?category=apps";

/** İlk kez gelen için en küçük kurulum: herkese açık, ayar istemeyen, ücretsiz pakete sığan depo. */
export const SAMPLE_APP = { id: "hello-deployvera", repoUrl: "https://github.com/deployvera/hello-deployvera", port: "3000" } as const;

export const SAMPLE_APP_COPY = {
  title: L("Henüz hazır bir depon yok mu?", "No repository ready yet?", "还没有准备好的仓库？", "Noch kein Repository bereit?", "Pas encore de dépôt prêt ?"),
  lead: L(
    "Küçük bir Node.js uygulaması kurup yayında gör. Sonra proje ayarlarında depo adresini kendi projenle değiştirirsin.",
    "Install a small Node.js app and see it live. Later, put your own repository address in the project settings.",
    "先安装一个小型 Node.js 应用，看看它上线的样子。之后可在项目设置中换成你自己的仓库地址。",
    "Installiere eine kleine Node.js-App und sieh sie live. Später trägst du in den Projekteinstellungen dein eigenes Repository ein.",
    "Installez une petite application Node.js et voyez-la en ligne. Vous mettrez ensuite l’adresse de votre dépôt dans les paramètres du projet.",
  ),
  install: L("Örnek uygulamayı kur", "Install the sample app", "安装示例应用", "Beispiel-App installieren", "Installer l’application d’exemple"),
  installing: L("Kuruluyor…", "Installing…", "安装中…", "Wird installiert…", "Installation…"),
} as const;
