/**
 * Yeniden doğrulama penceresi (yalnız UI ipucu). Süreyi ve hangi niyetlerin
 * kapsandığını SUNUCU belirler; burada yalnız "şifre penceresini göstermeyelim"
 * kararı için kalan süre tutulur. Sunucu reddederse pencere hemen düşürülür.
 * Bu kümenin API `account-reauth-window.js` ile aynı kalması gerekir.
 */
export type WindowIntent = { method: string; path: string };

/** Sunucu pencere varken başlığı yok sayar; boş olmayan yer tutucu arayüz akışlarını korur. */
export const REAUTH_WINDOW_TOKEN = "reauth-window";

const STORAGE_KEY = "dv:reauth-window";

const WINDOW_INTENTS: ReadonlyArray<readonly [string, RegExp]> = [
  ["GET", /^\/deployments\/[^/?#]+\/(?:logs|sensitive-logs|builds\/[^/?#]+|log-archive(?:\/\d{4}-\d\d-\d\d)?)$/],
  ["GET", /^\/managed-databases\/[^/?#]+\/logs$/],
  ["GET", /^\/deployments\/[^/?#]+\/envs$/],
  ["POST", /^\/deployments\/[^/?#]+\/envs(?:\/bulk)?$/],
  ["DELETE", /^\/deployments\/[^/?#]+\/envs\/[^/?#]+$/],
];

export const isWindowIntent = ({ method, path }: WindowIntent) =>
  WINDOW_INTENTS.some(([m, re]) => m === method.toUpperCase() && re.test(path));

let expiresAt = 0;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((fn) => fn());

function storage(): Storage | null {
  try { return typeof sessionStorage === "undefined" ? null : sessionStorage; } catch { return null; }
}

function load(): number {
  if (expiresAt) return expiresAt;
  const saved = Number(storage()?.getItem(STORAGE_KEY));
  expiresAt = Number.isFinite(saved) ? saved : 0;
  return expiresAt;
}

export function openReauthWindow(window: { expiresAt: number } | undefined | null) {
  if (!window || !Number.isFinite(window.expiresAt)) return;
  expiresAt = window.expiresAt;
  storage()?.setItem(STORAGE_KEY, String(expiresAt));
  notify();
}

export function clearReauthWindow() {
  expiresAt = 0;
  storage()?.removeItem(STORAGE_KEY);
  notify();
}

export const reauthWindowSecondsLeft = (now = Date.now()) =>
  Math.max(0, Math.ceil((load() - now) / 1000));

export const hasReauthWindowFor = (intent: WindowIntent, now = Date.now()) =>
  reauthWindowSecondsLeft(now) > 0 && isWindowIntent(intent);

export function subscribeReauthWindow(fn: () => void) {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
}
