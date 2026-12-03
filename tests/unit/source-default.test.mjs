import assert from "node:assert/strict";
import test from "node:test";
import { preferredSource } from "../../app/clientarea/deployments/new/source-default.ts";

test("a connected provider wins, GitHub before GitLab", () => {
  assert.equal(preferredSource({ configured: true, connected: true }, { configured: true, connected: true }), "github");
  assert.equal(preferredSource({ configured: true, connected: false }, { configured: true, connected: true }), "gitlab");
});

test("a provider that can be connected in one click opens before the public URL path", () => {
  assert.equal(preferredSource({ configured: true, connected: false }, { configured: true, connected: false }), "github");
  assert.equal(preferredSource({ configured: false }, { configured: true, connected: false }), "gitlab");
});

test("the public URL path is the default only when no provider is available", () => {
  assert.equal(preferredSource({ configured: false, connected: false }, { configured: false, connected: false }), "public");
  assert.equal(preferredSource(undefined, undefined), "public");
  assert.equal(preferredSource(null, null), "public");
});
