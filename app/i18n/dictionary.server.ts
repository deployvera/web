import { DICTIONARIES } from "./translations";
import type { Language } from "./config";

// Only the selected language travels with loader data. Other languages and
// their panel/admin strings never enter the initial JavaScript bundle.
export function dictionaryFor(lang: Language) {
}
