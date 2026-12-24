import type { Language } from "./config";

/**
 * Tarih ve saat biçimlendirme.
 *
 * Kural: veritabanı ve API her zaman UTC konuşur. API'nin döndürdüğü değer
 * `2026-09-06T13:09:49.939Z` gibi mutlak bir andır — hangi saat diliminde
 * yazıldığı bilgisi taşımaz, çünkü taşımasına gerek yoktur; "an" evrenseldir.
 *
 * Saat dilimi yalnızca GÖSTERİMDE devreye girer: aynı an, İstanbul'daki
 * ziyaretçiye 16:09, Berlin'dekine 15:09 yazılır. Burada `Intl` API'si
 * kullanılıyor ve saat dilimi belirtilmiyor — belirtilmediğinde tarayıcı
 * ziyaretçinin kendi dilimini kullanır, istediğimiz de bu.
 *
 * Sunucu tarafı render için ayrı bir yol var (bkz. components/datetime.tsx):
 * sunucu ziyaretçinin dilimini bilemez, o yüzden ilk çizimde UTC gösterilir
 * ve tarayıcıda yerel saate çevrilir.
 */

/** Panelde kullanılan dil kodları → Intl yerel kodları. */
const LOCALES: Record<Language, string> = {
  tr: "tr-TR",
  en: "en-US",
  zh: "zh-CN",
  de: "de-DE",
  fr: "fr-FR",
};

const locale = (lang: Language) => LOCALES[lang] ?? "tr-TR";

/** Geçersiz ya da boş değerlerde çökmemek için. */
function toDate(value: string | number | Date | null | undefined): Date | null {
  if (value === null || value === undefined || value === "") return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

type FormatOptions = {
  /** Belirtilmezse ziyaretçinin kendi saat dilimi kullanılır. */
  timeZone?: string;
  withTime?: boolean;
};

/** "6 Eylül 2026" ya da withTime ile "6 Eylül 2026 16:09". */
export function formatDate(
  value: string | number | Date | null | undefined,
  lang: Language,
  { timeZone, withTime = false }: FormatOptions = {},
): string {
  const date = toDate(value);
  if (!date) return "—";

  return new Intl.DateTimeFormat(locale(lang), {
    day: "numeric",
    month: "long",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
    ...(timeZone ? { timeZone } : {}),
  }).format(date);
}

/** Faturalarda ve tablolarda kullanılan kısa biçim: "06.09.2026". */
export function formatDateShort(
  value: string | number | Date | null | undefined,
  lang: Language,
  { timeZone }: FormatOptions = {},
): string {
  const date = toDate(value);
  if (!date) return "—";

  return new Intl.DateTimeFormat(locale(lang), {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    ...(timeZone ? { timeZone } : {}),
  }).format(date);
}

const MINUTE = 60;
const HOUR = MINUTE * 60;
const DAY = HOUR * 24;

/**
 * "2 saat önce", "3 gün önce". Saat dilimine bağlı değil — iki an
 * arasındaki fark her yerde aynı, o yüzden sunucuda da güvenle çizilebilir.
 * Yine de `now` dışarıdan verilebiliyor ki test edilebilsin.
 */
export function formatRelative(
  value: string | number | Date | null | undefined,
  lang: Language,
  now: Date = new Date(),
): string {
  const date = toDate(value);
  if (!date) return "—";

  const diffSeconds = Math.round((date.getTime() - now.getTime()) / 1000);
  const absolute = Math.abs(diffSeconds);
  const relative = new Intl.RelativeTimeFormat(locale(lang), { numeric: "auto" });

  if (absolute < MINUTE) return relative.format(Math.round(diffSeconds), "second");
  if (absolute < HOUR) return relative.format(Math.round(diffSeconds / MINUTE), "minute");
  if (absolute < DAY) return relative.format(Math.round(diffSeconds / HOUR), "hour");
  if (absolute < DAY * 30) return relative.format(Math.round(diffSeconds / DAY), "day");
  if (absolute < DAY * 365) return relative.format(Math.round(diffSeconds / (DAY * 30)), "month");
  return relative.format(Math.round(diffSeconds / (DAY * 365)), "year");
}

/** Saniyeyi "1 sa 12 dk" gibi süreye çevirir (derleme süreleri için). */
export function formatDuration(seconds: number | null | undefined, lang: Language): string {
  if (seconds === null || seconds === undefined || Number.isNaN(seconds)) return "—";
  const labels = lang === "de" ? ["Std.", "Min.", "Sek."] : lang === "fr" ? ["h", "min", "s"] : lang === "en" ? ["h", "min", "sec"] : lang === "zh" ? ["小时", "分钟", "秒"] : ["sa", "dk", "sn"];
  if (seconds < 60) return `${Math.round(seconds)} ${labels[2]}`;

  const minutes = Math.floor(seconds / 60);
  const rest = Math.round(seconds % 60);
  if (minutes < 60) return rest ? `${minutes} ${labels[1]} ${rest} ${labels[2]}` : `${minutes} ${labels[1]}`;

  const hours = Math.floor(minutes / 60);
  return `${hours} ${labels[0]} ${minutes % 60} ${labels[1]}`;
}
