import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";

const source = readFileSync(new URL("../../app/observability/privacy.ts", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
const m = await import(`data:text/javascript;base64,${Buffer.from(compiled).toString("base64")}`);

test("scrubUrl filters token, code and e-mail query values and drops the fragment", () => {
  const out = m.scrubUrl("https://deployvera.com/verify-otp?email=a%40b.com&next=%2Fclientarea&code=123456&token=abc#access_token=zzz");
  assert.ok(!out.includes("a%40b.com") && !out.includes("123456") && !out.includes("abc") && !out.includes("zzz"));
  assert.ok(out.includes("next=%2Fclientarea"));
  assert.ok(!out.includes("#"));
});

test("scrubUrl keeps relative URLs relative and masks opaque path segments", () => {
  assert.equal(m.scrubUrl("/clientarea/projects?page=2"), "/clientarea/projects?page=2");
  assert.equal(m.scrubUrl("/reset-password/Abcdef1234567890Abcdef1234567890"), "/reset-password/_token_");
});

test("scrubString removes e-mails, bearer credentials and API tokens", () => {
  const out = m.scrubString("fail for me@example.com with Bearer abcdefgh12345678 and dvp_ABCDEFGH12345");
  assert.ok(!/me@example|abcdefgh12345678|dvp_ABCDEFGH/.test(out));
});

test("scrubEvent removes user, cookies, headers, body and query string", () => {
  const event = m.scrubEvent({
    user: { id: "1", email: "me@example.com", ip_address: "1.2.3.4" },
    message: "boom for me@example.com",
    request: {
      url: "https://deployvera.com/login?token=secret",
      query_string: "token=secret",
      cookies: { deployvera_user: "x" },
      data: { password: "hunter2" },
      headers: { Authorization: "Bearer abcdefgh12345678", Cookie: "a=b", "User-Agent": "UA" },
    },
    breadcrumbs: [{ category: "fetch", data: { url: "https://api.deployvera.com/x?code=9", body: "secret" } }],
  });
  const json = JSON.stringify(event);
  assert.equal(event.user, undefined);
  assert.ok(!/hunter2|me@example|secret|abcdefgh12345678|deployvera_user|code=9/.test(json), json);
  assert.deepEqual(event.request.headers, { "User-Agent": "UA" });
});

test("scrubEvent drops extension errors", () => {
  const event = { exception: { values: [{ stacktrace: { frames: [{ filename: "chrome-extension://abc/content.js" }] } }] } };
  assert.equal(m.scrubEvent(event), null);
});

test("breadcrumbs: input, click and console crumbs are dropped", () => {
  assert.equal(m.scrubBreadcrumb({ category: "ui.input" }), null);
  assert.equal(m.scrubBreadcrumb({ category: "ui.click" }), null);
  assert.equal(m.scrubBreadcrumb({ category: "console", message: "x" }), null);
  assert.equal(m.scrubBreadcrumb({ category: "navigation", data: { from: "/a?token=1", to: "/b" } }).data.from, "/a?token=[Filtered]");
});

test("rate limiter allows one event per key per window", () => {
  let t = 1000;
  const allow = m.createRateLimiter(60_000, () => t);
  assert.equal(allow("invalid_credentials"), true);
  assert.equal(allow("invalid_credentials"), false);
  assert.equal(allow("locked"), true);
  t += 59_999;
  assert.equal(allow("invalid_credentials"), false);
  t += 1;
  assert.equal(allow("invalid_credentials"), true);
});

test("authFailureReason maps only login failures", () => {
  assert.equal(m.authFailureReason({ code: "INVALID_CREDENTIALS" }), "invalid_credentials");
  assert.equal(m.authFailureReason({ code: "CAPTCHA_FAILED" }), "turnstile_failed");
  assert.equal(m.authFailureReason({ code: "MFA_INVALID" }), "mfa_failed");
  assert.equal(m.authFailureReason({ code: "MFA_TOO_MANY" }), "locked");
  assert.equal(m.authFailureReason({ httpStatus: 429 }), "rate_limited");
  assert.equal(m.authFailureReason({ code: "SUSPENDED" }), null);
  assert.equal(m.authFailureReason(null), null);
});

test("ignore list covers known noise", () => {
  const hit = (msg) => m.IGNORE_ERRORS.some((p) => (typeof p === "string" ? msg.includes(p) : p.test(msg)));
  assert.ok(hit("ResizeObserver loop completed with undelivered notifications."));
  assert.ok(hit("AbortError: The user aborted a request."));
  assert.ok(!hit("TypeError: x is undefined"));
});
