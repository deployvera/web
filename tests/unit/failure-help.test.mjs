import assert from "node:assert/strict";
import test from "node:test";
import { failureHelpPath } from "../../app/clientarea/support/ticket-prefill.ts";

const read = (path) => new URL(path, "https://deployvera.com").searchParams;

test("opens a prefilled technical ticket for the failed deployment", () => {
  const path = failureHelpPath({ deploymentId: "dep_123", prefix: "Build failed", cause: "No start command was found" });
  assert.ok(path.startsWith("/clientarea/support?"));
  const params = read(path);
  assert.equal(params.get("new"), "1");
  assert.equal(params.get("department"), "TECHNICAL");
  assert.equal(params.get("deployment"), "dep_123");
  assert.equal(params.get("subject"), "Build failed: No start command was found");
});

test("omits the deployment when it is unknown and still opens the form", () => {
  const params = read(failureHelpPath({ prefix: "Build failed", cause: "x" }));
  assert.equal(params.get("new"), "1");
  assert.equal(params.has("deployment"), false);
});

test("keeps the subject within the ticket subject limit", () => {
  const params = read(failureHelpPath({ deploymentId: "d", prefix: "Build failed", cause: "y".repeat(400) }));
  assert.equal(params.get("subject").length, 160);
});
