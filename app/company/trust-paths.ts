import type { Language } from "../i18n/config";

/** Trust page URL per language. de/fr stay noindex until native review (see vercel-alternates.ts). */
export const TRUST_PATHS: Record<Language, string> = {
  tr: "/tr/guven",
  en: "/en/trust",
  de: "/de/trust",
  fr: "/fr/trust",
  zh: "/zh/trust",
};

export const trustPath = (lang: Language) => TRUST_PATHS[lang] ?? TRUST_PATHS.en;

/** Indexed alternates only: tr, en, zh. */
export const TRUST_ALTERNATES = [
  { hrefLang: "tr", path: TRUST_PATHS.tr },
  { hrefLang: "en", path: TRUST_PATHS.en },
  { hrefLang: "zh", path: TRUST_PATHS.zh },
  { hrefLang: "x-default", path: TRUST_PATHS.en },
] as const;

export const STATUS_URL = "https://status.deployvera.com";
