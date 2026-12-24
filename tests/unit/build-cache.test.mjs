import assert from "node:assert/strict";
import test from "node:test";
import { cachedSavingsSeconds } from "../../app/clientarea/deployments/build-cache.ts";

const done = (id, durationSeconds, extra = {}) => ({
  id,
  status: "finished",
  forceRebuild: false,
  durationSeconds,
  ...extra,
});

const BASELINE = [done("a", 300), done("b", 320), done("c", 280), done("d", 310)];

test("a clearly faster normal build is credited with median minus duration", () => {
  // Taban süreler 280, 300, 310, 320 → medyan 305; kazanç 305 - 120 = 185.
  const build = done("fast", 120);
  assert.equal(cachedSavingsSeconds(build, [build, ...BASELINE]), 185);
});

test("the build itself is not part of its own baseline", () => {
  // Kendisi dahil edilseydi medyan değişip kazanç farklı çıkardı.
  const build = done("fast", 120);
  const withoutSelf = cachedSavingsSeconds(build, [build, ...BASELINE]);
  const withSelfOnly = cachedSavingsSeconds(build, [build, ...BASELINE, build]);
  assert.equal(withoutSelf, withSelfOnly);
});

test("no badge with fewer than three comparison builds", () => {
  const build = done("fast", 100);
  assert.equal(cachedSavingsSeconds(build, [build, done("a", 300), done("b", 300)]), null);
});

test("forced rebuilds never get a badge", () => {
  const build = done("forced", 60, { forceRebuild: true });
  assert.equal(cachedSavingsSeconds(build, [build, ...BASELINE]), null);
});

test("failed or running builds never get a badge", () => {
  assert.equal(cachedSavingsSeconds({ ...done("f", 60), status: "failed" }, BASELINE), null);
  assert.equal(cachedSavingsSeconds({ ...done("r", null), status: "in_progress" }, BASELINE), null);
  assert.equal(cachedSavingsSeconds({ ...done("n", null) }, BASELINE), null);
});

test("failed or running builds are excluded from the baseline", () => {
  const build = done("fast", 100);
  const recent = [
    build,
    done("a", 300),
    done("b", 300),
    { ...done("x", 900), status: "failed" },
    { ...done("y", 900), status: "in_progress" },
  ];
  // Yalnızca iki başarılı taban var; rozet yok.
  assert.equal(cachedSavingsSeconds(build, recent), null);
});

test("needs at least 30 seconds saved", () => {
  // Medyan 100; 80 sn ile kazanç 20 sn (%20) — hem süre hem oran eşiği altında.
  const baseline = [done("a", 100), done("b", 100), done("c", 100)];
  assert.equal(cachedSavingsSeconds(done("x", 80), [done("x", 80), ...baseline]), null);
});

test("needs at least 30% shorter than the median", () => {
  // Medyan 1000; 750 sn ile kazanç 250 sn ama oran %25 — eşik altı.
  const baseline = [done("a", 1000), done("b", 1000), done("c", 1000)];
  assert.equal(cachedSavingsSeconds(done("x", 750), [done("x", 750), ...baseline]), null);
  // %35 kısa: 650 sn → kazanç 350 sn, oran %35.
  assert.equal(cachedSavingsSeconds(done("x", 650), [done("x", 650), ...baseline]), 350);
});

test("saved seconds are rounded to a whole number", () => {
  const baseline = [done("a", 200), done("b", 201), done("c", 202)];
  const build = done("x", 100);
  // Medyan 201; kazanç 101.
  assert.equal(cachedSavingsSeconds(build, [build, ...baseline]), 101);
});
