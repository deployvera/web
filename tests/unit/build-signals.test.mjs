import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  BUILD_SIGNAL_CODES, LONG_BUILD_SECONDS, buildSignalsFrom, measuredRange, showSignalsWhileBuilding,
} from "../../app/clientarea/deployments/build-signals.ts";

const bla = { code: "bla_hardening", confidence: "medium", measured: { minSeconds: 39, maxSeconds: 100, basis: "bla_cold_73_chunks" } };

test("known signals pass through with validated measured range", () => {
  assert.deepEqual(buildSignalsFrom([bla]), [{ code: "bla_hardening", confidence: "medium", measured: bla.measured, packages: [] }]);
});

test("older API, malformed and unknown entries yield no signals", () => {
  for (const value of [undefined, null, "x", {}, [null, 1, "nextjs", { code: "rm -rf" }, { code: "__proto__" }]]) {
    assert.deepEqual(buildSignalsFrom(value), []);
  }
});

test("a measured range is dropped unless it is sane and from a known basis (no invented durations)", () => {
  const bad = [
    { minSeconds: 100, maxSeconds: 39, basis: "bla_cold_73_chunks" },
    { minSeconds: 1, maxSeconds: 999_999, basis: "bla_cold_73_chunks" },
    { minSeconds: 10, maxSeconds: 20, basis: "guess" },
    { minSeconds: "10", maxSeconds: 20, basis: "next_build_sample" },
  ];
  for (const measured of bad) assert.equal(buildSignalsFrom([{ code: "nextjs", confidence: "high", measured }])[0].measured, null);
});

test("duplicates collapse, unknown confidence becomes low, package names are filtered", () => {
  const result = buildSignalsFrom([
    { code: "native_modules", confidence: "certain", packages: ["bcrypt", "<script>", "node-sass", 7] },
    { code: "native_modules", confidence: "high" },
  ]);
  assert.equal(result.length, 1);
  assert.equal(result[0].confidence, "low");
  assert.deepEqual(result[0].packages, ["bcrypt", "node-sass"]);
});

test("while building: first build shows at once, later builds only after the long-build threshold", () => {
  const signals = buildSignalsFrom([bla]);
  assert.equal(showSignalsWhileBuilding({ signals, firstBuild: true, elapsedSeconds: 0 }), true);
  assert.equal(showSignalsWhileBuilding({ signals, firstBuild: false, elapsedSeconds: LONG_BUILD_SECONDS - 1 }), false);
  assert.equal(showSignalsWhileBuilding({ signals, firstBuild: false, elapsedSeconds: LONG_BUILD_SECONDS }), true);
  assert.equal(showSignalsWhileBuilding({ signals, firstBuild: false, elapsedSeconds: null }), false);
  assert.equal(showSignalsWhileBuilding({ signals: [], firstBuild: true, elapsedSeconds: 9_999 }), false);
});

test("measured range renders as a span or an approximate single value", () => {
  assert.equal(measuredRange({ minSeconds: 39, maxSeconds: 100, basis: "bla_cold_73_chunks" }), "39–100");
  assert.equal(measuredRange({ minSeconds: 16, maxSeconds: 16, basis: "tsc_build_sample" }), "~16");
});

test("every signal and basis has copy in all five locales", () => {
  const source = readFileSync(new URL("../../app/i18n/translations-wizard.ts", import.meta.url), "utf8");
  const keys = [
    ...BUILD_SIGNAL_CODES.flatMap((code) => [`dw.sig.${code}`, `dw.sigFix.${code}`]),
    ...["bla_cold_73_chunks", "next_build_sample", "tsc_build_sample"].map((basis) => `dw.sigBasis.${basis}`),
    "dw.sigTitle", "dw.sigLead", "dw.sigRunningTitle", "dw.sigFirstBuild", "dw.sigSuggestion", "dw.sigMeasured",
  ];
  for (const key of keys) assert.equal(source.split(`"${key}":`).length - 1, 5, key);
});
