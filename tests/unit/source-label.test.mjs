import assert from "node:assert/strict";
import test from "node:test";
import { selfReportedSource } from "../../app/marketing/ai-referrers.ts";

test("self-reported 'other' with an assistant name shows the assistant", () => {
  assert.deepEqual(selfReportedSource("other", "self_reported", "Claude"), { kind: "assistant", label: "Claude" });
  assert.deepEqual(selfReportedSource("OTHER", "Self_Reported", "meta ai"), { kind: "assistant", label: "Meta AI" });
});

test("other free text is shown as typed, shortened", () => {
  assert.deepEqual(selfReportedSource("other", "self_reported", "bir podcast"), { kind: "note", label: "Diğer: bir podcast" });
  assert.equal(selfReportedSource("other", "self_reported", "x".repeat(80))?.label.length, "Diğer: ".length + 40);
});

test("anything that is not a self-reported 'other' with a note is left to the normal badge", () => {
  assert.equal(selfReportedSource("other", "self_reported", ""), null);
  assert.equal(selfReportedSource("other", "self_reported", null), null);
  assert.equal(selfReportedSource("google", "self_reported", "Claude"), null);
  assert.equal(selfReportedSource("other", "organic", "Claude"), null);
});
