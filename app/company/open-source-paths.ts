import type { Language } from "../i18n/config";

/** Open-source programme URL per language. de/fr stay noindex until native review (see vercel-alternates.ts). */
export const OSS_PATHS: Record<Language, string> = {
  tr: "/tr/acik-kaynak",
  en: "/en/open-source",
  de: "/de/open-source",
  fr: "/fr/open-source",
  zh: "/zh/open-source",
};

export const ossPath = (lang: Language) => OSS_PATHS[lang] ?? OSS_PATHS.en;
export const ossCasePath = (lang: Language, slug: string) => `${ossPath(lang)}/${slug}`;

/** Indexed alternates only: tr, en, zh. */
export const OSS_ALTERNATES = [
  { hrefLang: "tr", path: OSS_PATHS.tr },
  { hrefLang: "en", path: OSS_PATHS.en },
  { hrefLang: "zh", path: OSS_PATHS.zh },
  { hrefLang: "x-default", path: OSS_PATHS.en },
] as const;

export const ossBadgeLink = (project: string, medium: "badge" | "footer" = "badge") =>
export const ossBadgeMarkdown = (project: string) =>
  `[![Deployed on DeployVera](https://deployvera.com${OSS_BADGE.dark})](${ossBadgeLink(project)})`;
