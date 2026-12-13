import { internalMode } from "../lib/internal-mode";

// The DSN is a public ingest key (it ships to browsers), not a secret. Same
// pattern as the Turnstile site key: build variable first, production fallback
// second. Set VITE_GLITCHTIP_DSN="" to switch error tracking off.
const PRODUCTION_GLITCHTIP_DSN = "";

export const GLITCHTIP_DSN: string = (
  import.meta.env.VITE_GLITCHTIP_DSN ?? (import.meta.env.PROD ? PRODUCTION_GLITCHTIP_DSN : "")
).trim();

/** Production builds only; never in dev/e2e, never in internal (Internal) installs. */
export const errorTrackingEnabled = import.meta.env.PROD && !internalMode && GLITCHTIP_DSN.length > 0;

/** Origin for the CSP connect-src list, or null when tracking is off. */
export function glitchtipOrigin(): string | null {
  if (!errorTrackingEnabled) return null;
  try {
    return new URL(GLITCHTIP_DSN).origin;
  } catch {
    return null;
  }
}

export const TRACES_SAMPLE_RATE = 0.05;
