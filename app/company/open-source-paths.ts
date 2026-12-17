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

/** Badge files in public/badge (deployed-on-deployvera.svg is the org badge from deployvera/.github badges/) and the UTM link the analytics tracker already records. */
export const OSS_BADGE = { dark: "/badge/deployed-on-deployvera.svg", light: "/badge/deployed-on-light.svg" } as const;
/** utm_content carries the project name (a-z 0-9 . _ - only, max 80: analytics.tsx drops anything else). */
export const ossBadgeLink = (project: string, medium: "badge" | "footer" = "badge") =>
  `https://deployvera.com/?utm_source=${medium === "badge" ? "github" : "website"}&utm_medium=${medium}&utm_campaign=deployed-on&utm_content=${project}`;
export const ossBadgeMarkdown = (project: string) =>
  `[![Deployed on DeployVera](https://deployvera.com${OSS_BADGE.dark})](${ossBadgeLink(project)})`;
