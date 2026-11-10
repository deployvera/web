/**
 * 10 Kasım anma günü: site o gün geçici olarak siyah-beyaz yayınlanır.
 *
 * Tarih, ziyaretçinin saatine değil Türkiye saatine (Europe/Istanbul) göre
 * sunucuda hesaplanır ve kök loader üzerinden istemciye taşınır; böylece SSR
 * ve hydration aynı sonucu verir. Gün bitince site kendiliğinden eski haline
 * döner — yeni yayın gerekmez.
 *
 * Zorlamak için: MEMORIAL_MODE=on (her zaman açık) ya da MEMORIAL_MODE=off.
 */
export const MEMORIAL_MONTH = 11;
export const MEMORIAL_DAY = 10;
export const MEMORIAL_YEAR_OF_PASSING = 1938;
export const MEMORIAL_TIME = "09.05";

export function isMemorialActive(now: Date = new Date(), mode: string | undefined = typeof process !== "undefined" ? process.env.MEMORIAL_MODE : undefined): boolean {
  if (mode === "on") return true;
  if (mode === "off") return false;
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: "Europe/Istanbul", month: "numeric", day: "numeric" }).formatToParts(now);
  const month = Number(parts.find(part => part.type === "month")?.value);
  const day = Number(parts.find(part => part.type === "day")?.value);
  return month === MEMORIAL_MONTH && day === MEMORIAL_DAY;
}

/** Anma yıl dönümü: 2026 → 88. */
export function memorialAnniversary(now: Date = new Date()): number {
  const year = Number(new Intl.DateTimeFormat("en-US", { timeZone: "Europe/Istanbul", year: "numeric" }).format(now));
  return year - MEMORIAL_YEAR_OF_PASSING;
}
