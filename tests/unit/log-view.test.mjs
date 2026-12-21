import test from "node:test";
import assert from "node:assert/strict";

test("logDownloadName formats local date and time", () => {
  assert.equal(logDownloadName(new Date(2026, 11, 5, 9, 7)), "deployvera-log-20261205-0907.log");
});
