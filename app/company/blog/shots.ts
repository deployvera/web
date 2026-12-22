import type { Language } from "../../i18n/config";
import type { BlogShot } from "./types";

export const SHOT_WIDTH = 720;
export const SHOT_HEIGHTS: Record<BlogShot, Record<Language, number>> = {
  "wizard-settings": { tr: 1448, en: 1480, de: 1512, fr: 1544, zh: 1416 },
  "wizard-advanced": { tr: 1678, en: 1758, de: 1726, fr: 1764, zh: 1504 },
  "wizard-review": { tr: 1214, en: 1174, de: 1214, fr: 1214, zh: 1214 },
  "build-running": { tr: 142, en: 142, de: 176, fr: 142, zh: 142 },
  "build-port": { tr: 232, en: 232, de: 232, fr: 232, zh: 192 },
};
export const shotPath = (shot: BlogShot, lang: Language) => `/content/blog/shots/${shot}-${lang}.webp`;
