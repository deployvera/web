import assert from "node:assert/strict";
import test from "node:test";
import { currentPhaseLabel, phaseRows, PHASE_COPY, REUSED_LABEL } from "../../app/clientarea/deployments/deploy-phases.ts";

const LANGS = ["tr", "en", "de", "fr", "zh"];
const phase = (id, state, seconds = 1) => ({ id, state, startedAt: "2026-11-23T18:00:00.000Z", seconds });

test("every phase label exists in all five locales", () => {
  for (const [id, copy] of Object.entries(PHASE_COPY)) {
    for (const key of ["active", "done"]) for (const lang of LANGS) assert.ok(copy[key][lang], `${id}.${key}.${lang}`);
  }
  for (const lang of LANGS) assert.ok(REUSED_LABEL[lang]);
});

test("a running deployment names its real phase, not a generic build", () => {
  const phases = { current: "health", state: "running", generic: false, reused: false, cached: null, phases: [phase("source", "done"), phase("build", "done"), phase("health", "running")] };
  assert.equal(currentPhaseLabel(phases).en, "Health check");
  assert.equal(phaseRows(phases).map((r) => r.id).join(), "source,build,health");
});

test("an unchanged commit shows the reuse message as a skipped build", () => {
  const phases = { current: "start", state: "running", generic: false, reused: true, cached: null, phases: [phase("source", "done"), phase("build", "skipped", 0), phase("start", "running")] };
  const build = phaseRows(phases).find((r) => r.id === "build");
  assert.equal(build.state, "skipped");
  assert.equal(build.label.tr, "Değişiklik yok, mevcut imaj kullanılıyor");
});

test("cache hit adds the from-cache note only to a built step", () => {
  const phases = { current: "image", state: "running", generic: false, reused: false, cached: true, phases: [phase("build", "done"), phase("image", "running")] };
  const rows = phaseRows(phases);
  assert.equal(rows[0].note.en, "from cache");
  assert.equal(rows[1].note, null);
});

test("unknown log format falls back to generic in progress, never a guessed phase", () => {
  const generic = { current: null, state: "running", generic: true, reused: false, cached: null, phases: [] };
  assert.equal(phaseRows(generic), null);
  assert.equal(currentPhaseLabel(generic).en, "In progress");
  assert.equal(phaseRows(undefined), null);
  assert.equal(currentPhaseLabel(null), null);
});

test("an unknown phase id from a newer API is skipped, not mislabelled", () => {
  const phases = { current: "build", state: "running", generic: false, reused: false, cached: null, phases: [phase("mystery", "running"), phase("build", "running")] };
  assert.equal(phaseRows(phases).length, 1);
});

test("failed deployments say failed", () => {
  const phases = { current: "build", state: "failed", generic: false, reused: false, cached: null, phases: [phase("build", "failed")] };
  assert.equal(currentPhaseLabel(phases).tr, "Başarısız");
});
