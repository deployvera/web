import test from "node:test";
import assert from "node:assert/strict";
import { fixableFindings, nvdUrl, severityTone, shortCommit, showPlatformLayerNote } from "../../app/clientarea/deployments/security-card-format.ts";

test("severity tones", () => {
  assert.equal(severityTone("critical"), "danger");
  assert.equal(severityTone("HIGH"), "danger");
  assert.equal(severityTone("medium"), "warning");
  assert.equal(severityTone("low"), "muted");
  assert.equal(severityTone("unknown"), "muted");
});

test("fixableFindings sorts by severity, drops unfixed, caps at 5", () => {
  const f = (cve, severity, fixed = "1.0") => ({ pkg: "p", installed: "0.1", fixed, cve, severity });
  const out = fixableFindings([f("a", "LOW"), f("b", "CRITICAL"), f("c", "HIGH", ""), f("d", "MEDIUM"), f("e", "CRITICAL"),
    f("g", "LOW"), f("h", "LOW"), f("i", "LOW")]);
  assert.deepEqual(out.map((x) => x.cve), ["b", "e", "d", "a", "g"]);
  assert.deepEqual(fixableFindings(null), []);
});

test("shortCommit and nvdUrl", () => {
  assert.equal(shortCommit("abcdef1234567"), "abcdef1");
  assert.equal(shortCommit(null), "-");
  assert.equal(nvdUrl("CVE-2025-29927"), "https://nvd.nist.gov/vuln/detail/CVE-2025-29927");
  assert.equal(nvdUrl("javascript:alert(1)"), null);
});

test("platform layer note only for managed Nixpacks base, never lists findings", () => {
  assert.equal(showPlatformLayerNote({ platform_layer: { managed: true, note: "x" } }), true);
  assert.equal(showPlatformLayerNote({ platform_layer: null }), false);
  assert.equal(showPlatformLayerNote({}), false);
  assert.equal(showPlatformLayerNote(null), false);
  assert.equal(showPlatformLayerNote({ platform_layer: { managed: false } }), false);
});
