import { DICTIONARIES } from "./translations";
import type { Language } from "./config";
import { internalBrandName, internalMode } from "../lib/internal-mode";
import { sanitizeBrandText } from "../lib/brand-text";
import { applyInternalCopy } from "./internal-copy";

const cleaned = new Map<Language, (typeof DICTIONARIES)[Language]>();

// Only the selected language travels with loader data. Other languages and
// their panel/admin strings never enter the initial JavaScript bundle.
export function dictionaryFor(lang: Language) {
  const dictionary = DICTIONARIES[lang];
  if (!internalMode) return dictionary;
  // Internal kurulumunda sözlük sunucuda bir kez temizlenir; HTML'e ürün adı hiç girmez.
  let result = cleaned.get(lang);
  if (!result) {
    result = Object.fromEntries(
      Object.entries(applyInternalCopy(dictionary, lang)).map(([key, value]) => [key, typeof value === "string" ? sanitizeBrandText(value, internalBrandName, true) : value]),
    ) as typeof dictionary;
    cleaned.set(lang, result);
  }
  return result;
}
