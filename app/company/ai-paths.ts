
/** Direct AI integration hub: Turkish has its own URL, every other language shares the English page. */
export const AI_INTEGRATION_PATHS = { tr: "/tr/yapay-zeka-entegrasyonu", en: "/ai-integration" } as const;
export const aiIntegrationPath = (lang: Language) => (lang === "tr" ? AI_INTEGRATION_PATHS.tr : AI_INTEGRATION_PATHS.en);
