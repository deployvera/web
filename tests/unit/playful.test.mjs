import test from "node:test";
import assert from "node:assert/strict";
import { buildSteps, smallestFittingPlan, fillRatio, overflowIndex, sizedPlans } from "../../app/playful/resource-logic.ts";

const plan = (id, cpu, mem, price, over = {}) => ({
  id, category: "container", kind: "CONTAINER", name: { tr: id, en: id, zh: id }, monthly_price: String(price), yearly_price: String(price),
  currency: "TRY", cpu_limit: cpu, memory_mb: mem, disk_gb: 2, app_quota: 1, active: true, trial_days: null, ...over,
});
const catalog = [plan("free", "0.50", 512, 0), plan("starter", "1.00", 2048, 149), plan("standard", "3", 6144, 349), plan("pro", "6", 12288, 699), plan("off", "12", 32768, 1999, { active: false })];

test("steps come from active catalog plans, sorted and unique", () => {
  const steps = buildSteps([...catalog, plan("dup", "1.00", 2048, 150)]);
  assert.deepEqual(steps.cpu, [0.5, 1, 3, 6]);
  assert.deepEqual(steps.memoryMb, [512, 2048, 6144, 12288]);
  assert.deepEqual(buildSteps([]), { cpu: [], memoryMb: [] });
  assert.equal(sizedPlans(catalog).some((p) => p.id === "off"), false);
});

test("smallest fitting plan covers both cpu and ram, cheapest first", () => {
  const steps = buildSteps(catalog);
  assert.equal(smallestFittingPlan(catalog, steps, { cpuIndex: 0, memoryIndex: 0 }).id, "free");
  assert.equal(smallestFittingPlan(catalog, steps, { cpuIndex: 1, memoryIndex: 0 }).id, "starter");
  assert.equal(smallestFittingPlan(catalog, steps, { cpuIndex: 0, memoryIndex: 2 }).id, "standard");
  assert.equal(smallestFittingPlan(catalog, steps, { cpuIndex: 3, memoryIndex: 3 }).id, "pro");
});

test("overflow step or an uncoverable combination yields no plan", () => {
  const steps = buildSteps(catalog);
  assert.equal(smallestFittingPlan(catalog, steps, { cpuIndex: overflowIndex(steps.cpu), memoryIndex: 0 }), null);
  assert.equal(smallestFittingPlan(catalog, steps, { cpuIndex: 0, memoryIndex: overflowIndex(steps.memoryMb) }), null);
  const skewed = [plan("a", "1", 1024, 10), plan("b", "4", 512, 20)];
  assert.equal(smallestFittingPlan(skewed, buildSteps(skewed), { cpuIndex: 1, memoryIndex: 1 }), null);
});

test("fill ratio scales against the largest catalog value and caps at 1", () => {
  assert.equal(fillRatio([1, 2, 4], 0), 0.25);
  assert.equal(fillRatio([1, 2, 4], 2), 1);
  assert.equal(fillRatio([1, 2, 4], 3), 1);
  assert.equal(fillRatio([], 0), 0);
});
