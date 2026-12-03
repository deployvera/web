import assert from "node:assert/strict";
import test from "node:test";
import { PHONE_SCREEN_QUERY, skipScene } from "../../app/landing/nova/scene-policy.ts";

test("a phone screen never downloads the 3D scene", () => {
  assert.equal(skipScene({ phoneScreen: true }), true);
  assert.equal(skipScene({ phoneScreen: true, deviceMemory: 8 }), true);
});

test("desktop and tablet screens with a good device and connection still load the scene, as before", () => {
  assert.equal(skipScene({}), false);
  assert.equal(skipScene({ phoneScreen: false, deviceMemory: 8, effectiveType: "4g", saveData: false }), false);
  assert.equal(skipScene({ deviceMemory: 4 }), false);
});

test("the earlier rules are unchanged: data saver, 2g/3g and low memory skip the scene", () => {
  assert.equal(skipScene({ saveData: true }), true);
  for (const type of ["slow-2g", "2g", "3g"]) assert.equal(skipScene({ effectiveType: type }), true, type);
  assert.equal(skipScene({ deviceMemory: 2 }), true);
  assert.equal(skipScene({ deviceMemory: 3.5 }), true);
});

test("the phone query matches narrow viewports and small touch screens only", () => {
  assert.ok(PHONE_SCREEN_QUERY.includes("max-width: 680px"));
  assert.ok(PHONE_SCREEN_QUERY.includes("pointer: coarse"));
});
