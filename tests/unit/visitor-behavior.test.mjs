import assert from "node:assert/strict";
import test from "node:test";
import { behaviorPathAllowed, clampDurationMs, elementIdentifier, MAX_LEAVE_DURATION_MS } from "../../app/marketing/behavior-policy.ts";

const el = (tag, { id, classes = [], track, form = false } = {}) => {
  const self = {
    tagName: tag.toUpperCase(), id, classList: classes,
    getAttribute: (n) => (n === "data-track" ? track ?? null : null),
    closest(sel) {
      if (sel.includes("input,textarea")) return form ? self : null;
      if (sel === "[data-track]") return track ? self : null;
      return self;
    },
  };
  return self;
};

test("panel, admin and auth paths are never tracked", () => {
  for (const p of ["/clientarea", "/clientarea/services", "/tiramisu/users", "/login", "/verify-otp", "/forgot-password", "/reset-password/x", "/oauth/authorize"]) assert.equal(behaviorPathAllowed(p), false, p);
  for (const p of ["/", "/tr", "/en/pricing", "/register", "/docs/start", "/tr/blog/x?utm=1"]) assert.equal(behaviorPathAllowed(p), true, p);
});

test("element identifiers use data-track or a short selector, never text", () => {
  assert.equal(elementIdentifier(el("a", { track: "cta-signup" })), "t:cta-signup");
  assert.equal(elementIdentifier(el("button", { id: "buy", classes: ["btn", "primary", "extra"] })), "button#buy.btn.primary");
  assert.equal(elementIdentifier(el("input", { id: "email", form: true })), "input");
  assert.equal(elementIdentifier(el("div", { classes: ["a1234", "ok"] })), "div.ok");
  assert.equal(elementIdentifier(null), "body");
});

test("durations are clamped to a safe range", () => {
  assert.equal(clampDurationMs(-5), 0);
  assert.equal(clampDurationMs(Number.NaN), 0);
  assert.equal(clampDurationMs(Number.POSITIVE_INFINITY), 0);
  assert.equal(clampDurationMs(1234.6), 1235);
  assert.equal(clampDurationMs(9_999_999_999), MAX_LEAVE_DURATION_MS);
});
