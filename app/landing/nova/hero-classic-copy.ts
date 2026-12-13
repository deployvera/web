import type { Language } from "../../i18n/config";

export type ClassicHeroCopy = {
  title: string;
  accent: string;
  lead: string;
  aiLine: string;
  closingTitle: string;
};

export const classicHeroCopy: Record<Language, ClassicHeroCopy> = {
  tr: {
  },
  en: {
    aiLine: "Listed in the Claude connector directory",
  },
  de: {
    aiLine: "Im Claude-Konnektorverzeichnis gelistet",
  },
  fr: {
    aiLine: "Référencé dans l'annuaire des connecteurs Claude",
  },
  zh: {
    aiLine: "已收录于 Claude 连接器目录",
  },
};
