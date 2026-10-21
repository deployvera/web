import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";
const source = readFileSync(new URL("../../app/api/deployment-updates.ts", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
const { onDeploymentUpdates, publishDeploymentUpdates } = await import(`data:text/javascript;base64,${Buffer.from(compiled).toString("base64")}`);
test("deployment list and detail updates share snapshots, without extra requests", () => {
  const received = [];
  const unsubscribe = onDeploymentUpdates((items) => received.push(items));
  publishDeploymentUpdates({ deployment: { id: "a", status: "BUILDING" } });
  publishDeploymentUpdates({ deployments: [{ id: "a", status: "RUNNING" }] });
  publishDeploymentUpdates({ status: "ok" });
  unsubscribe();
  publishDeploymentUpdates({ deployment: { id: "a", status: "FAILED" } });
  assert.deepEqual(received.map((items) => items[0].status), ["BUILDING", "RUNNING"]);
});
