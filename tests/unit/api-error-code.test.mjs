import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";

const source = readFileSync(new URL("../../app/api/errors.ts", import.meta.url), "utf8")
  .replace('import { HostingApiError } from "./client";', 'export class HostingApiError extends Error { constructor(code, httpStatus) { super(); this.code = code; this.httpStatus = httpStatus; } }');
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
const { apiMessage, HostingApiError } = await import(`data:text/javascript;base64,${Buffer.from(compiled).toString("base64")}`);

test("support codes preserve API identity without exposing raw messages", () => {
  assert.deepEqual(apiMessage(new HostingApiError("NETWORK")), { key: "err.network", code: "NETWORK" });
  assert.equal(apiMessage(new HostingApiError("PROVIDER_NEW_FAILURE")).code, "PROVIDER_NEW_FAILURE");
  assert.deepEqual(apiMessage(new HostingApiError("RESOURCE_POOL_MAINTENANCE")), { key: "err.resourcePoolMaintenance", code: "RESOURCE_POOL_MAINTENANCE" });
  assert.deepEqual(apiMessage(new HostingApiError("GITEA_WEBHOOK_FORBIDDEN")), { key: "err.giteaWebhookForbidden", code: "GITEA_WEBHOOK_FORBIDDEN" });
  assert.equal(apiMessage(new HostingApiError("secret https://user:password@example.com")).code, "UNEXPECTED_ERROR");
  assert.deepEqual(apiMessage(new Error("private details")), { key: "err.unknown", code: "UNEXPECTED_ERROR" });
});

test("gateway 503 without an API code explains that no backend is running", () => {
  assert.deepEqual(apiMessage(new HostingApiError(undefined, 503)), { key: "err.serviceUnavailable", code: "SERVICE_UNAVAILABLE" });
  assert.deepEqual(apiMessage(new HostingApiError(undefined, 502)), { key: "err.serviceUnavailable", code: "SERVICE_UNAVAILABLE" });
  assert.deepEqual(apiMessage(new HostingApiError(undefined, 504)), { key: "err.serviceUnavailable", code: "SERVICE_UNAVAILABLE" });
  assert.equal(apiMessage(new HostingApiError(undefined, 500)).key, "err.unknown");
  assert.equal(apiMessage(new HostingApiError("NETWORK", 503)).key, "err.network");
});

test("account reauthentication uses the shared support-code renderer", () => {
  const dialog = readFileSync(new URL("../../app/clientarea/databases/database-reauth.tsx", import.meta.url), "utf8");
  assert.match(dialog, /<ApiErrorText error=\{error\}/);
  assert.doesNotMatch(dialog, /t\(error\.key, error\.vars\)/);
});

test("unreachable email domain maps to its own message", () => {
  assert.deepEqual(apiMessage(new HostingApiError("EMAIL_DOMAIN_UNREACHABLE")), { key: "err.emailDomainUnreachable", code: "EMAIL_DOMAIN_UNREACHABLE" });
});
