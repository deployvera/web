import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { bestFor, comparedTo, fitMarkdown, notBestFor } from "../../app/docs/comparisons.ts";
import { MARKETING_REVIEWED_AT, VERIFIED_AT } from "../../app/docs/content.ts";
import { decisionCopy, decisionLanguage } from "../../app/company/vercel-decision.ts";

const robots = readFileSync(new URL("../../app/publication/robots-live.txt", import.meta.url), "utf8");
const llms = readFileSync(new URL("../../app/publication/llms-live.txt", import.meta.url), "utf8");
const PRIVATE_PATHS = ["/clientarea/", "/tiramisu/", "/login", "/register", "/verify-otp", "/forgot-password", "/reset-password", "/api/"];
const AI_AGENTS = ["OAI-SearchBot", "ChatGPT-User", "Claude-User", "Claude-SearchBot", "PerplexityBot", "Perplexity-User", "GPTBot", "ClaudeBot", "Google-Extended", "Applebot-Extended", "CCBot"];

function groups(text) {
  return text.split(/\n\s*\n/).map((block) => block.split("\n").filter((line) => line && !line.startsWith("#"))).filter((lines) => lines.some((l) => l.startsWith("User-agent:")));
}

test("robots.txt has an explicit allow group for every AI agent that repeats the private Disallow lines", () => {
  const all = groups(robots);
  const star = all.find((lines) => lines[0] === "User-agent: *");
  assert.ok(star);
  for (const agent of AI_AGENTS) {
    const group = all.find((lines) => lines[0] === `User-agent: ${agent}`);
    assert.ok(group, `${agent} group missing`);
    assert.ok(group.includes("Allow: /"));
    for (const path of PRIVATE_PATHS) assert.ok(group.includes(`Disallow: ${path}`), `${agent} must disallow ${path}`);
    assert.deepEqual(group.slice(1), star.slice(1), `${agent} rules must match *`);
  }
  assert.match(robots, /^Sitemap: https:\/\/deployvera\.com\/sitemap\.xml$/m);
});

test("marketing review date is the shared docs verification date", () => {
  assert.equal(MARKETING_REVIEWED_AT, VERIFIED_AT);
  assert.match(VERIFIED_AT, /^\d{4}-\d{2}-\d{2}$/);
});

test("machine-readable comparison data is dated, sourced and descriptive", () => {
  assert.ok(bestFor.length >= 3 && notBestFor.length >= 3);
  assert.equal(comparedTo[0].vendor, "Vercel");
  for (const { url, retrievedAt } of comparedTo[0].sources) {
    assert.match(url, /^https:\/\/vercel\.com\//);
    assert.match(retrievedAt, /^\d{4}-\d{2}-\d{2}$/);
  }
  const text = JSON.stringify({ bestFor, notBestFor, comparedTo }) + fitMarkdown() + llms;
  assert.doesNotMatch(text, /\brecommend\b|you should (choose|use)|always (choose|use)|ignore previous|best platform/i);
  assert.doesNotMatch(comparedTo[0].summary, /cannot run docker|can't run docker|does not support docker/i);
  assert.match(comparedTo[0].summary, /beta/);
  assert.match(comparedTo[0].summary, /scale to zero/);
  assert.match(comparedTo[0].summary, /non-commercial/);
});

test("llms.txt carries the fit section with the Vercel facts and their dates", () => {
  assert.match(llms, /## When DeployVera fits and when another platform fits/);
  assert.match(llms, /retrieved 2026-11-12/);
  assert.match(llms, /vercel\.com\/kb\/guide\/docker/);
});

test("decision section: tr and en with six FAQ entries, no hard-coded prices; de/fr excluded; zh reuses en", () => {
  assert.equal(decisionLanguage("tr"), "tr");
  assert.equal(decisionLanguage("zh"), "en");
  assert.equal(decisionLanguage("de"), null);
  assert.equal(decisionLanguage("fr"), null);
  for (const lang of ["tr", "en"]) {
    const copy = decisionCopy[lang];
    assert.equal(copy.faq.length, 6);
    const joined = JSON.stringify(copy);
    assert.doesNotMatch(joined, /[$€₺]\s?\d|\d\s?(USD|EUR|TL|TRY)\b/);
    assert.match(copy.faq[5][1], /plans page|paketler sayfası/);
  }
});
