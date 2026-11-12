export const LANGUAGES = ["tr", "en", "zh", "de", "fr"] as const;
export type Language = (typeof LANGUAGES)[number];
export const DEFAULT_LANGUAGE: Language = "tr";
/**
 * Language for a request that carries no signal at all (no language cookie and
 * no Accept-Language header): crawlers and link-preview fetchers. Deliberately
 * English, unlike DEFAULT_LANGUAGE which still applies to browsers that send a
 * header without a language we support.
 */
export const NO_SIGNAL_LANGUAGE: Language = "en";

export const LANGUAGE_LABELS: Record<Language, { name: string; short: string }> = {
  tr: { name: "Türkçe", short: "TR" },
  en: { name: "English", short: "EN" },
  zh: { name: "中文", short: "ZH" },
  de: { name: "Deutsch", short: "DE" },
  fr: { name: "Français", short: "FR" },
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

/** Yerel metinler beş dili içerir; eski API verilerinde yeni diller isteğe bağlıdır. */
export type Localized = Record<"tr" | "en" | "zh", string> & Partial<Record<"de" | "fr", string>>;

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
  de: "de-DE",
  fr: "fr-FR",
};

/** Dile göre sayı biçimlendirir. */
export function formatNumber(value: number, lang: Language): string {
  return value.toLocaleString(LOCALES[lang]);
}

const MB_PER_GB = 1024;

/** Plan RAM'i: 1 GB altı "512 MB" diye okunur; "0,5 GB" değil. */
export function formatPlanMemory(memoryMb: number | string, lang: Language): string {
  const megabytes = Number(memoryMb);
  return megabytes < MB_PER_GB
    ? `${formatNumber(megabytes, lang)} MB`
    : `${formatNumber(megabytes / MB_PER_GB, lang)} GB`;
}

/** API vCPU'yu sabit ölçekli metin ("0.50") gönderir; arayüzde "0,5" görünür. */
export function formatPlanCpu(cpuLimit: number | string, lang: Language): string {
  return formatNumber(Number(cpuLimit), lang);
}

export function isLanguage(value: unknown): value is Language {
  return typeof value === "string" && (LANGUAGES as readonly string[]).includes(value);
}

export function isTheme(value: unknown): value is Theme {
  return typeof value === "string" && (THEMES as readonly string[]).includes(value);
}

/**
 * İlk ziyarette HTTP Accept-Language başlığından desteklediğimiz en uygun
 * dili seçer. Tam bölge kodu gerekmez: `en-GB` İngilizceye, `zh-TW` Çinceye
 * düşer. q=0 açıkça kabul edilmeyen dili, bozuk değerler de yok sayılır.
 * Başlık hiç yoksa (tarayıcı olmayan istemci, tarayıcı/çerez sinyali yok)
 * sonuç İngilizcedir; başlık var ama desteklenen dil içermiyorsa Türkçe.
 */
export function languageFromAcceptLanguage(header: string | null | undefined): Language {
  const entries = (header ?? "").split(",").map((entry) => entry.trim()).filter(Boolean);
  // Missing, empty or wildcard-only ("*", what Node's fetch sends) headers name no language.
  if (entries.every((entry) => entry.split(";")[0].trim() === "*")) return NO_SIGNAL_LANGUAGE;

  const preferences = entries
    .map((entry, index) => {
      const [rawTag, ...parameters] = entry.trim().split(";");
      const qualityParameter = parameters.find((value) => value.trim().startsWith("q="));
      const quality = qualityParameter
        ? Number(qualityParameter.trim().slice(2))
        : 1;
      return {
        tag: rawTag.trim().toLowerCase(),
        quality: Number.isFinite(quality) ? quality : 0,
        index,
      };
    })
    .filter(({ tag, quality }) => tag && tag !== "*" && quality > 0)
    .sort((a, b) => b.quality - a.quality || a.index - b.index);

  for (const { tag } of preferences) {
    const base = tag.split("-")[0];
    if (isLanguage(base)) return base;
  }
  return DEFAULT_LANGUAGE;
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
