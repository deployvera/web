export type SceneEnvironment = {
  saveData?: boolean;
  effectiveType?: string;
  deviceMemory?: number;
  /** Viewport is a phone: at most 680 px wide (the hero's own mobile breakpoint) or a small touch screen (landscape phone). */
  phoneScreen?: boolean;
};

/** Media query for a phone screen; evaluated in the browser, passed to `skipScene` as `phoneScreen`. */
export const PHONE_SCREEN_QUERY = "(max-width: 680px), (pointer: coarse) and (max-width: 940px)";

/**
 * True when the 3D scene must never be downloaded: data saver, 2g/3g, a low-memory device, or a phone screen.
 * Phones keep the still artwork (about 40 KB) instead of ~475 KB of three.js and sampling image plus the CPU
 * to run them. Desktop and tablets behave exactly as before.
 */
export function skipScene(env: SceneEnvironment): boolean {
  return Boolean(env.saveData)
    || /^(slow-2g|2g|3g)$/.test(env.effectiveType ?? "")
    || (env.deviceMemory !== undefined && env.deviceMemory < 4)
    || Boolean(env.phoneScreen);
}
