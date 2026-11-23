import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const read = (p) => fs.readFileSync(new URL(`../../${p}`, import.meta.url), "utf8");

test("Turnstile error codes map to keys present in all five locales", () => {
  assert.match(read("app/api/errors.ts"), /CAPTCHA_FAILED[^\n]*err\.captchaFailed/);
  assert.match(read("app/api/errors.ts"), /EMAIL_UNDELIVERABLE[^\n]*err\.emailUndeliverable/);
  const manage = read("app/i18n/translations-manage.ts");
  for (const key of ["err.captchaFailed", "err.emailUndeliverable"])
    assert.equal(manage.split(`"${key}":`).length - 1, 5, `${key} in 5 locales`);
});

test("CSP allows Cloudflare challenges for script and frame, nothing else widened", () => {
  for (const file of ["app/root.tsx", "app/entry.server.tsx"]) {
    const src = read(file);
    assert.match(src, /script-src[^\n]*https:\/\/challenges\.cloudflare\.com/, file);
    assert.match(src, /frame-src[^\n]*https:\/\/challenges\.cloudflare\.com/, file);
    assert.doesNotMatch(src, /unsafe-eval/, file);
  }
});

test("widget is opt-in by site key, client-only, and token goes out as turnstileToken", () => {
  const widget = read("app/auth/turnstile.tsx");
  assert.match(widget, /VITE_TURNSTILE_SITE_KEY/);
  assert.match(widget, /if \(!turnstileEnabled\) return null/);
  assert.match(widget, /language: turnstileLanguage\(lang\)/);
  assert.match(read("app/api/client.ts"), /turnstileToken/);
  assert.match(read(".env.example"), /^VITE_TURNSTILE_SITE_KEY=$/m);
});

test("footer newsletter loads the widget only after focusing the email field and has own copy for 5 locales", () => {
  const footer = read("app/components/site-footer.tsx");
  assert.match(footer, /onFocus=\{\(\) => \{ if \(turnstileEnabled\) setCaptchaWanted\(true\)/);
  assert.match(footer, /turnstileEnabled && captchaWanted && <TurnstileWidget/);
  assert.equal(footer.split("    captcha:").length - 1, 5);
  assert.match(footer, /CAPTCHA_FAILED/);
});
