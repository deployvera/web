import assert from "node:assert/strict";
import test from "node:test";
import { STATIC_BUILD_PACKS, withStaticMode } from "../../app/clientarea/deployments/build-settings-static.ts";

test("static mode is offered only for automatic build methods", () => {
  assert.deepEqual([...STATIC_BUILD_PACKS], ["nixpacks", "railpack"]);
  assert.equal(STATIC_BUILD_PACKS.includes("dockerfile"), false);
});

test("turning static on resets a chosen PHP version to auto without mutating the input", () => {
  const before = { isStatic: false, phpVersion: "8.3", port: 3000 };
  const after = withStaticMode(before, true);
  assert.deepEqual(after, { isStatic: true, phpVersion: "auto", port: 3000 });
  assert.deepEqual(before, { isStatic: false, phpVersion: "8.3", port: 3000 });
});

test("a stored custom PHP value is also reset when static is enabled", () => {
  assert.equal(withStaticMode({ isStatic: false, phpVersion: "keep" }, true).phpVersion, "auto");
});

test("turning static off keeps the other values", () => {
  assert.deepEqual(withStaticMode({ isStatic: true, phpVersion: "auto", port: 80 }, false), { isStatic: false, phpVersion: "auto", port: 80 });
});
