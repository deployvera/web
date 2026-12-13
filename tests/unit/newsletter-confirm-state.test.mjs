import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";

const source = readFileSync(new URL("../../app/marketing/newsletter-confirm-state.ts", import.meta.url), "utf8")
  .replace('import { HostingApiError } from "../api/client";', 'export class HostingApiError extends Error { constructor(code) { super(); this.code = code; } }');
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
const { initialConfirmState, confirmErrorState, HostingApiError } = await import(`data:text/javascript;base64,${Buffer.from(compiled).toString("base64")}`);

test("missing email or token starts in the invalid state", () => {
  assert.equal(initialConfirmState("", "t"), "invalid");
  assert.equal(initialConfirmState("a@b.co", ""), "invalid");
  assert.equal(initialConfirmState("a@b.co", "t"), "idle");
});

test("invalid confirm code maps to invalid, anything else to failed", () => {
  assert.equal(confirmErrorState(new HostingApiError("NEWSLETTER_CONFIRM_INVALID")), "invalid");
  assert.equal(confirmErrorState(new HostingApiError("NEWSLETTER_FAILED")), "failed");
  assert.equal(confirmErrorState(new Error("x")), "failed");
});
