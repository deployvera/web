import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { mergeAttribution, referrerAttribution } from "../../app/marketing/attribution.ts";

const site = "deployvera.com";
const visit = (extra = {}) => ({ referrer: "", siteHost: site, pathname: "/", search: "", ...extra });

test("empty referrer is direct, same-site referrer carries no source", () => {
  assert.deepEqual(referrerAttribution("", site), { source: "direct", medium: "none" });
  assert.equal(referrerAttribution("https://www.deployvera.com/", site), null);
});

test("search engines, assistants and social hosts classify", () => {
  assert.deepEqual(referrerAttribution("https://www.google.com.br/", site), { source: "google", medium: "organic" });
  assert.deepEqual(referrerAttribution("https://m.baidu.com/s?wd=x", site), { source: "baidu", medium: "organic" });
  assert.deepEqual(referrerAttribution("https://gemini.google.com/", site), { source: "gemini", medium: "referral" });
  assert.deepEqual(referrerAttribution("https://t.co/abc", site), { source: "twitter", medium: "referral" });
  assert.deepEqual(referrerAttribution("https://blog.example.org/post", site), { source: "blog.example.org", medium: "referral" });
});

test("first touch survives a later same-site hard navigation to /register", () => {
  const first = mergeAttribution({}, visit({ referrer: "https://www.google.com/", pathname: "/en" }));
  const later = mergeAttribution(first, visit({ referrer: "https://deployvera.com/en", pathname: "/register" }));
  assert.equal(later.source, "google");
  assert.equal(later.landingPath, "/en");
});

test("same-site referrer with empty storage invents neither source nor landing", () => {
  const next = mergeAttribution({}, visit({ referrer: "https://deployvera.com/", pathname: "/register" }));
  assert.equal(next.source, undefined);
  assert.equal(next.landingPath, undefined);
});

test("utm and click ids win over the referrer", () => {
  const utm = mergeAttribution({}, visit({ referrer: "https://t.co/x", search: "?utm_source=newsletter&utm_campaign=dec" }));
  assert.deepEqual([utm.source, utm.medium, utm.campaign], ["newsletter", "campaign", "dec"]);
  const ads = mergeAttribution({}, visit({ search: "?gclid=abc" }));
  assert.deepEqual([ads.source, ads.medium], ["google", "cpc"]);
});

test("non-consented visitor keeps the first touch across a full page load (sessionStorage roundtrip)", () => {
  const store = new Map(); // sessionStorage stand-in; a full load drops module memory but not the store
  const load = (input) => {
    const current = JSON.parse(store.get("deployvera_attribution") || "{}");
    store.set("deployvera_attribution", JSON.stringify(mergeAttribution(current, visit(input))));
  };
  load({ referrer: "https://news.ycombinator.com/", pathname: "/en", search: "?utm_campaign=launch" });
  load({ referrer: "https://deployvera.com/en", pathname: "/register" });
  const kept = JSON.parse(store.get("deployvera_attribution"));
  assert.deepEqual([kept.source, kept.medium, kept.campaign, kept.landingPath], ["hackernews", "referral", "launch", "/en"]);
});

test("consent code neither purges the attribution key nor gates its write", () => {
  const consent = readFileSync(new URL("../../app/marketing/consent.ts", import.meta.url), "utf8");
  const analytics = readFileSync(new URL("../../app/marketing/analytics.tsx", import.meta.url), "utf8");
  assert.ok(!consent.includes("deployvera_attribution"));
  assert.match(analytics, /^\s*sessionStorage\.setItem\(ATTRIBUTION_KEY/m);
  assert.ok(!/if \(measurementAllowed\(\)\) sessionStorage\.setItem\(ATTRIBUTION_KEY/.test(analytics));
});
