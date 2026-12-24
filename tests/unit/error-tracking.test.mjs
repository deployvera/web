import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";

const source = readFileSync(new URL("../../app/clientarea/services/error-tracking.ts", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
const m = await import(`data:text/javascript;base64,${Buffer.from(compiled).toString("base64")}`);

const base = { eligible: true, reason: null, enabled: false, status: null, dsn: null, ingestRateLimit: null, retentionDays: 30 };

test("card view maps every API state", () => {
  assert.equal(m.cardView(null), "hidden");
  assert.equal(m.cardView({ ...base, eligible: false, reason: "free_plan" }), "free_plan");
  assert.equal(m.cardView({ ...base, eligible: false, reason: "trial_ended" }), "trial_ended");
  assert.equal(m.cardView({ ...base, eligible: false, reason: "not_configured" }), "hidden");
  assert.equal(m.cardView({ ...base, eligible: false, reason: "something_new" }), "hidden");
  assert.equal(m.cardView(base), "off");
  assert.equal(m.cardView({ ...base, enabled: true, status: "active", dsn: "https://k@h/1" }), "on");
  assert.equal(m.cardView({ ...base, enabled: true, status: "suspended", dsn: "https://k@h/1" }), "suspended");
});

test("a 403 not-eligible body becomes a closed card state", () => {
  assert.equal(m.cardView(m.stateFromIneligible("free_plan")), "free_plan");
  assert.equal(m.cardView(m.stateFromIneligible("trial_ended")), "trial_ended");
  assert.equal(m.cardView(m.stateFromIneligible(undefined)), "hidden");
});

test("status transitions offer resolve/ignore from open and reopen from closed", () => {
  assert.deepEqual(m.nextStatuses("unresolved"), ["resolved", "ignored"]);
  assert.deepEqual(m.nextStatuses("resolved"), ["unresolved"]);
  assert.deepEqual(m.nextStatuses("ignored"), ["unresolved"]);
  assert.deepEqual(m.ISSUE_TABS, ["unresolved", "resolved", "ignored"]);
  assert.equal(m.isIssueStatus("resolved"), true);
  assert.equal(m.isIssueStatus("deleted"), false);
});

test("levels map to tones and unknown levels fall back to error", () => {
  assert.equal(m.levelTone("fatal"), "red");
  assert.equal(m.levelTone("warning"), "amber");
  assert.equal(m.levelTone("info"), "blue");
  assert.equal(m.levelTone("debug"), "neutral");
  assert.equal(m.normalizeLevel("WARNING"), "warning");
  assert.equal(m.normalizeLevel("weird"), "error");
});

test("masked DSN never contains the secret key", () => {
  const dsn = "https://abc123secret@errors.example.com/42";
  const masked = m.maskDsn(dsn);
  assert.ok(!masked.includes("abc123secret"));
  assert.ok(masked.endsWith("@errors.example.com/42"));
  assert.ok(!m.maskDsn("not a dsn").includes("not"));
});

test("setup snippets use placeholders, are short and reference the SDKs", () => {
  for (const { id } of m.SETUP_PLATFORMS) {
    const lines = m.setupSnippet(id).split("\n").length;
    assert.ok(lines >= 4 && lines <= 6, `${id}: ${lines} lines`);
    assert.ok(!/https?:\/\/\S+@/.test(m.setupSnippet(id)));
  }
  assert.match(m.setupSnippet("node"), /@sentry\/node[\s\S]*process\.env\.SENTRY_DSN/);
  assert.match(m.setupSnippet("python"), /sentry_sdk[\s\S]*SENTRY_DSN/);
  assert.match(m.setupSnippet("php"), /getenv\('SENTRY_DSN'\)/);
  assert.match(m.setupSnippet("browser"), /@sentry\/browser[\s\S]*YOUR_DSN/);
  assert.equal(m.installCommand("php"), "composer require sentry/sentry");
});

test("frames are shown most recent first and located with line and column", () => {
  const frames = [{ filename: "a.js", lineno: 1 }, { filename: "b.js", lineno: 2, colno: 7, inApp: true }];
  assert.deepEqual(m.orderFrames(frames).map((f) => f.filename), ["b.js", "a.js"]);
  assert.deepEqual(m.orderFrames(null), []);
  assert.equal(m.frameLocation(frames[1]), "b.js:2:7");
  assert.equal(m.frameLocation(frames[0]), "a.js:1");
  assert.equal(m.frameLocation({}), "?");
});

test("rate-limit window uses the largest whole unit", () => {
  assert.equal(m.windowLabel(60, "en"), "1 minute");
  assert.equal(m.windowLabel(3600, "en"), "1 hour");
  assert.equal(m.windowLabel(90, "en"), "90 seconds");
  assert.match(m.windowLabel(60, "tr"), /1 dakika/);
});

test("copy exists in every locale with identical keys and no brand names of the backend", () => {
  const keys = Object.keys(m.trackingCopy.tr).sort();
  for (const lang of ["tr", "en", "de", "fr", "zh"]) {
    const c = m.trackingCopy[lang];
    assert.deepEqual(Object.keys(c).sort(), keys);
    assert.deepEqual(Object.keys(c.levels).sort(), ["debug", "error", "fatal", "info", "warning"]);
    assert.ok(c.rate("100", "1 min").includes("100"));
    assert.ok(c.retention(30).includes("30"));
    assert.ok(c.compatible.includes("Sentry"));
  }
  assert.match(m.trackingCopy.tr.freePlan, /Ücretli planlarda/);
});

test("the card does not touch client-side error reporting or organisation data", () => {
  const card = readFileSync(new URL("../../app/clientarea/services/error-tracking-card.tsx", import.meta.url), "utf8");
  assert.doesNotMatch(card, /observability|captureException|reportClientError/i);
  assert.doesNotMatch(card, /organization|organisation|project_id|projectId/i);
});
