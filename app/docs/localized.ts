import { guidesDe } from "../company/i18n-de";
import { guidesFr } from "../company/i18n-fr";
import { guidesZh } from "../company/i18n-zh";

export type AnyDocLanguage = "tr" | "en" | "de" | "fr" | "zh";
export const LOCALIZED_DOC_LANGUAGES = ["de", "fr", "zh"] as const;
export const allDocumentation: Record<AnyDocLanguage, DocPage[]> = {
  ...documentation,
};
export const isDocLanguage = (value: string | undefined): value is AnyDocLanguage => value === "tr" || value === "en" || value === "de" || value === "fr" || value === "zh";
