import assert from "node:assert/strict";
import test from "node:test";
import { sanitizeLogForDisplay, stripLogControls } from "../../app/clientarea/deployments/log-text.ts";

test("removes terminal colour codes but keeps line breaks and tabs", () => {
  assert.equal(stripLogControls("\u001B[31mhata\u001B[0m\n\tsatır"), "hata\n\tsatır");
});

test("removes bidi override characters and replaces control bytes", () => {
  assert.equal(stripLogControls("a‮b"), "ab");
  assert.equal(stripLogControls("a\u0000b"), "a�b");
});

test("copy text keeps the whole log while the display text is shortened", () => {
  const long = "x".repeat(600_000);
  assert.equal(stripLogControls(long).length, 600_000);
  const shown = sanitizeLogForDisplay(long);
  assert.ok(shown.length < 600_000);
  assert.ok(shown.startsWith("[... 100000 karakter"));
});

test("short logs are displayed unchanged", () => {
  assert.equal(sanitizeLogForDisplay("tamam"), "tamam");
});
