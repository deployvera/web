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

test("full snapshots identify their scope and include new rows and empty lists", () => {
  const received = [];
  const unsubscribe = onDeploymentUpdates((items, path) => received.push({ items, path }));
  publishDeploymentUpdates({ deployments: [{ id: "new", status: "QUEUED" }] }, "/deployments");
  publishDeploymentUpdates({ deployments: [] }, "/deployments");
  publishDeploymentUpdates({ deployments: [{ id: "other", status: "LIVE" }] }, "/admin/deployments");
  unsubscribe();
  assert.equal(received[0].items[0].id, "new");
  assert.deepEqual(received[1], { items: [], path: "/deployments" });
  assert.equal(received[2].path, "/admin/deployments");
});
