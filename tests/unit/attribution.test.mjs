import assert from "node:assert/strict";
import test from "node:test";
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
