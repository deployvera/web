import type { Language, Localized } from "../i18n/config";

/** Direct AI integration hub: Turkish has its own URL, every other language shares the English page. */
export const AI_INTEGRATION_PATHS = { tr: "/tr/yapay-zeka-entegrasyonu", en: "/ai-integration" } as const;
export const aiIntegrationPath = (lang: Language) => (lang === "tr" ? AI_INTEGRATION_PATHS.tr : AI_INTEGRATION_PATHS.en);
/** Label of the link to the hub, shared by the hero and the homepage AI section. */
