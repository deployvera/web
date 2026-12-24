/**
 * Ağır derleme sinyalleri (API: repository-detection.js heavyBuildSignals). API yalnız kod, güven ve
 * ölçülmüş süre aralığı gönderir; metin 5 dilde app/i18n/translations-wizard.ts içindedir (`dw.sig.*`).
 * Sözleşme eklemelidir: eski API'de alan yoktur, bilinmeyen/bozuk girdiler atılır.
 */

export const BUILD_SIGNAL_CODES = [
  "bla_hardening", "nextjs", "typecheck_in_build", "monorepo", "puppeteer_download", "cypress_download",
  "playwright_install", "prisma_generate", "sharp_legacy", "native_modules", "large_lockfile", "pytorch", "tensorflow",
] as const;
export type BuildSignalCode = (typeof BUILD_SIGNAL_CODES)[number];

const MEASURED_BASES = ["bla_cold_73_chunks", "next_build_sample", "tsc_build_sample"] as const;
export type MeasuredBasis = (typeof MEASURED_BASES)[number];

export type BuildSignal = {
  code: BuildSignalCode;
  confidence: "high" | "medium" | "low";
  measured: { minSeconds: number; maxSeconds: number; basis: MeasuredBasis } | null;
  packages: string[];
};

/** "Derleniyor" bu kadar sürünce neden gösterilir. Kullanıcı deneyimi eşiği; ölçüm iddiası değildir. */
export const LONG_BUILD_SECONDS = 180;
const MAX_SECONDS = 3_600;
const PACKAGE_NAME = /^[a-z0-9@][a-z0-9._/-]{0,60}$/;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const seconds = (value: unknown) => (typeof value === "number" && Number.isInteger(value) && value > 0 && value <= MAX_SECONDS ? value : null);

function measuredFrom(value: unknown): BuildSignal["measured"] {
  if (!isRecord(value)) return null;
  const min = seconds(value.minSeconds);
  const max = seconds(value.maxSeconds);
  const basis = MEASURED_BASES.find((item) => item === value.basis);
  return min !== null && max !== null && min <= max && basis ? { minSeconds: min, maxSeconds: max, basis } : null;
}

export function buildSignalsFrom(value: unknown): BuildSignal[] {
  if (!Array.isArray(value)) return [];
  const signals: BuildSignal[] = [];
  for (const item of value.slice(0, 40)) {
    if (!isRecord(item)) continue;
    const code = BUILD_SIGNAL_CODES.find((known) => known === item.code);
    if (!code || signals.some((signal) => signal.code === code)) continue;
    const confidence = item.confidence === "high" || item.confidence === "medium" ? item.confidence : "low";
    const packages = Array.isArray(item.packages)
      ? item.packages.filter((name): name is string => typeof name === "string" && PACKAGE_NAME.test(name)).slice(0, 8)
      : [];
    signals.push({ code, confidence, measured: measuredFrom(item.measured), packages });
  }
  return signals;
}

/** Süren derlemede neden kutusu: ilk derlemede hemen, sonrakilerde "Derleniyor" uzun sürünce. */
export function showSignalsWhileBuilding({ signals, firstBuild, elapsedSeconds }: { signals: BuildSignal[]; firstBuild: boolean; elapsedSeconds: number | null }) {
  if (!signals.length) return false;
  return firstBuild || (elapsedSeconds !== null && elapsedSeconds >= LONG_BUILD_SECONDS);
}

/** "39–100" ya da tek değerde "~16" (saniye). */
export const measuredRange = (measured: NonNullable<BuildSignal["measured"]>) =>
  measured.minSeconds === measured.maxSeconds ? `~${measured.minSeconds}` : `${measured.minSeconds}–${measured.maxSeconds}`;
