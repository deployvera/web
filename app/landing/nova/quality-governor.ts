/** Adaptive quality for the hero's 3D scene.
 *
 *  Weak or integrated GPUs, software rendering, hardware acceleration switched off, and power-saver
 *  or efficiency modes cannot hold a continuous WebGL animation. The governor watches the real
 *  requestAnimationFrame cadence and asks the scene to step down, one level at a time:
 *    1. "lower-resolution": render at pixel ratio 1 (only offered while the ratio is above 1);
 *    2. "fallback": stop the animation and hand the stage back to the still image.
 *  It is pure (no DOM, no timers) so it can be unit-tested. Healthy devices never see an action:
 *  a step needs `strikes` consecutive slow windows, every window is `windowFrames` frames after a
 *  warm-up, and gaps from hidden or throttled tabs are ignored. */
export type GovernorAction = "none" | "lower-resolution" | "fallback";

export interface GovernorOptions {
  /** Frames ignored after start or after a step (shader compile, first uploads). */
  warmupFrames?: number;
  /** Frames per measurement window. */
  windowFrames?: number;
  /** Mean frame interval above this (ms) counts as slow: 30 ms is below about 33 fps. */
  slowMs?: number;
  /** Consecutive slow windows needed before a step down. */
  strikes?: number;
  /** A single gap longer than this (ms) is a hidden or throttled tab, not a rendering signal. */
  spikeMs?: number;
}

export function createQualityGovernor(options: GovernorOptions = {}) {
  const warmup = options.warmupFrames ?? 60;
  const windowFrames = options.windowFrames ?? 45;
  const slowMs = options.slowMs ?? 30;
  const strikes = options.strikes ?? 2;
  const spikeMs = options.spikeMs ?? 250;
  let previous = 0, warm = 0, count = 0, sum = 0, streak = 0;

  return {
    /** Feed the requestAnimationFrame timestamp of every tick. */
    sample(time: number, canLowerResolution: boolean): GovernorAction {
      if (!previous) { previous = time; return "none"; }
      const delta = time - previous;
      previous = time;
      if (delta <= 0 || delta > spikeMs) return "none";
      if (warm < warmup) { warm++; return "none"; }
      sum += delta;
      count++;
      if (count < windowFrames) return "none";
      const mean = sum / count;
      count = 0;
      sum = 0;
      if (mean <= slowMs) { streak = 0; return "none"; }
      if (++streak < strikes) return "none";
      streak = 0;
      warm = 0; // settle again after a change
      return canLowerResolution ? "lower-resolution" : "fallback";
    },
    /** Forget everything (the loop was paused: tab hidden, scene scrolled away). */
    reset() { previous = 0; warm = 0; count = 0; sum = 0; streak = 0; },
  };
}
