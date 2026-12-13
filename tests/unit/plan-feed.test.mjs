import assert from "node:assert/strict";
import test from "node:test";
import { createPlanFeed, planQueryString } from "../../app/catalog/plan-feed.ts";
import { parsePlanCatalog } from "../../app/catalog/plan-catalog.ts";

const plan = (over = {}) => ({
  id: "container-free", category: "container", kind: "CONTAINER", name: { tr: "Ücretsiz", en: "Free", zh: "免费" },
  monthly_price: "0.00", yearly_price: "0.00", currency: "TRY", cpu_limit: "1", memory_mb: 2048, disk_gb: 10,
  app_quota: 1, active: true, trial_days: null, ...over,
});
const body = (plans) => ({ status: "ok", plans, founderOffer: { total: 10, claimed: 1, remaining: 9, discount_percent: "50" } });
const json = (value, status = 200) => new Response(JSON.stringify(value), { status, headers: { "Content-Type": "application/json" } });

function harness(handler, options = {}) {
  const clock = { time: 1_000 };
  const calls = [];
  const feed = createPlanFeed({
    baseUrl: "https://api.example.test/api/", parse: parsePlanCatalog, now: () => clock.time, timeoutMs: 40, onError: (m) => calls.push(["error", m]),
    fetchImpl: async (url, init) => { calls.push([String(url), init]); return handler(String(url), init); }, ...options,
  });
  return { feed, clock, calls, requests: () => calls.filter((c) => c[0] !== "error") };
}

test("query string matches the client api.plans", () => {
  assert.equal(planQueryString({ category: "container", includeUnavailable: true, currency: "TRY" }), "?category=container&includeUnavailable=true&currency=TRY");
  assert.equal(planQueryString({}), "");
});

test("requests carry no credentials, cookies or authorization and use the configured base", async () => {
  const { feed, requests } = harness(() => json(body([plan()])));
  const result = await feed.load({ category: "container" });
  assert.equal(result.plans[0].id, "container-free");
  const [[url, init]] = requests();
  assert.equal(url, "https://api.example.test/api/plans?category=container");
  assert.equal(init.credentials, "omit");
  assert.equal(init.redirect, "error");
  assert.deepEqual(Object.keys(init.headers), ["Accept"]);
});

test("a successful read is served from memory for the TTL, then refreshed", async () => {
  const { feed, clock, requests } = harness(() => json(body([plan()])), { ttlMs: 60_000 });
  await feed.load({ category: "container" });
  clock.time += 59_000;
  await feed.load({ category: "container" });
  assert.equal(requests().length, 1);
  clock.time += 2_000;
  await feed.load({ category: "container" });
  assert.equal(requests().length, 2);
});

test("different queries do not share cache entries", async () => {
  const { feed, requests } = harness(() => json(body([plan()])));
  await feed.load({ category: "container", currency: "TRY" });
  await feed.load({ category: "container", currency: "EUR" });
  assert.equal(requests().length, 2);
});

test("concurrent identical reads are coalesced into one request", async () => {
  let release;
  const gate = new Promise((resolve) => { release = resolve; });
  const { feed, requests } = harness(async () => { await gate; return json(body([plan()])); }, { timeoutMs: 1_000 });
  const reads = Promise.all([feed.load({ category: "container" }), feed.load({ category: "container" }), feed.load({ category: "container" })]);
  release();
  const results = await reads;
  assert.equal(requests().length, 1);
  assert.equal(results[0], results[2]);
});

test("a hanging API times out to null instead of blocking the page", async () => {
  const { feed, calls } = harness((_url, init) => new Promise((_resolve, reject) => init.signal.addEventListener("abort", () => reject(new Error("aborted")))));
  const started = Date.now();
  assert.equal(await feed.load({ category: "container" }), null);
  assert.ok(Date.now() - started < 1_000);
  assert.match(calls.find((c) => c[0] === "error")[1], /timeout/);
});

test("a fetch that ignores the abort signal is still abandoned at the deadline", async () => {
  const { feed } = harness(() => new Promise(() => {}));
  assert.equal(await feed.load({ category: "container" }), null);
});

test("network errors, HTTP errors, bad JSON and malformed catalogs all fall back to null", async () => {
  const cases = [
    () => { throw new TypeError("fetch failed"); },
    () => json({ status: "Error" }, 500),
    () => new Response("<html>", { status: 200 }),
    () => json({ plans: [{ id: 1 }] }),
    () => json(null),
  ];
  for (const handler of cases) {
    const { feed } = harness(handler);
    assert.equal(await feed.load({ category: "container" }), null);
  }
});

test("failures are remembered briefly so a down API is not retried on every request", async () => {
  let healthy = false;
  const { feed, clock, requests } = harness(() => healthy ? json(body([plan()])) : json({}, 503), { failureTtlMs: 5_000 });
  assert.equal(await feed.load({ category: "container" }), null);
  assert.equal(await feed.load({ category: "container" }), null);
  assert.equal(requests().length, 1);
  healthy = true;
  clock.time += 5_001;
  assert.equal((await feed.load({ category: "container" })).plans.length, 1);
  assert.equal(requests().length, 2);
});

test("an oversized response is rejected", async () => {
  const { feed } = harness(() => new Response("x".repeat(600 * 1024)));
  assert.equal(await feed.load({ category: "container" }), null);
});

test("empty USD catalog falls back to the TRY catalog like the client", async () => {
  const { feed, requests } = harness((url) => json(body(url.includes("currency=USD") ? [] : [plan()])));
  const result = await feed.load({ category: "container", currency: "USD" });
  assert.equal(result.plans[0].currency, "TRY");
  assert.deepEqual(requests().map((c) => c[0].split("?")[1]), ["category=container&currency=USD", "category=container&currency=TRY"]);
});

test("a failing USD read does not trigger the TRY fallback", async () => {
  const { feed, requests } = harness(() => json({}, 500));
  assert.equal(await feed.load({ category: "container", currency: "USD" }), null);
  assert.equal(requests().length, 1);
});

test("clear() empties the cache", async () => {
  const { feed, requests } = harness(() => json(body([plan()])));
  await feed.load({ category: "container" });
  feed.clear();
  await feed.load({ category: "container" });
  assert.equal(requests().length, 2);
});
