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

/** Dağıtım sonrası eski pakette görülen parça yükleme hatalarının tanınması. */
const CHUNK_ERROR_PATTERN = /Failed to fetch dynamically imported module|error loading dynamically imported module|Importing a module script failed|ChunkLoadError|Loading chunk [\w-]+ failed|Unable to preload CSS/i;

export function isChunkLoadError(error: unknown): boolean {
  if (error === null || error === undefined) return false;
  const name = typeof error === "object" && "name" in error ? String((error as { name: unknown }).name) : "";
  const message = typeof error === "string" ? error : typeof error === "object" && "message" in error ? String((error as { message: unknown }).message) : "";
  return CHUNK_ERROR_PATTERN.test(`${name} ${message}`);
}

/** Hata bir parça yükleme hatasıysa ve sekmede yakın zamanda yenileme yapılmadıysa sayfayı bir kez yeniler. */
export function reloadOnceForChunkError(error: unknown, store: Store | undefined, now: number, reload: () => void): boolean {
  if (!isChunkLoadError(error) || !store) return false;
  let allowed = false;
  try {
    allowed = claimReload(store, now);
  } catch {
    allowed = false;
  }
  if (!allowed) return false;
  reload();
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
  // Yönlendirici tembel rota parçasını yüklerken hata verirse olay yerine reddedilmiş söz olarak görünür.
  window.addEventListener("unhandledrejection", (event) => {
    let store: Store | undefined;
    try { store = window.sessionStorage; } catch { store = undefined; }
    if (reloadOnceForChunkError(event.reason, store, Date.now(), () => window.location.reload())) event.preventDefault();
  });
}
