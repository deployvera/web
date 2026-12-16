import test from "node:test";
import assert from "node:assert/strict";
import { buildDeploymentPayload, initialValues, suggestedName, isRepositoryUrl } from "../../app/clientarea/deployments/new/form-values.ts";

/** Verbatim copy of the createDeployment body from the pre-wizard single-page form (deployment-new.tsx at origin/main c4747b8). */
function legacyBody(s, parsedEnvVars) {
  const { source, repoUrl, branch, name, isStatic, exposure, port, publishDirectory, nodeVersion, phpVersion, pythonVersion,
    installCommand, buildCommand, startCommand, baseDirectory, dockerfileLocation, autoDeploy, previewEnabled, previewUsername, previewPassword } = s;
  // Tek sayfa formundan tek fark: Nixpacks seçili ve PHP sürümü yoksa Railpack (Node/Python sürümü ve komutlar Railpack'te de taşınır).
  const buildPack = s.buildPack === "nixpacks" && phpVersion === "auto" ? "railpack" : s.buildPack;
  const auto = buildPack === "nixpacks" || buildPack === "railpack";
  return {
    envVars: parsedEnvVars,
    ...(previewEnabled && exposure === "PUBLIC" ? { previewAuth: { enabled: true, username: previewUsername, password: previewPassword } } : {}),
    repoUrl: repoUrl.trim(),
    source,
    ...(source === "gitea" ? { autoDeploy } : {}),
    branch: branch.trim() || undefined,
    name: name.trim() || undefined,
    buildPack,
    nodeVersion: auto ? nodeVersion : undefined,
    phpVersion: buildPack === "nixpacks" && !isStatic ? phpVersion : undefined,
    pythonVersion: auto ? pythonVersion : undefined,
    installCommand: auto ? installCommand.trim() || undefined : undefined,
    buildCommand: auto ? buildCommand.trim() || undefined : undefined,
    startCommand: auto && !isStatic ? startCommand.trim() || undefined : undefined,
    exposure,
    port: isStatic && auto ? 80 : Number(port) || 3000,
    isStatic: isStatic && auto,
    publishDirectory: isStatic && auto ? publishDirectory.trim() || "/dist" : undefined,
    baseDirectory: baseDirectory.trim() || undefined,
    dockerfileLocation: buildPack === "dockerfile" ? dockerfileLocation.trim() || undefined : undefined,
  };
}

const env = [{ key: "A", value: "1" }];
const variants = {
  source: ["public", "github", "gitlab", "gitea"],
  buildPack: ["nixpacks", "dockerfile"],
  isStatic: [false, true],
  exposure: ["PUBLIC", "PRIVATE"],
  port: ["", "3000", "8080", "abc", "0"],
  autoDeploy: [false, true],
  previewEnabled: [false, true],
  branch: ["", "  main ", "dev"],
  name: ["", "  my app  "],
  phpVersion: ["auto", "8.3"],
  nodeVersion: ["auto", "22"],
  startCommand: ["", " npm run start "],
  publishDirectory: ["", " /build "],
  dockerfileLocation: ["", "docker/Dockerfile"],
  baseDirectory: ["", " apps/api "],
};

function* combinations(keys, base = {}) {
  if (!keys.length) { yield base; return; }
  const [key, ...rest] = keys;
  for (const value of variants[key]) yield* combinations(rest, { ...base, [key]: value });
}

test("payload is identical to the single-page form for every combination of choices", () => {
  let checked = 0;
  for (const overrides of combinations(Object.keys(variants))) {
    const values = initialValues({ repoUrl: " https://github.com/o/r ", installCommand: " npm ci ", buildCommand: "", pythonVersion: "3.12", previewUsername: "preview", previewPassword: "secret-pass-123", ...overrides });
    assert.deepEqual(buildDeploymentPayload(values, env), legacyBody(values, env));
    checked += 1;
  }
  assert.ok(checked > 10000);
});

test("static mode forces port 80 and publish directory only for nixpacks", () => {
  const body = buildDeploymentPayload(initialValues({ repoUrl: "https://github.com/o/r", isStatic: true, publishDirectory: "/public", port: "9000", phpVersion: "8.3", startCommand: "x" }), []);
  assert.equal(body.port, 80);
  assert.equal(body.isStatic, true);
  assert.equal(body.publishDirectory, "/public");
  assert.equal(body.phpVersion, undefined);
  assert.equal(body.startCommand, undefined);
});

test("payload never contains the preview password unless protection is on for a public app", () => {
  const off = buildDeploymentPayload(initialValues({ repoUrl: "https://x.test/a/b", previewPassword: "secret-pass-123" }), []);
  assert.equal("previewAuth" in off, false);
  const privateApp = buildDeploymentPayload(initialValues({ repoUrl: "https://x.test/a/b", previewEnabled: true, exposure: "PRIVATE", previewPassword: "secret-pass-123" }), []);
  assert.equal("previewAuth" in privateApp, false);
});

test("suggestedName and isRepositoryUrl handle odd input", () => {
  assert.equal(suggestedName("https://github.com/owner/My-Repo.git"), "My-Repo");
  assert.equal(suggestedName("https://github.com/owner/repo/"), "repo");
  assert.equal(suggestedName("https://github.com/owner/repo?tab=x#y"), "repo");
  assert.equal(suggestedName(""), "");
  assert.equal(suggestedName(`https://x.test/o/${"a".repeat(300)}`).length, 64);
  assert.equal(isRepositoryUrl("https://github.com/o/r"), true);
  assert.equal(isRepositoryUrl("github.com/o/r"), false);
  assert.equal(isRepositoryUrl("https://github.com"), false);
});

test("static site with no Nixpacks-only fields is created with Railpack", () => {
  const base = { repoUrl: "https://x.test/a/b", buildPack: "nixpacks", isStatic: true, publishDirectory: "/dist" };
  const payload = buildDeploymentPayload(initialValues(base), []);
  assert.equal(payload.buildPack, "railpack");
  assert.equal(payload.isStatic, true);
  assert.equal(payload.port, 80);
  assert.equal(payload.publishDirectory, "/dist");
});

test("static site with version or command fields still uses Railpack and keeps the fields", () => {
  const base = { repoUrl: "https://x.test/a/b", buildPack: "nixpacks", isStatic: true };
  const payload = buildDeploymentPayload(initialValues({ ...base, buildCommand: "npm run build:site", installCommand: "npm ci", nodeVersion: "22" }), []);
  assert.equal(payload.buildPack, "railpack");
  assert.equal(payload.buildCommand, "npm run build:site");
  assert.equal(payload.installCommand, "npm ci");
  assert.equal(payload.nodeVersion, "22");
  assert.equal(payload.isStatic, true);
});

test("non-static app with no Nixpacks-only fields also gets Railpack", () => {
  const payload = buildDeploymentPayload(initialValues({ repoUrl: "https://x.test/a/b", buildPack: "nixpacks", isStatic: false }), []);
  assert.equal(payload.buildPack, "railpack");
  assert.equal(payload.isStatic, false);
});

test("non-static app keeps Railpack with a start command, Nixpacks only for a PHP version; dockerfile untouched", () => {
  const base = { repoUrl: "https://x.test/a/b", isStatic: false };
  const withStart = buildDeploymentPayload(initialValues({ ...base, buildPack: "nixpacks", startCommand: "node server.js" }), []);
  assert.equal(withStart.buildPack, "railpack");
  assert.equal(withStart.startCommand, "node server.js");
  const php = buildDeploymentPayload(initialValues({ ...base, buildPack: "nixpacks", phpVersion: "8.3" }), []);
  assert.equal(php.buildPack, "nixpacks");
  assert.equal(php.phpVersion, "8.3");
  assert.equal(buildDeploymentPayload(initialValues({ ...base, buildPack: "dockerfile" }), []).buildPack, "dockerfile");
});
