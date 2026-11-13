import test from "node:test";
import assert from "node:assert/strict";
import {
  detectionDefaults,
  FALLBACK_DEFAULTS,
  methodOf,
  methodSettings,
} from "../../app/clientarea/deployments/new/detection-defaults.ts";

const hints = (overrides = {}) => ({ node: null, python: null, php: null, ...overrides });
const detection = (overrides = {}) => ({
  rootFiles: [], dockerfile: false, dockerCompose: false, packageJson: false, composer: false,
  python: false, staticIndex: false, staticSite: false, recommended: null, composeIgnored: false,
  publishDirectoryHint: null, versionHints: hints(), portHint: null, ...overrides,
});

test("recommended dockerfile selects the Dockerfile method", () => {
  const result = detectionDefaults(detection({ dockerfile: true, recommended: "dockerfile" }));
  assert.equal(result.detected, true);
  assert.equal(result.method, "dockerfile");
  assert.equal(result.headline, "dockerfile");
  assert.equal(result.buildPack, "dockerfile");
  assert.equal(result.isStatic, false);
  assert.deepEqual(result.foundLines, ["dockerfile"]);
});

test("recommended nixpacks keeps automatic detection", () => {
  const result = detectionDefaults(detection({ packageJson: true, recommended: "nixpacks" }));
  assert.equal(result.method, "auto");
  assert.equal(result.headline, "nixpacks");
  assert.equal(result.buildPack, "nixpacks");
  assert.equal(result.isStatic, false);
  assert.deepEqual(result.foundLines, ["packageJson"]);
});

test("recommended static turns on static mode with the hinted publish directory", () => {
  const result = detectionDefaults(detection({ packageJson: true, staticSite: true, recommended: "static", publishDirectoryHint: "/build" }));
  assert.equal(result.method, "static");
  assert.equal(result.buildPack, "nixpacks");
  assert.equal(result.isStatic, true);
  assert.equal(result.publishDirectory, "/build");
  assert.deepEqual(result.foundLines, ["packageJson", "staticSite"]);
});

test("static without a hint falls back to /dist, and a plain root index.html keeps the root so guidance shows", () => {
  assert.equal(detectionDefaults(detection({ packageJson: true, staticSite: true, recommended: "static" })).publishDirectory, "/dist");
  const plain = detectionDefaults(detection({ staticIndex: true, staticSite: true, recommended: "static" }));
  assert.equal(plain.method, "static");
  assert.equal(plain.publishDirectory, "/");
  assert.deepEqual(plain.foundLines, ["staticSite", "staticIndex"]);
});

test("publish directory hints are normalised and rejected when unsafe", () => {
  const dir = (value) => detectionDefaults(detection({ recommended: "static", staticSite: true, packageJson: true, publishDirectoryHint: value })).publishDirectory;
  assert.equal(dir("dist"), "/dist");
  assert.equal(dir("/public/"), "/public");
  assert.equal(dir("/.output/public"), "/.output/public");
  for (const bad of ["/../etc", "/a/../b", "/a b", "/a;rm", `/${"a".repeat(300)}`, "", "   ", 42, {}, [], null, true]) {
    assert.equal(dir(bad), "/dist", String(bad));
  }
});

test("compose files are flagged as ignored and never become the method", () => {
  const both = detectionDefaults(detection({ dockerfile: true, dockerCompose: true, recommended: "dockerfile", composeIgnored: true }));
  assert.equal(both.composeIgnored, true);
  assert.equal(both.method, "dockerfile");
  const only = detectionDefaults(detection({ dockerCompose: true, recommended: null, composeIgnored: true }));
  assert.equal(only.composeIgnored, true);
  assert.equal(only.method, "auto");
  assert.equal(only.buildPack, "nixpacks");
  assert.equal(only.headline, "unknown");
  for (const value of ["true", 1, "yes", {}, [], null, undefined]) {
    assert.equal(detectionDefaults(detection({ composeIgnored: value })).composeIgnored, false, String(value));
  }
});

test("version and port hints map to form defaults", () => {
  const result = detectionDefaults(detection({
    packageJson: true, recommended: "nixpacks", portHint: 8080,
    versionHints: hints({ node: "22", python: "3.12", php: "8.3" }),
  }));
  assert.equal(result.port, "8080");
  assert.equal(result.nodeVersion, "22");
  assert.equal(result.pythonVersion, "3.12");
  assert.equal(result.phpVersion, "8.3");
});

test("static mode never carries a fixed PHP version", () => {
  const result = detectionDefaults(detection({ recommended: "static", staticSite: true, versionHints: hints({ php: "8.4", node: "20" }) }));
  assert.equal(result.phpVersion, "auto");
  assert.equal(result.nodeVersion, "20");
});

test("unexpected hint values fall back to auto and a missing port", () => {
  const result = detectionDefaults(detection({
    recommended: "nixpacks", portHint: 70000,
    versionHints: { node: "18", python: "2.7", php: "7.4" },
  }));
  assert.equal(result.nodeVersion, "auto");
  assert.equal(result.pythonVersion, "auto");
  assert.equal(result.phpVersion, "auto");
  assert.equal(result.port, null);
  for (const bad of [0, -1, 1.5, NaN, Infinity, "3000", null, undefined, {}, [], true]) {
    assert.equal(detectionDefaults(detection({ portHint: bad })).port, null, String(bad));
  }
  for (const ok of [1, 80, 3000, 65535]) {
    assert.equal(detectionDefaults(detection({ portHint: ok })).port, String(ok));
  }
});

test("missing, null or non-object detection returns the fallback defaults", () => {
  for (const value of [undefined, null, "dockerfile", 42, true, [], [detection()], () => detection()]) {
    const result = detectionDefaults(value);
    assert.equal(result.detected, false, String(value));
    assert.equal(result.method, "auto");
    assert.equal(result.headline, "unavailable");
    assert.equal(result.buildPack, "nixpacks");
    assert.equal(result.isStatic, false);
    assert.equal(result.composeIgnored, false);
    assert.deepEqual(result.foundLines, []);
  }
  assert.equal(FALLBACK_DEFAULTS.port, null);
});

test("hostile detection payloads degrade to automatic detection", () => {
  const hostile = {
    recommended: "dockercompose", dockerfile: "true", packageJson: 1, composer: [], python: {},
    staticIndex: "yes", staticSite: null, composeIgnored: "true", publishDirectoryHint: { evil: 1 },
    versionHints: "node=22", portHint: "3000", rootFiles: Array.from({ length: 50000 }, (_, index) => `file-${index}`),
  };
  const result = detectionDefaults(hostile);
  assert.equal(result.detected, true);
  assert.equal(result.method, "auto");
  assert.equal(result.headline, "unknown");
  assert.equal(result.buildPack, "nixpacks");
  assert.equal(result.isStatic, false);
  assert.deepEqual(result.foundLines, []);
  assert.equal(result.composeIgnored, false);
  assert.equal(result.port, null);
  assert.equal(result.nodeVersion, "auto");
  for (const value of [null, [], "x", 3]) {
    assert.equal(detectionDefaults({ recommended: "nixpacks", versionHints: value }).nodeVersion, "auto");
  }
});

test("recommended is never dockercompose and unknown strings do not select a method", () => {
  for (const value of ["dockercompose", "compose", "Dockerfile", "STATIC", "", 1, null, undefined]) {
    const result = detectionDefaults(detection({ recommended: value }));
    assert.equal(result.buildPack, "nixpacks", String(value));
    assert.equal(result.isStatic, false, String(value));
    assert.equal(result.method, "auto", String(value));
  }
});

test("found lines keep a stable order and ignore duplicates or extras", () => {
  const result = detectionDefaults(detection({
    staticIndex: true, python: true, composer: true, packageJson: true, dockerfile: true, staticSite: true,
    recommended: "dockerfile", rootFiles: ["a", "a"],
  }));
  assert.deepEqual(result.foundLines, ["dockerfile", "packageJson", "composer", "python", "staticSite", "staticIndex"]);
});

test("method helpers map to build settings and back", () => {
  assert.deepEqual(methodSettings("auto"), { buildPack: "nixpacks", isStatic: false });
  assert.deepEqual(methodSettings("dockerfile"), { buildPack: "dockerfile", isStatic: false });
  assert.deepEqual(methodSettings("static"), { buildPack: "nixpacks", isStatic: true });
  assert.equal(methodOf("nixpacks", false), "auto");
  assert.equal(methodOf("nixpacks", true), "static");
  assert.equal(methodOf("dockerfile", true), "dockerfile");
  assert.deepEqual(methodSettings("compose"), { buildPack: "dockercompose", isStatic: false });
  assert.equal(methodOf("dockercompose", false), "compose");
});

test("detectionDefaults does not mutate its input", () => {
  const input = detection({ dockerfile: true, recommended: "dockerfile", versionHints: hints({ node: "22" }) });
  const snapshot = JSON.stringify(input);
  detectionDefaults(input);
  assert.equal(JSON.stringify(input), snapshot);
});

test("port provenance is kept only for a valid port and a known source", () => {
  const map = (overrides) => detectionDefaults(detection({ packageJson: true, recommended: "nixpacks", ...overrides }));
  for (const source of ["dockerfile", "env", "package", "framework"]) {
    const result = map({ portHint: 3000, portSource: source });
    assert.equal(result.port, "3000");
    assert.equal(result.portSource, source);
  }
  assert.equal(map({ portHint: 3000, portSource: "magic" }).portSource, null);
  assert.equal(map({ portHint: 3000, portSource: 5 }).portSource, null);
  assert.equal(map({ portHint: 3000 }).portSource, null, "older API without portSource");
  assert.equal(map({ portHint: null, portSource: "env" }).portSource, null, "no port, no provenance");
  assert.equal(map({ portHint: 70000, portSource: "env" }).portSource, null);
  assert.equal(map({ portHint: 3000, portSource: "env", portFile: ".env.production" }).portFile, ".env.production");
  assert.equal(map({ portHint: 3000, portSource: "env", portFile: "../../etc/passwd" }).portFile, null);
  assert.equal(map({ portHint: 3000, portSource: "env", portFile: ".env.example" }).portFile, ".env.example");
  assert.equal(map({ portHint: 3000, portSource: "dockerfile", portFile: ".env" }).portFile, null, "file only matters for env");
});

test("env names are validated, deduplicated and capped; the file name must be a known env file", () => {
  const map = (overrides) => detectionDefaults(detection({ packageJson: true, recommended: "nixpacks", ...overrides }));
  const ok = map({ envNames: ["A", "B_2", "A", "_x"], envFile: ".env.example" });
  assert.deepEqual(ok.envNames, ["A", "B_2", "_x"]);
  assert.equal(ok.envFile, ".env.example");
  const hostile = map({ envNames: ["OK", "a b", "x=1", "1A", "<img>", "a\nb", "", 5, null, {}, "X".repeat(65), "é"], envFile: ".env.example" });
  assert.deepEqual(hostile.envNames, ["OK"]);
  assert.equal(map({ envNames: Array.from({ length: 500 }, (_, index) => `V${index}`), envFile: ".env" }).envNames.length, 60);
  assert.equal(map({ envNames: ["A"], envFile: "secrets.txt" }).envFile, null);
  assert.equal(map({ envNames: ["A"], envFile: 7 }).envFile, null);
  assert.equal(map({ envNames: [], envFile: ".env" }).envFile, null, "no names, no file");
  for (const bad of ["A", 3, {}, null, undefined, true]) assert.deepEqual(map({ envNames: bad }).envNames, []);
  assert.deepEqual(FALLBACK_DEFAULTS.envNames, []);
  assert.equal(FALLBACK_DEFAULTS.portSource, null);
  assert.deepEqual(detectionDefaults(null).envNames, []);
  assert.deepEqual(detectionDefaults(detection()).envNames, []);
});
