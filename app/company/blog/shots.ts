import type { Language } from "../../i18n/config";
import type { BlogShot } from "./types";

/** Pixel heights of public/content/blog/shots/<name>-<lang>.webp (2x, 720 px wide unless listed below). Checked by tests/unit/blog-shots.test.mjs. */
export const SHOT_WIDTH = 720;
/** Shots cropped to a narrower panel element. */
export const SHOT_WIDTHS: Partial<Record<BlogShot, number>> = { "static-publish": 652, "static-env": 652 };
export const SHOT_HEIGHTS: Record<BlogShot, Record<Language, number>> = {
  "static-settings": { tr: 434, en: 434, de: 434, fr: 434, zh: 362 },
  "static-publish": { tr: 314, en: 314, de: 346, fr: 346, zh: 314 },
  "static-env": { tr: 486, en: 486, de: 454, fr: 454, zh: 422 },
  "wizard-settings": { tr: 1448, en: 1480, de: 1512, fr: 1544, zh: 1416 },
  "wizard-advanced": { tr: 1678, en: 1758, de: 1726, fr: 1764, zh: 1504 },
  "wizard-review": { tr: 1214, en: 1174, de: 1214, fr: 1214, zh: 1214 },
  "build-running": { tr: 142, en: 142, de: 176, fr: 142, zh: 142 },
  "build-port": { tr: 232, en: 232, de: 232, fr: 232, zh: 192 },
};
export const shotPath = (shot: BlogShot, lang: Language) => `/content/blog/shots/${shot}-${lang}.webp`;
