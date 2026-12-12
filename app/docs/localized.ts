import { guidesDe } from "../company/i18n-de";
import { guidesFr } from "../company/i18n-fr";
import { guidesZh } from "../company/i18n-zh";
import { databaseWorkerDocs, errorTrackingDocs, documentation, type DocPage } from "./content";

/** Only the MCP, database + worker and error tracking articles exist in de/fr/zh; every other article stays tr/en. */
export type AnyDocLanguage = "tr" | "en" | "de" | "fr" | "zh";
export const LOCALIZED_DOC_LANGUAGES = ["de", "fr", "zh"] as const;
export const allDocumentation: Record<AnyDocLanguage, DocPage[]> = {
  ...documentation,
  de: [guidesDe.mcpDoc, databaseWorkerDocs.de, errorTrackingDocs.de],
  fr: [guidesFr.mcpDoc, databaseWorkerDocs.fr, errorTrackingDocs.fr],
  zh: [guidesZh.mcpDoc, databaseWorkerDocs.zh, errorTrackingDocs.zh],
};
export const isDocLanguage = (value: string | undefined): value is AnyDocLanguage => value === "tr" || value === "en" || value === "de" || value === "fr" || value === "zh";
