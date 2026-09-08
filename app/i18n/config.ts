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
// medya sorgusu). `deployvera_theme` çerezi yalnızca kullanıcı bir seçim
// yaptığında yazılır (bkz. i18n/context.tsx#setTheme) — sayfa yüklendiğinde
// otomatik yazılmaz.
export const DEFAULT_THEME: Theme = "system";

export const LANGUAGE_COOKIE = "deployvera_lang";
export const THEME_COOKIE = "deployvera_theme";


/**
 * Sayı/tarih biçimlendirmesi için BCP-47 kodları. Tek kaynak: hem fiyatlar
 * hem disk/trafik gibi ölçüler bunu kullanmalı — aksi hâlde İngilizce
 * arayüzde "1.024 GB" gibi Türkçe binlik ayırıcılı, yanlış okunan
 * değerler çıkıyor.
 */
export const LOCALES: Record<Language, string> = {
  tr: "tr-TR",
  en: "en-US",
  zh: "zh-CN",
};

/** Dile göre sayı biçimlendirir. */
export function formatNumber(value: number, lang: Language): string {
  return value.toLocaleString(LOCALES[lang]);
}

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
