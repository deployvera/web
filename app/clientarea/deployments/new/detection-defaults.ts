/**
 * Pure mapping from the API's repository detection to wizard defaults.
 *
 * The API contract is additive and may be absent, partial or malformed (older
 * API, provider failure), so every field is validated here and anything
 * unexpected falls back to the long-standing defaults (automatic build).
 */

export type ProjectMethod = "auto" | "dockerfile" | "static" | "compose";
export type NodeVersion = "auto" | "20" | "22";
export type PythonVersion = "auto" | "3.10" | "3.11" | "3.12" | "3.13";
export type PhpVersion = "auto" | "8.2" | "8.3" | "8.4";
/** `unknown`: detection ran but recommends nothing. `unavailable`: no usable detection. */
export type DetectionHeadline = "dockerfile" | "nixpacks" | "static" | "unknown" | "unavailable";
export type FoundLineKey = "dockerfile" | "packageJson" | "composer" | "python" | "staticSite" | "staticIndex";

/** Where the detected port came from. `framework` is a low-confidence guess. */
export type PortSource = "dockerfile" | "env" | "package" | "framework";

export const DEFAULT_PUBLISH_DIRECTORY = "/dist";
export const DEFAULT_PORT = "3000";

export type MethodSettings = {
  buildPack: "nixpacks" | "dockerfile" | "dockercompose";
  isStatic: boolean;
};

export type DetectionDefaults = {
  detected: boolean;
  method: ProjectMethod;
  headline: DetectionHeadline;
  foundLines: FoundLineKey[];
  composeIgnored: boolean;
  buildPack: MethodSettings["buildPack"];
  isStatic: boolean;
  publishDirectory: string;
  /** `null` keeps whatever port the form already has. */
  port: string | null;
  portSource: PortSource | null;
  /** Env file the port came from; only with `portSource: "env"`. */
  portFile: string | null;
  /** Variable names found in the repository's env file (never values). */
  envNames: string[];
  envFile: string | null;
  nodeVersion: NodeVersion;
  pythonVersion: PythonVersion;
  phpVersion: PhpVersion;
};

const FOUND_ORDER: readonly FoundLineKey[] = ["dockerfile", "packageJson", "composer", "python", "staticSite", "staticIndex"];
const NODE_VERSIONS: readonly string[] = ["20", "22"];
const PYTHON_VERSIONS: readonly string[] = ["3.10", "3.11", "3.12", "3.13"];
const PHP_VERSIONS: readonly string[] = ["8.2", "8.3", "8.4"];
const PUBLISH_DIRECTORY_PATTERN = /^\/(?:[a-z0-9._-]+\/)*[a-z0-9._-]+$/i;
const MAX_PUBLISH_DIRECTORY_LENGTH = 200;
const PORT_SOURCES: readonly string[] = ["dockerfile", "env", "package", "framework"];
const ENV_FILES: readonly string[] = [".env.example", ".env.sample", ".env.template", ".env.production", ".env"];
const ENV_NAME_PATTERN = /^[A-Za-z_][A-Za-z0-9_]*$/;
const MAX_ENV_NAME_LENGTH = 64;
const MAX_ENV_NAMES = 60;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

function pickVersion<T extends string>(value: unknown, allowed: readonly string[]): T | "auto" {
  return typeof value === "string" && allowed.includes(value) ? (value as T) : "auto";
}

function portFrom(value: unknown): string | null {
  return typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= 65535 ? String(value) : null;
}

function envFileFrom(value: unknown): string | null {
  return typeof value === "string" && ENV_FILES.includes(value) ? value : null;
}

/** Identifier-only, deduplicated, capped; anything else from the API is dropped. */
function envNamesFrom(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const names: string[] = [];
  for (const entry of value.slice(0, MAX_ENV_NAMES * 2)) {
    if (names.length >= MAX_ENV_NAMES) break;
    if (typeof entry === "string" && entry.length <= MAX_ENV_NAME_LENGTH && ENV_NAME_PATTERN.test(entry) && !names.includes(entry)) names.push(entry);
  }
  return names;
}

function publishDirectoryFrom(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > MAX_PUBLISH_DIRECTORY_LENGTH) return null;
  const normalized = `/${trimmed.replace(/^\/+/, "").replace(/\/+$/, "")}`;
  if (normalized.includes("..") || !PUBLISH_DIRECTORY_PATTERN.test(normalized)) return null;
  return normalized;
}

export function methodSettings(method: ProjectMethod): MethodSettings {
  if (method === "dockerfile") return { buildPack: "dockerfile", isStatic: false };
  if (method === "compose") return { buildPack: "dockercompose", isStatic: false };
  return { buildPack: "nixpacks", isStatic: method === "static" };
}

export function methodOf(buildPack: string, isStatic: boolean): ProjectMethod {
  if (buildPack === "dockerfile") return "dockerfile";
  if (buildPack === "dockercompose") return "compose";
  return isStatic ? "static" : "auto";
}

/** What the form keeps when detection is unavailable: the pre-wizard defaults. */
export const FALLBACK_DEFAULTS: DetectionDefaults = {
  detected: false,
  method: "auto",
  headline: "unavailable",
  foundLines: [],
  composeIgnored: false,
  buildPack: "nixpacks",
  isStatic: false,
  publishDirectory: DEFAULT_PUBLISH_DIRECTORY,
  port: null,
  portSource: null,
  portFile: null,
  envNames: [],
  envFile: null,
  nodeVersion: "auto",
  pythonVersion: "auto",
  phpVersion: "auto",
};

export function detectionDefaults(detection: unknown): DetectionDefaults {
  if (!isRecord(detection)) return FALLBACK_DEFAULTS;

  const recommended = detection.recommended;
  const method: ProjectMethod = recommended === "dockerfile" ? "dockerfile" : recommended === "static" ? "static" : "auto";
  const headline: DetectionHeadline =
    recommended === "dockerfile" || recommended === "static" || recommended === "nixpacks" ? recommended : "unknown";
  const flags = new Set(FOUND_ORDER.filter((key) => detection[key] === true));
  const settings = methodSettings(method);
  const hint = isRecord(detection.versionHints) ? detection.versionHints : {};
  const hinted = publishDirectoryFrom(detection.publishDirectoryHint);
  // A plain index.html at the repository root has no folder to publish. "/" is
  // kept so the existing root guidance (move files to /public or use a
  // Dockerfile) appears instead of a build that fails later on a missing /dist.
  const port = portFrom(detection.portHint);
  const portSource = port !== null && PORT_SOURCES.includes(detection.portSource as string) ? (detection.portSource as PortSource) : null;
  const envNames = envNamesFrom(detection.envNames);
  const plainRootSite = method === "static" && hinted === null && detection.packageJson !== true && detection.staticIndex === true;

  return {
    detected: true,
    method,
    headline,
    foundLines: FOUND_ORDER.filter((key) => flags.has(key)),
    composeIgnored: detection.composeIgnored === true,
    ...settings,
    publishDirectory: hinted ?? (plainRootSite ? "/" : DEFAULT_PUBLISH_DIRECTORY),
    port,
    portSource,
    portFile: portSource === "env" ? envFileFrom(detection.portFile) : null,
    envNames,
    envFile: envNames.length ? envFileFrom(detection.envFile) : null,
    nodeVersion: pickVersion<"20" | "22">(hint.node, NODE_VERSIONS),
    pythonVersion: pickVersion<"3.10" | "3.11" | "3.12" | "3.13">(hint.python, PYTHON_VERSIONS),
    // The API refuses a fixed PHP version together with static mode.
    phpVersion: settings.isStatic ? "auto" : pickVersion<"8.2" | "8.3" | "8.4">(hint.php, PHP_VERSIONS),
  };
}
