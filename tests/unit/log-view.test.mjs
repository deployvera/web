import test from "node:test";
import assert from "node:assert/strict";
import { logDownloadName } from "../../app/clientarea/deployments/log-view.ts";

test("logDownloadName formats local date and time", () => {
  assert.equal(logDownloadName(new Date(2026, 11, 5, 9, 7)), "deployvera-log-20261205-0907.log");
});
