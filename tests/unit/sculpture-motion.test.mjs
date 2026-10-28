import test from "node:test";
import assert from "node:assert/strict";
import {sculptureMotion} from "../../app/landing/sculpture-motion.ts";
test("articulated poses stay bounded and reversible along native scrolling",()=>{
 assert.notEqual(sculptureMotion(0,0).wing,sculptureMotion(0,1).wing);
 assert.ok(Math.abs(sculptureMotion(.4,1).x-sculptureMotion(.401,1).x)<.08);
 assert.ok(Object.values(sculptureMotion(NaN,Infinity)).every(Number.isFinite));
});

test("Veyra alternates sides opposite each chapter's copy",()=>{
 for(const [p,side] of [[0,1],[.25,-1],[.5,1],[.75,-1],[1,1]]) assert.equal(Math.sign(sculptureMotion(p,0).x),side);
});
