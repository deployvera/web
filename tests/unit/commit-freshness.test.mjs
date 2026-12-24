import test from "node:test";
import assert from "node:assert/strict";
import { compareCommits } from "../../app/clientarea/deployments/commit-freshness.ts";
test("compares provider SHA with the deployed full or abbreviated SHA", () => {
  assert.equal(compareCommits("abcdef1234567890", "ABCDEF1"), "current");
  assert.equal(compareCommits("abcdef1234567890", "1234567"), "different");
});
test("never claims an unknown, missing or unresolved commit is current", () => {
  for (const [a, b] of [
    [null, "abcdef1"],
    ["abcdef1", null],
    ["HEAD", "HEAD"],
    ["abc", "abc"],
    ["", ""],
  ])
    assert.equal(compareCommits(a, b), "unknown");
});
