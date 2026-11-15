import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";

const load = (path, patch = (text) => text) => {
  const source = patch(readFileSync(new URL(path, import.meta.url), "utf8"));
  const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
  return import(`data:text/javascript;base64,${Buffer.from(compiled).toString("base64")}`);
};
const errors = await load("../../app/api/errors.ts", (text) => text
  .replace('import { HostingApiError } from "./client";', 'export class HostingApiError extends Error { constructor(code, httpStatus, retryAfterSeconds) { super(); this.code = code; this.httpStatus = httpStatus; this.retryAfterSeconds = retryAfterSeconds; } }'));
const { apiMessage, githubCallbackMessage, githubRateLimitMessage, HostingApiError } = errors;
const manage = await load("../../app/i18n/translations-manage.ts");

test("each GitHub failure class has its own message", () => {
  const key = (code) => apiMessage(new HostingApiError(code)).key;
  assert.equal(key("GITHUB_RATE_LIMITED"), "err.githubRateLimited");
  assert.equal(key("GITHUB_RECONNECT_REQUIRED"), "err.githubReconnect");
  assert.equal(key("GITHUB_NOT_CONNECTED"), "err.githubReconnect");
  assert.equal(key("GITHUB_UNAVAILABLE"), "err.githubUnavailable");
  assert.equal(key("GITHUB_OAUTH_FAILED"), "err.githubOauthFailed");
  assert.equal(key("GITHUB_STATE_INVALID"), "err.githubOauthFailed");
  assert.equal(key("GITHUB_FAILED"), "err.githubOauthFailed");
});

test("the OAuth callback redirect code selects the message", () => {
  assert.equal(githubCallbackMessage("GITHUB_RATE_LIMITED").key, "err.githubRateLimited");
  assert.equal(githubCallbackMessage("GITHUB_UNAVAILABLE").key, "err.githubUnavailable");
  assert.equal(githubCallbackMessage("GITHUB_RECONNECT_REQUIRED").key, "err.githubReconnect");
  assert.equal(githubCallbackMessage("GITHUB_STATE_INVALID").key, "err.githubOauthFailed");
  assert.equal(githubCallbackMessage(null).key, "err.githubOauthFailed");
  assert.equal(githubCallbackMessage("garbage <script>").key, "err.githubOauthFailed");
});

test("GitHub messages exist in all five languages and an outage is not called an incomplete connection", () => {
  const dictionaries = { tr: manage.manageTr, en: manage.manageEn, de: manage.manageDe, fr: manage.manageFr, zh: manage.manageZh };
  for (const [lang, dictionary] of Object.entries(dictionaries)) {
    for (const key of ["err.githubRateLimited", "err.githubUnavailable", "err.githubOauthFailed"]) {
      assert.ok(dictionary[key]?.length > 10, `${lang} ${key}`);
    }
    assert.notEqual(dictionary["err.githubUnavailable"], dictionary["err.githubOauthFailed"], lang);
    assert.notEqual(dictionary["err.githubRateLimited"], dictionary["err.githubUnavailable"], lang);
  }
  assert.equal(manage.manageTr["err.githubRateLimited"], "GitHub şu an istek sınırına ulaştı. Birkaç dakika sonra tekrar deneyin.");
  assert.equal(manage.manageTr["err.githubUnavailable"], "GitHub'a şu an ulaşılamıyor. Birkaç dakika sonra tekrar deneyin.");
  assert.equal(manage.manageTr["err.githubOauthFailed"], "GitHub bağlantısı tamamlanamadı. Lütfen tekrar deneyin.");
});

test("a rate-limit response with retryAfterSeconds shows the wait time; without it the old message stays", () => {
  const withRetry = (seconds) => apiMessage(new HostingApiError("GITHUB_RATE_LIMITED", 429, seconds));
  assert.deepEqual({ ...withRetry(720) }, { key: "err.githubRateLimitedRetry", vars: { minutes: 12 }, code: "GITHUB_RATE_LIMITED" });
  assert.equal(withRetry(30).vars.minutes, 1, "under a minute rounds up to 1");
  assert.equal(withRetry(3700).vars.minutes, 62);
  for (const bad of [undefined, 0, -5, Number.NaN, Number.POSITIVE_INFINITY]) {
    assert.equal(withRetry(bad).key, "err.githubRateLimited", String(bad));
    assert.equal(withRetry(bad).vars, undefined);
  }
  assert.equal(githubRateLimitMessage().key, "err.githubRateLimited");
  assert.equal(apiMessage(new HostingApiError("GITHUB_UNAVAILABLE", 502, 600)).key, "err.githubUnavailable");
});

test("the retry message exists in all five languages with the {minutes} placeholder", () => {
  const dictionaries = { tr: manage.manageTr, en: manage.manageEn, de: manage.manageDe, fr: manage.manageFr, zh: manage.manageZh };
  for (const [lang, dictionary] of Object.entries(dictionaries)) {
    assert.match(dictionary["err.githubRateLimitedRetry"], /\{minutes\}/, lang);
  }
  assert.equal(manage.manageTr["err.githubRateLimitedRetry"].replace("{minutes}", "12"), "GitHub şu an istek sınırına ulaştı. Yaklaşık 12 dakika sonra tekrar deneyin.");
});
