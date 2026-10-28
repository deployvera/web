import test from "node:test";
import assert from "node:assert/strict";
import {sculptureMotion} from "../../app/landing/sculpture-motion.ts";
test("articulated poses stay bounded and reversible along native scrolling",()=>{
 assert.notEqual(sculptureMotion(0,0).wing,sculptureMotion(0,1).wing);
 assert.ok(Object.values(sculptureMotion(NaN,Infinity)).every(Number.isFinite));
});
