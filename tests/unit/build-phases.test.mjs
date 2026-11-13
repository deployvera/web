import assert from "node:assert/strict";
import test from "node:test";
import { BUILD_PHASES, buildProgress, detectBuildPhase, phaseOfLine } from "../../app/clientarea/deployments/build-phases.ts";

const PLAN = [
  "Starting deployment of example/app:main to localhost.",
  "Preparing container with helper image: ghcr.io/coollabsio/coolify-helper:1.0.8",
  "Importing example/app:main (commit sha 123abcd) to /artifacts/abc.",
  "╔═════════════════ Nixpacks v1.30 ═════════════════╗",
  "║ setup      │ nodejs_22, npm-9_x                   ║",
  "║ install    │ npm ci                               ║",
  "║ build      │ npm run build                        ║",
  "║ start      │ npm start                            ║",
  "╚══════════════════════════════════════════════════╝",
  "RUN npm ci",
  "RUN npm run build",
  "CMD npm start",
].join("\n");

const NIXPACKS_INSTALL = `${PLAN}
#5 [internal] load build definition from Dockerfile
#8 [stage-0 4/9] RUN --mount=type=cache,id=npm,target=/root/.npm npm ci
#8 3.1 added 412 packages, and audited 413 packages in 3s`;

test("plan table and bare Dockerfile echoes keep the build at source", () => {
  assert.equal(detectBuildPhase(PLAN), "source");
  assert.equal(phaseOfLine("RUN npm ci"), null);
  assert.equal(phaseOfLine("RUN npm run build"), null);
  assert.equal(phaseOfLine("║ build      │ npm run build ║"), null);
});

test("nixpacks log reaches install, then build, then image", () => {
  assert.equal(detectBuildPhase(NIXPACKS_INSTALL), "install");
  const build = `${NIXPACKS_INSTALL}
#9 [stage-0 5/9] RUN --mount=type=cache,target=/app/.cache npm run build
#9 2.4 > app@1.0.0 build
#9 5.0 vite v6.0.1 building for production...
#9 9.1 ✓ built in 4.2s`;
  assert.equal(detectBuildPhase(build), "build");
  assert.equal(detectBuildPhase(`${build}\n#10 exporting to image\n#10 writing image sha256:abc done`), "image");
});

test("BuildKit tool output is recognised after the progress prefix", () => {
  assert.equal(phaseOfLine("#9 12.34 added 512 packages"), "install");
  assert.equal(phaseOfLine("#9 12.34 > app@1.0.0 postinstall"), "install");
  assert.equal(phaseOfLine("#9 12.34 > app@1.0.0 build"), "build");
  assert.equal(phaseOfLine("#9 1.2 Packages: +310"), "install");
  assert.equal(phaseOfLine("   Compiling serde v1.0.200"), "build");
});

test("Dockerfile legacy and BuildKit RUN classification", () => {
  assert.equal(phaseOfLine("Step 4/9 : RUN pip install -r requirements.txt"), "install");
  assert.equal(phaseOfLine("Step 6/9 : RUN go build -o app ."), "build");
  assert.equal(phaseOfLine("Step 7/9 : RUN echo hello"), null);
  assert.equal(phaseOfLine("#6 [3/6] RUN yarn --frozen-lockfile"), "install");
  assert.equal(phaseOfLine("#6 [3/6] RUN yarn"), "install");
  assert.equal(phaseOfLine("#7 [4/6] RUN yarn build"), "build");
  assert.equal(phaseOfLine("#7 [4/6] RUN cd web && pnpm install && pnpm build"), "build");
  assert.equal(phaseOfLine("#7 [4/6] RUN npx tsc -p ."), "build");
  assert.equal(phaseOfLine("#7 [4/6] RUN apk add --no-cache git"), "install");
  assert.equal(phaseOfLine("#7 [4/6] RUN mkdir -p /app"), null);
});

test("static site nginx stage counts as image", () => {
  const log = `${PLAN}
#10 [stage-1 1/2] FROM docker.io/library/nginx:alpine
#11 [stage-1 2/2] COPY --from=builder /app/dist /usr/share/nginx/html`;
  assert.equal(phaseOfLine("#11 [stage-1 2/2] COPY --from=builder /app/dist /x"), "image");
  assert.equal(detectBuildPhase(log), "image");
});

test("docker compose lines map to image, provision and start", () => {
  assert.equal(phaseOfLine(" db Pulling"), "image");
  assert.equal(phaseOfLine(" db Pulled"), "image");
  assert.equal(phaseOfLine(" Network app_default  Creating"), "provision");
  assert.equal(phaseOfLine(" Volume app_data  Created"), "provision");
  assert.equal(phaseOfLine(" Container app-web-1  Creating"), "provision");
  assert.equal(phaseOfLine(" Container app-web-1  Started"), "start");
  assert.equal(detectBuildPhase(" db Pulled\n Network n  Created\n Container c  Created"), "provision");
});

test("rolling update and health check lines", () => {
  assert.equal(phaseOfLine("Rolling update started."), "provision");
  assert.equal(phaseOfLine("New container started."), "start");
  assert.equal(phaseOfLine("Waiting for healthcheck to pass on the new container."), "start");
  assert.equal(phaseOfLine("Attempt 2 of 5 | Healthcheck status: starting"), "start");
  assert.equal(phaseOfLine("New container is healthy."), "live");
  assert.equal(phaseOfLine("Rolling update completed."), "live");
  assert.equal(phaseOfLine("Removing old containers."), "live");
});

test("'New container is not healthy' is not live", () => {
  assert.equal(phaseOfLine("New container is not healthy, rolling back to the old one."), "start");
});

test("phase never goes backwards", () => {
  const log = "#9 [3/6] RUN npm run build\n#9 1.0 > app@1.0.0 build\n#9 9.0 added 3 packages\n#10 [4/6] RUN npm ci";
  assert.equal(detectBuildPhase(log), "build");
  assert.equal(detectBuildPhase("New container started.\nCloning into 'x'"), "start");
});

test("unknown lines and empty logs classify as nothing", () => {
  assert.equal(phaseOfLine("hello world"), null);
  assert.equal(phaseOfLine(""), null);
  assert.equal(detectBuildPhase("foo\nbar\n"), null);
  assert.equal(detectBuildPhase(""), null);
});

test("ANSI coloured lines are classified", () => {
  assert.equal(phaseOfLine("\u001B[32m#9 3.0 added 12 packages\u001B[0m"), "install");
  assert.equal(phaseOfLine("\u001B[1;34mNew container is healthy.\u001B[0m"), "live");
  assert.equal(phaseOfLine("\u001B[33mCloning into 'app'...\u001B[0m"), "source");
});

test("source phase lines", () => {
  for (const line of ["Starting deployment of a/b:main", "Cloning into 'app'...", "git clone -b main https://x", "Checking out commit 123"]) {
    assert.equal(phaseOfLine(line), "source", line);
  }
});

test("buildProgress: queued and unknown statuses give null", () => {
  assert.equal(buildProgress({ status: "queued", log: "Cloning" }), null);
  assert.equal(buildProgress({ status: "weird", log: "" }), null);
});

test("buildProgress: running", () => {
  assert.deepEqual(buildProgress({ status: "in_progress", log: NIXPACKS_INSTALL }), { state: "running", phase: "install", index: 1 });
  assert.deepEqual(buildProgress({ status: "running", log: null }), { state: "running", phase: "source", index: 0 });
  assert.equal(buildProgress({ status: "IN_PROGRESS", log: "" })?.state, "running");
});

test("buildProgress: finished is always live", () => {
  assert.deepEqual(buildProgress({ status: "finished", log: "" }), { state: "finished", phase: "live", index: BUILD_PHASES.length - 1 });
});

test("buildProgress: failed uses log, diagnosis override and clamps to start", () => {
  const log = "#9 [3/6] RUN npm run build\n#9 5.0 src/a.ts(3,1): error TS2322";
  assert.deepEqual(buildProgress({ status: "failed", log, diagnosisCode: "compile" }), { state: "failed", phase: "build", index: 2 });
  assert.equal(buildProgress({ status: "failed", log: "Cloning into x", diagnosisCode: "dependencies" })?.phase, "install");
  assert.equal(buildProgress({ status: "failed", log, diagnosisCode: "source_access" })?.phase, "build");
  assert.equal(buildProgress({ status: "error", log: "", diagnosisCode: "missing_start" })?.phase, "start");
  assert.equal(buildProgress({ status: "failed", log: "", diagnosisCode: "dns" })?.phase, "source");
  assert.equal(buildProgress({ status: "failed", log: "New container is healthy.\nRolling update completed." })?.phase, "start");
});

test("buildProgress: cancelled is clamped", () => {
  assert.deepEqual(buildProgress({ status: "cancelled", log: NIXPACKS_INSTALL }), { state: "cancelled", phase: "install", index: 1 });
  assert.equal(buildProgress({ status: "cancelled-by-user", log: "" })?.phase, "source");
  assert.equal(buildProgress({ status: "cancelled", log: "Rolling update completed." })?.phase, "start");
});
