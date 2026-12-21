import type { Language } from "../../i18n/config";

/** First-screen (Orbit) hero and closing copy (agencies and small teams building bots, voice agents, n8n flows and MCP servers for clients). Every claim is one the product backs: containers that are not put to sleep, a flat monthly price without a usage bill, isolated containers, the first deployment done together. No customer counts or uptime figures. Plan and price lines stay API-driven in nova-home.tsx; the title and accent lines should stay short (about 28 characters at most) so the centred Orbit headline stays on two lines. The headline is problem-first (the bot stops when the laptop closes); the lead names the status quo (laptop with ngrok, a free tier that sleeps) without naming competitors. */
export type ClassicHeroCopy = {
  title: string;
  accent: string;
  lead: string;
  aiLine: string;
  closingTitle: string;
};

export const classicHeroCopy: Record<Language, ClassicHeroCopy> = {
  tr: {
    title: "Bilgisayarı kapatınca",
    accent: "müşterinin botu da mı susuyor?",
    lead: "Ses ajanınız, WhatsApp botunuz, n8n akışınız ya da MCP sunucunuz kendi konteynerinde, sabit aylık fiyatla gece gündüz çalışır. Laptopu kapatıp gidebilirsiniz; ilk webhook geldiğinde sunucu ayaktadır. İlk kurulumu sizinle birlikte yapıyoruz.",
    aiLine: "Claude bağlayıcı dizininde yer alıyor",
    closingTitle: "Kod sizden, sunucu bizden.",
  },
  en: {
    title: "Your client's bot shouldn't",
    accent: "stop when your laptop does.",
    lead: "Voice agents, WhatsApp bots, n8n flows and MCP servers each get their own always-on container at one flat monthly price. Your laptop can stay closed, and the first webhook doesn't hit a sleeping server. We'll do your first deploy with you.",
    aiLine: "Listed in the Claude connector directory",
    closingTitle: "You push code. We run the server.",
  },
  de: {
    title: "Laptop zu,",
    accent: "und der Kunden-Bot schweigt?",
    lead: "Sprach-Agenten, WhatsApp-Bots, n8n-Flows und Remote-MCP-Server bekommen jeweils einen eigenen Container, der nie schläft, zum festen Monatspreis. Sie können den Laptop zuklappen: Schon der erste Webhook trifft auf einen wachen Server. Ihr KI-Assistent kann per MCP deployen, riskante Aktionen warten auf Ihre Freigabe im Browser. Das erste Deployment machen wir gemeinsam.",
    aiLine: "Im Claude-Konnektorverzeichnis gelistet",
    closingTitle: "Sie pushen den Code, wir betreiben den Server.",
  },
  fr: {
    title: "Ordinateur fermé,",
    accent: "le bot de votre client se tait ?",
    lead: "Agents vocaux, bots WhatsApp, flux n8n et serveurs MCP distants tournent chacun dans leur conteneur, toujours allumé, à prix mensuel fixe. Vous pouvez fermer l’ordinateur : le premier webhook trouve un serveur éveillé. Votre assistant IA peut déployer via MCP, et les actions risquées attendent votre validation dans le navigateur. Nous faisons le premier déploiement avec vous.",
    aiLine: "Référencé dans l'annuaire des connecteurs Claude",
    closingTitle: "Vous poussez le code, on fait tourner le serveur.",
  },
  zh: {
    title: "笔记本一合上，",
    accent: "客户的机器人也跟着停？",
    lead: "语音机器人、WhatsApp 机器人、n8n 工作流和 MCP 服务器各自运行在不休眠的容器里，按月固定收费。笔记本尽管合上，第一个 webhook 进来时，服务器是醒着的。第一次部署，我们陪你一起完成。",
    aiLine: "已收录于 Claude 连接器目录",
    closingTitle: "你只管写代码，服务器交给我们。",
  },
};
