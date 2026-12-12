/** Hata takibi duyurusunun saf yardımcıları (bağımlılıksız; birim testi doğrudan derler). */
export const ANNOUNCE_KEY = "deployvera:announce:error-tracking:v1";
/** Yalnızca ilk birkaç hizmet sorgulanır; çok hizmetli hesapta açılış isteği sayısını sınırlar. */
export const MAX_PROBED_SERVICES = 5;

type StorageLike = Pick<Storage, "getItem" | "setItem">;

export function isDismissed(storage: StorageLike | null | undefined): boolean {
  try { return storage?.getItem(ANNOUNCE_KEY) === "1"; } catch { return false; }
}

export function dismiss(storage: StorageLike | null | undefined): void {
  try { storage?.setItem(ANNOUNCE_KEY, "1"); } catch { /* özel mod: bu oturumda kapalı kalır */ }
}

type Candidate = { id: string; status: string; plan_kind: string };

/** Duyuru için sorgulanacak hizmetler: etkin konteyner hizmetleri. */
export function probeTargets<T extends Candidate>(services: readonly T[]): T[] {
  return services.filter((s) => s.status === "ACTIVE" && s.plan_kind === "CONTAINER").slice(0, MAX_PROBED_SERVICES);
}
