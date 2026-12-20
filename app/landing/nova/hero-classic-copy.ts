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
    aiLine: "Claude bağlayıcı dizininde yer alıyor",
  },
  en: {
    title: "Your client's bot shouldn't",
    accent: "stop when your laptop does.",
    aiLine: "Listed in the Claude connector directory",
  },
  de: {
    aiLine: "Im Claude-Konnektorverzeichnis gelistet",
  },
  fr: {
    aiLine: "Référencé dans l'annuaire des connecteurs Claude",
  },
  zh: {
    title: "笔记本一合上，",
    accent: "客户的机器人也跟着停？",
    aiLine: "已收录于 Claude 连接器目录",
  },
};
