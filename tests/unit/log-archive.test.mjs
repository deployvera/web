import assert from "node:assert/strict";
import test from "node:test";
import { archiveText, isRemoteDay, utcClock } from "../../app/clientarea/deployments/log-archive.ts";
import { isWindowIntent } from "../../app/api/reauth-window.ts";
import { stripLogControls } from "../../app/clientarea/deployments/log-text.ts";

const containers = [{ name: "app-1", commit: "abcdef0123", first: null, last: null }, { name: "app-2", commit: null, first: null, last: null }];
const line = (container, text) => ({ container, time: "2026-12-22T09:08:07.123456789Z", stream: "stdout", text });

test("lines get a UTC time and a divider per version", () => {
  const lines = [line("app-1", "a\n"), line("app-1", "b"), line("app-2", "c")];
  assert.equal(stripLogControls(archiveText(lines, containers)), "──── abcdef0 ────\n09:08:07  a\n09:08:07  b\n──── app-2 ────\n09:08:07  c");
  assert.equal(stripLogControls(archiveText(lines, containers, "app-2")), "──── app-2 ────\n09:08:07  c");
  assert.equal(archiveText(lines, containers, "missing"), "");
  assert.equal(utcClock("broken"), "--:--:--");
});

test("days older than 14 days are remote", () => {
  const now = Date.parse("2026-12-30T12:00:00Z");
  assert.equal(isRemoteDay("2026-12-16", now), false);
  assert.equal(isRemoteDay("2026-12-15", now), true);
});

test("the reauth window covers the archive reads", () => {
  for (const path of ["/deployments/x/log-archive", "/deployments/x/log-archive/2026-12-22"]) assert.ok(isWindowIntent({ method: "GET", path }));
  assert.equal(isWindowIntent({ method: "DELETE", path: "/deployments/x/log-archive" }), false);
});
