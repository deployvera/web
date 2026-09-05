export type Language = (typeof LANGUAGES)[number];
export const DEFAULT_LANGUAGE: Language = "tr";

export const LANGUAGE_LABELS: Record<Language, { name: string; short: string }> = {
  tr: { name: "Türkçe", short: "TR" },
  en: { name: "English", short: "EN" },
  zh: { name: "中文", short: "ZH" },
};

export const THEMES = ["light", "dark", "system"] as const;
export type Theme = (typeof THEMES)[number];
// Ziyaretçi tema seçici üzerinden açıkça bir seçim yapana kadar işletim
// sistemi tercihini takip eder (bkz. app.css'teki prefers-color-scheme
// yaptığında yazılır (bkz. i18n/context.tsx#setTheme) — sayfa yüklendiğinde
// otomatik yazılmaz.
export const DEFAULT_THEME: Theme = "system";



export function isLanguage(value: unknown): value is Language {
  return typeof value === "string" && (LANGUAGES as readonly string[]).includes(value);
}

export function isTheme(value: unknown): value is Theme {
  return typeof value === "string" && (THEMES as readonly string[]).includes(value);
}

/** Sunucuda `Cookie` başlığından, istemcide `document.cookie`'den okur. */
export function readCookie(cookieHeader: string | null | undefined, name: string) {
  if (!cookieHeader) return undefined;
  for (const part of cookieHeader.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return decodeURIComponent(rest.join("="));
  }
  return undefined;
}
