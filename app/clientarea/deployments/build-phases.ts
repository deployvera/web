/**
 * Derleme logundan "şu an hangi aşamadayız" çıkarımı. Saf metin işlemi:
 * API'ye dokunmaz, yalnızca log satırlarındaki bilinen izlere bakar.
 * Aşama asla geriye gitmez (en yüksek görülen aşama kazanır).
 */
export const BUILD_PHASES = ["source", "install", "build", "image", "provision", "start", "live"] as const;
export type BuildPhase = (typeof BUILD_PHASES)[number];
export type BuildProgressState = "running" | "failed" | "finished" | "cancelled";
export type BuildProgress = { state: BuildProgressState; phase: BuildPhase; index: number };

const ANSI = /\u001B\][^\u0007\u001B]*(?:\u0007|\u001B\\)|\u001B\[[0-?]*[ -/]*[@-~]/g;
/** Nixpacks planı ve kutu çizimleri: henüz çalışmamış komutları listeler. */
const BOX = /^[║╔╚╠╟│┃┌└├═━─]/;
/** BuildKit ilerleme öneki: `#9 12.34 added 512 packages`. */
const BK_PREFIX = /^#\d+\s+\d+(?:\.\d+)?\s+/;
const BK_HEADER = /^#\d+ \[[^\]]*\] (.*)$/;
const LEGACY_STEP = /^Step \d+\/\d+ : (.*)$/;

const INSTALL_CMD = new RegExp(
  "^(?:npm (?:ci|install|i)|pnpm (?:install|i)|yarn(?: install)?(?: --\\S+)*\\s*$|yarn install|bun install|pip3? install|poetry install|composer install|bundle install|go mod download|cargo fetch|apt-get install|apk add)(?:\\b|$)",
);
const BUILD_CMD = new RegExp(
  "^(?:npx |pnpm exec )?(?:npm run build|pnpm(?: run)? build|yarn(?: run)? build|bun run build|next build|vite build|nuxt build|astro build|tsc|go build|cargo build|dotnet publish|mvn\\b.*\\bpackage|(?:\\./)?gradlew?\\b.*\\bbuild|php artisan\\b.*\\b(?:optimize|build))\\b",
);

function classifyCommand(command: string): BuildPhase | null {
  let best = -1;
  for (const part of command.replace(/--mount=\S+/g, "").split(/&&|;|\|\|/)) {
    const cmd = part.trim();
    const phase: BuildPhase | null = BUILD_CMD.test(cmd) ? "build" : INSTALL_CMD.test(cmd) ? "install" : null;
    if (phase) best = Math.max(best, BUILD_PHASES.indexOf(phase));
  }
  return best < 0 ? null : BUILD_PHASES[best];
}

const RULES: Array<[BuildPhase, RegExp]> = [
  ["live", /New container is healthy|Rolling update completed|Removing old containers/],
  ["start", /New container started|New container is not healthy|Starting new application|Starting container|Container \S+\s+Start(?:ing|ed)|Waiting for healthcheck|Healthcheck|Attempt \d+ of \d+/],
  ["provision", /Rolling update started|Creating network|Network \S+\s+Creat(?:ing|ed)|Volume \S+\s+Creat(?:ing|ed)|Container \S+\s+Creat(?:ing|ed)/],
  ["image", /exporting to image|exporting layers|writing image sha256|naming to |Building docker image completed|Successfully built [0-9a-f]|Successfully tagged|Pushing image|(?:^|\s)\S+\s+Pull(?:ing|ed)\s*$/],
  ["source", /Starting deployment|Preparing container with helper image|^Importing \S+|Cloning into|git clone|Checking out/],
];

const TOOL_RULES: Array<[BuildPhase, RegExp]> = [
  ["build", /vite v[\d.]+ building for production|Creating an optimized production build|Compiled successfully|✓ built in|webpack \S+ compiled|Generating static pages|^\s*Compiling \S+ v\d/],
  ["install", /^added \d+ packages|^Packages: \+\d+|^Progress: resolved \d+|Lockfile is up to date|^Collecting \S+|^Successfully installed |Installing dependencies from lock file|^\[\d\/\d\] (?:Resolving|Fetching|Linking) packages|^bun install v/],
];

export function phaseOfLine(line: string): BuildPhase | null {
  const clean = line.replace(ANSI, "").replace(/\r/g, "").trim();
  if (!clean || BOX.test(clean)) return null;

  const header = BK_HEADER.exec(clean) ?? null;
  const step = header ? header[1] : LEGACY_STEP.exec(clean)?.[1];
  if (step !== undefined) {
    if (/^COPY --from=/.test(step)) return "image";
    const run = /^RUN (.*)$/.exec(step);
    return run ? classifyCommand(run[1]) : null;
  }

  for (const [phase, re] of RULES) if (re.test(clean)) return phase;

  const text = clean.replace(BK_PREFIX, "");
  const banner = /^> \S+ (build|install|postinstall|prepare)\b/.exec(text);
  if (banner) return banner[1] === "build" ? "build" : "install";
  for (const [phase, re] of TOOL_RULES) if (re.test(text)) return phase;
  return null;
}

export function detectBuildPhase(log: string): BuildPhase | null {
  let best = -1;
  for (const line of log.split("\n")) {
    const phase = phaseOfLine(line);
    if (phase) best = Math.max(best, BUILD_PHASES.indexOf(phase));
  }
  return best < 0 ? null : BUILD_PHASES[best];
}

const DIAGNOSIS_PHASE: Record<string, BuildPhase> = {
  source_access: "source",
  source_transfer: "source",
  dependencies: "install",
  native_dependency: "install",
  node_version: "install",
  compile: "build",
  memory: "build",
  missing_start: "start",
  missing_module: "start",
  port: "start",
  startup_error: "start",
};

export function buildProgress(input: {
  status: string;
  log: string | null | undefined;
  diagnosisCode?: string | null;
}): BuildProgress | null {
  const status = input.status.toLowerCase();
  const detected = detectBuildPhase(input.log ?? "");
  const cap = BUILD_PHASES.indexOf("start");
  const make = (state: BuildProgressState, index: number): BuildProgress => ({ state, phase: BUILD_PHASES[index], index });
  const detectedIndex = detected ? BUILD_PHASES.indexOf(detected) : 0;

  if (status === "in_progress" || status === "running") return make("running", detectedIndex);
  if (status === "finished") return make("finished", BUILD_PHASES.length - 1);
  if (status === "failed" || status === "error") {
    const diagnosed = input.diagnosisCode ? DIAGNOSIS_PHASE[input.diagnosisCode] : undefined;
    const index = Math.max(detectedIndex, diagnosed ? BUILD_PHASES.indexOf(diagnosed) : 0);
    return make("failed", Math.min(index, cap));
  }
  if (status === "cancelled" || status === "cancelled-by-user") return make("cancelled", Math.min(detectedIndex, cap));
  return null;
}
