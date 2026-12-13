/** Statik site modunun API tarafında desteklendiği derleme yöntemleri (STATIC_BUILD_PACKS). */
export const STATIC_BUILD_PACKS: readonly string[] = ["nixpacks", "railpack"];

/**
 * Statik modu açarken PHP sürümü Otomatik'e alınır: API, statik site ile birlikte
 * seçili PHP sürümünü reddeder ("PHP için statik site modunu kapatın").
 */
export function withStaticMode<T extends { isStatic: boolean; phpVersion: string }>(settings: T, enabled: boolean): T {
  return enabled ? { ...settings, isStatic: true, phpVersion: "auto" } : { ...settings, isStatic: false };
}
