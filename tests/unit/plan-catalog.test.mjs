import assert from "node:assert/strict";
import test from "node:test";
import { parsePlan, parsePlanCatalog } from "../../app/catalog/plan-catalog.ts";

const plan = (over = {}) => ({
  id: "container-standard", category: "container", kind: "CONTAINER",
  name: { tr: "Standart", en: "Standard", zh: "标准", de: "Standard", fr: "Standard" },
  monthly_price: "349.00", yearly_price: "299.00", currency: "TRY",
  cpu_limit: "3", memory_mb: 6144, disk_gb: 15, app_quota: 6, active: true, trial_days: null, ...over,
});
const founder = { total: 10, claimed: 1, remaining: 9, discount_percent: "50" };

test("a well-formed catalog is accepted and prices are carried verbatim", () => {
  const result = parsePlanCatalog({ status: "ok", plans: [plan()], founderOffer: founder });
  assert.equal(result.plans.length, 1);
  assert.equal(result.plans[0].monthly_price, "349.00");
  assert.deepEqual(result.founderOffer, founder);
});

test("malformed plans are dropped while valid siblings survive", () => {
  const result = parsePlanCatalog({ plans: [
    plan(), plan({ id: "bad-price", monthly_price: "abc" }), plan({ id: "neg", monthly_price: "-1" }),
    plan({ id: "no-name", name: { tr: "x" } }), plan({ id: "cur", currency: "try" }), plan({ id: "kind", kind: "X" }),
    plan({ id: "act", active: "yes" }), plan({ id: "mem", memory_mb: "6144" }), null, "text", plan({ id: "container-standard" }),
  ], founderOffer: founder });
  assert.deepEqual(result.plans.map((p) => p.id), ["container-standard"]);
});

test("a non-empty list with no valid plan, or a non-catalog body, is rejected", () => {
  assert.equal(parsePlanCatalog({ plans: [{ id: 1 }] }), null);
  assert.equal(parsePlanCatalog({ plans: "nope" }), null);
  assert.equal(parsePlanCatalog(null), null);
  assert.equal(parsePlanCatalog([plan()]), null);
});

test("an empty catalog is valid and distinct from a malformed one", () => {
  assert.deepEqual(parsePlanCatalog({ plans: [], founderOffer: founder }).plans, []);
});

test("a malformed founder offer never grants a discount", () => {
  for (const bad of [undefined, null, "x", { total: 1 }, { ...founder, remaining: -1 }, { ...founder, discount_percent: "much" }]) {
    const result = parsePlanCatalog({ plans: [plan()], founderOffer: bad });
    assert.equal(result.founderOffer.remaining, 0);
    assert.equal(result.founderOffer.discount_percent, "0");
  }
});

test("null resource fields and optional locales are normalised", () => {
  const parsed = parsePlan(plan({ cpu_limit: null, memory_mb: null, disk_gb: undefined, trial_days: undefined, name: { tr: "Ücretsiz", en: "Free", zh: "免费" } }));
  assert.equal(parsed.cpu_limit, null);
  assert.equal(parsed.disk_gb, null);
  assert.equal(parsed.trial_days, null);
  assert.equal("de" in parsed.name, false);
});

test("numeric prices from the API are kept as text", () => {
  assert.equal(parsePlan(plan({ monthly_price: 0, yearly_price: 0 })).monthly_price, "0");
});
