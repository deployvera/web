import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";

const source = readFileSync(new URL("../../app/api/errors.ts", import.meta.url), "utf8")
  .replace('import { HostingApiError } from "./client";', 'export class HostingApiError extends Error { constructor(code, httpStatus) { super(); this.code = code; this.httpStatus = httpStatus; } }');
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
const { apiMessage, HostingApiError } = await import(`data:text/javascript;base64,${Buffer.from(compiled).toString("base64")}`);

test("a preflight-blocked build maps to its own message, not the generic error", () => {
  assert.deepEqual(apiMessage(new HostingApiError("BUILD_PREFLIGHT_BLOCKED", 422)), { key: "err.buildPreflightBlocked", code: "BUILD_PREFLIGHT_BLOCKED" });
});

test("the blocked message exists in all five panel languages", () => {
  const translations = readFileSync(new URL("../../app/i18n/translations-manage.ts", import.meta.url), "utf8");
  assert.equal(translations.match(/"err\.buildPreflightBlocked":/g)?.length, 5);
});

test("the notice reads the preflight endpoint, shows API TR/EN text and is mounted for applications only", () => {
  const notice = readFileSync(new URL("../../app/clientarea/deployments/preflight-notice.tsx", import.meta.url), "utf8");
  assert.match(notice, /api\.deploymentPreflight\(deploymentId\)/);
  assert.match(notice, /pick\(\{ tr: finding\.message\.tr, en: finding\.message\.en, zh: finding\.message\.en \}\)/);
  assert.doesNotMatch(notice, /dangerouslySetInnerHTML/);
  const client = readFileSync(new URL("../../app/api/client.ts", import.meta.url), "utf8");
  assert.match(client, /deploymentPreflight: \(id:string\) => request<\{preflight:BuildPreflight\|null\}>\(`\/deployments\/\$\{id\}\/preflight`, \{auth:true,unlock:true\}\)/);
  const detail = readFileSync(new URL("../../app/clientarea/deployments/detail-summary.tsx", import.meta.url), "utf8");
  assert.match(detail, /item\.coolify_resource_kind !== "SERVICE" && <PreflightNotice deploymentId=\{item\.id\} \/>/);
});
