// Her dağıtımda /assets altındaki eski JS parçaları yeni konteynerde yoktur.
// Dağıtımdan önce açılmış bir sekme sonradan tembel bir parça (dinamik import)
// isterse 404 alır. Bu durumda sayfayı bir kez yeniden yükleriz; döngüye
// girmemek için aynı sekmede kısa süre içinde ikinci kez denemeyiz.

const RELOAD_KEY = "deployvera:stale-asset-reload";
export const RELOAD_COOLDOWN_MS = 60_000;

type Store = Pick<Storage, "getItem" | "setItem">;

/** Son yenilemeden bu yana yeterli süre geçtiyse true döner ve zamanı kaydeder. */
export function claimReload(store: Store, now: number): boolean {
  const stored = store.getItem(RELOAD_KEY);
  const last = stored === null ? Number.NaN : Number(stored);
  if (Number.isFinite(last) && now - last < RELOAD_COOLDOWN_MS) return false;
  store.setItem(RELOAD_KEY, String(now));
  return true;
}

let installed = false;

/** Vite'ın parça yükleme hatasında (vite:preloadError) sayfayı bir kez yeniler. */
export function installStaleAssetReload() {
  if (installed || typeof window === "undefined") return;
  installed = true;
  window.addEventListener("vite:preloadError", (event) => {
    let allowed = false;
    try {
      allowed = claimReload(window.sessionStorage, Date.now());
    } catch {
      allowed = false; // sessionStorage kapalıysa döngü riskine girmeyiz
    }
    if (!allowed) return;
    event.preventDefault();
    window.location.reload();
  });
}
