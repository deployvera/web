import type { Language } from "../i18n/config";
import type { LegalSection } from "./documents";
import en from "./translations/en";
import de from "./translations/de";
import fr from "./translations/fr";
import zh from "./translations/zh";

// Keep translations in the legal route chunk, outside the shared footer catalogue.
export const LEGAL_TRANSLATIONS: Record<Exclude<Language, "tr">, Record<string, LegalSection[]>> = { en, de, fr, zh };
