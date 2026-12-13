import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";

const source = readFileSync(new URL("../../app/clientarea/dashboard/announce-state.ts", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
const m = await import(`data:text/javascript;base64,${Buffer.from(compiled).toString("base64")}`);

const memory = () => { const data = new Map(); return { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v) }; };

test("dismissal is remembered under the versioned key", () => {
  const storage = memory();
  assert.equal(m.ANNOUNCE_KEY, "deployvera:announce:error-tracking:v1");
  assert.equal(m.isDismissed(storage), false);
  m.dismiss(storage);
  assert.equal(m.isDismissed(storage), true);
  assert.equal(storage.getItem(m.ANNOUNCE_KEY), "1");
});

test("blocked or missing storage never throws and never reports dismissed", () => {
  const broken = { getItem() { throw new Error("denied"); }, setItem() { throw new Error("denied"); } };
  assert.equal(m.isDismissed(broken), false);
  assert.doesNotThrow(() => m.dismiss(broken));
  assert.equal(m.isDismissed(null), false);
});

test("only active container services are probed, capped", () => {
  const svc = (id, status = "ACTIVE", plan_kind = "CONTAINER") => ({ id, status, plan_kind });
  const picked = m.probeTargets([svc("a", "SUSPENDED"), svc("b", "ACTIVE", "MANUAL"), ...Array.from({ length: 8 }, (_, i) => svc(`c${i}`))]);
  assert.deepEqual(picked.map((s) => s.id), ["c0", "c1", "c2", "c3", "c4"]);
});
