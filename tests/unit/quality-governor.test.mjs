import test from "node:test";
import assert from "node:assert/strict";
import { createQualityGovernor } from "../../app/landing/nova/quality-governor.ts";

/** Feed `frames` ticks `interval` ms apart; return the 1-based tick numbers and actions that fired. */
function run(governor, frames, interval, canLower = true, start = 1000) {
  const fired = [];
  for (let i = 0; i < frames; i++) {
    const action = governor.sample(start + i * interval, canLower);
    if (action !== "none") fired.push({ tick: i + 1, action });
  }
  return fired;
}

test("healthy 60 Hz never triggers an action", () => {
  assert.deepEqual(run(createQualityGovernor(), 2000, 16.7), []);
});

test("a 36 fps device (28 ms) is still acceptable", () => {
  assert.deepEqual(run(createQualityGovernor(), 2000, 28), []);
});

test("sustained slow frames first lower the resolution, after warm-up and two slow windows", () => {
  // tick 1 sets the baseline, 60 warm-up frames, then 2 windows of 45 frames
  const fired = run(createQualityGovernor(), 400, 50);
  assert.equal(fired[0].action, "lower-resolution");
  assert.equal(fired[0].tick, 1 + 60 + 45 * 2);
});

test("still slow after the resolution step: the next step is the still-image fallback", () => {
  const governor = createQualityGovernor();
  const first = run(governor, 151, 50, true); // stop exactly at the step (tick 151)
  assert.equal(first[0].action, "lower-resolution");
  // the scene is now at pixel ratio 1, so lowering is no longer offered; the governor settles again
  const next = run(governor, 400, 50, false, 1000 + 151 * 50);
  assert.equal(next[0].action, "fallback");
  assert.equal(next[0].tick, 60 + 45 * 2); // 60 warm-up frames, then two slow windows of 45
});

test("a device already at pixel ratio 1 goes straight to the fallback", () => {
  const fired = run(createQualityGovernor(), 400, 50, false);
  assert.equal(fired[0].action, "fallback");
});

test("a 30 fps cap (efficiency mode, 33 ms) counts as slow", () => {
  assert.equal(run(createQualityGovernor(), 400, 33.4, false)[0].action, "fallback");
});

test("one slow window followed by a fast one resets the streak", () => {
  const governor = createQualityGovernor();
  let t = 1000;
  const feed = (frames, interval) => {
    const out = [];
    for (let i = 0; i < frames; i++) { t += interval; const a = governor.sample(t, true); if (a !== "none") out.push(a); }
    return out;
  };
  assert.deepEqual(feed(1 + 60 + 45, 50), []);   // warm-up + one slow window
  assert.deepEqual(feed(45, 16.7), []);           // a healthy window clears the streak
  assert.deepEqual(feed(45, 50), []);             // a single slow window again: no action yet
});

test("gaps from hidden or throttled tabs are ignored", () => {
  const governor = createQualityGovernor();
  let t = 1000;
  const actions = [];
  for (let i = 0; i < 3000; i++) {
    t += i % 90 === 89 ? 1500 : 16.7; // periodic long gap (tab switched away and back)
    const a = governor.sample(t, true);
    if (a !== "none") actions.push(a);
  }
  assert.deepEqual(actions, []);
});

test("reset forgets progress, so pausing the loop cannot add up slow windows", () => {
  const governor = createQualityGovernor();
  let t = 1000;
  const feed = (frames, interval) => {
    const out = [];
    for (let i = 0; i < frames; i++) { t += interval; const a = governor.sample(t, true); if (a !== "none") out.push(a); }
    return out;
  };
  assert.deepEqual(feed(1 + 60 + 45, 50), []);
  governor.reset();
  assert.deepEqual(feed(1 + 60 + 45, 50), []); // would have fired on the second window without the reset
});

test("custom options are honoured", () => {
  const governor = createQualityGovernor({ warmupFrames: 5, windowFrames: 10, strikes: 1, slowMs: 20 });
  const fired = run(governor, 100, 25, true);
  assert.equal(fired[0].tick, 1 + 5 + 10);
});
