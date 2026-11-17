import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";

const source = readFileSync(new URL("../../app/clientarea/settings/veyra-tokens/model.ts", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
const model = await import(`data:text/javascript;base64,${Buffer.from(compiled).toString("base64")}`);

const NOW = Date.parse("2026-11-11T12:00:00Z");
const token = (over = {}) => ({ id: "t", revokedAt: null, expiresAt: "2026-12-01T00:00:00Z", ...over });

test("token state: revoked wins over expired, expiry is exclusive of the boundary", () => {
  assert.equal(model.tokenState(token(), NOW), "active");
  assert.equal(model.tokenState(token({ expiresAt: "2026-11-01T00:00:00Z" }), NOW), "expired");
  assert.equal(model.tokenState(token({ expiresAt: "2026-11-11T12:00:00Z" }), NOW), "expired");
  assert.equal(model.tokenState(token({ revokedAt: "2026-11-10T00:00:00Z", expiresAt: "2026-11-01T00:00:00Z" }), NOW), "revoked");
  assert.equal(model.tokenState(token({ expiresAt: "not-a-date" }), NOW), "expired");
});

test("only active tokens count against the five-token limit", () => {
  const list = [token(), token(), token({ revokedAt: "2026-11-10T00:00:00Z" }), token({ expiresAt: "2026-11-01T00:00:00Z" })];
  assert.equal(model.countActiveTokens(list, NOW), 2);
  assert.equal(model.limitReached(Array(5).fill(token()), NOW), true);
  assert.equal(model.limitReached(Array(4).fill(token()), NOW), false);
});

const ID = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const form = (over = {}) => ({ name: "Veyra", deploymentIds: [ID(1)], expiresInDays: 30, allowLogs: false, ...over });

test("form validation mirrors the API contract", () => {
  assert.deepEqual(model.validateCreateForm(form()), []);
  assert.deepEqual(model.validateCreateForm(form({ name: "   " })), ["name"]);
  assert.deepEqual(model.validateCreateForm(form({ name: "x".repeat(81) })), ["name"]);
  assert.deepEqual(model.validateCreateForm(form({ name: "bad\u0007name" })), ["name"]);
  assert.deepEqual(model.validateCreateForm(form({ name: "x".repeat(80) })), []);
  assert.deepEqual(model.validateCreateForm(form({ deploymentIds: [] })), ["projects"]);
  assert.deepEqual(model.validateCreateForm(form({ deploymentIds: Array.from({ length: 21 }, (_, i) => ID(i)) })), ["tooManyProjects"]);
  assert.deepEqual(model.validateCreateForm(form({ expiresInDays: 45 })), ["expiry"]);
  assert.deepEqual(model.validateCreateForm(form({ name: "", deploymentIds: [] })), ["name", "projects"]);
});

test("request body is trimmed and carries only the contract fields", () => {
  const body = model.toCreateRequest(form({ name: "  Veyra  ", allowLogs: true, expiresInDays: 90 }));
  assert.deepEqual(body, { name: "Veyra", deploymentIds: [ID(1)], expiresInDays: 90, allowLogs: true });
});

test("toggling a project never mutates the previous selection", () => {
  const before = Object.freeze([ID(1)]);
  const added = model.toggleId(before, ID(2));
  assert.deepEqual(added, [ID(1), ID(2)]);
  assert.deepEqual(model.toggleId(added, ID(1)), [ID(2)]);
  assert.deepEqual(before, [ID(1)]);
});

test("project labels resolve names and count projects the account no longer has", () => {
  const projects = [{ id: ID(1), name: "Shop" }, { id: ID(2), name: "Blog" }];
  assert.deepEqual(model.projectLabels([ID(2), ID(9), ID(1)], projects), { names: ["Blog", "Shop"], missing: 1 });
  assert.deepEqual(model.projectLabels([], projects), { names: [], missing: 0 });
});

test("API errors map to friendly kinds; unknown codes fall through to the generic renderer", () => {
  const kind = model.assistantTokenErrorKind;
  assert.equal(kind("ASSISTANT_TOKEN_LIMIT", 409), "limit");
  assert.equal(kind("ASSISTANT_TOKEN_ADMIN_FORBIDDEN", 403), "admin");
  assert.equal(kind("ASSISTANT_TOKEN_ACCOUNT_INACTIVE", 403), "inactive");
  assert.equal(kind("ASSISTANT_TOKEN_DEPLOYMENT_INVALID", 400), "project");
  assert.equal(kind("ASSISTANT_TOKEN_DEPLOYMENTS_INVALID", 400), "project");
  assert.equal(kind("ASSISTANT_TOKEN_NAME_INVALID", 400), "name");
  assert.equal(kind("ASSISTANT_TOKEN_EXPIRY_INVALID", 400), "expiry");
  assert.equal(kind("ASSISTANT_TOKEN_NOT_FOUND", 404), "notFound");
  assert.equal(kind("ACCOUNT_REAUTH_REQUIRED", 401), "reauth");
  assert.equal(kind("REAUTH_REQUIRED", 401), "reauth");
  assert.equal(kind("RATE_LIMITED", 429), "rateLimited");
  assert.equal(kind(undefined, 429), "rateLimited");
  assert.equal(kind("SOMETHING_ELSE", 500), null);
  assert.equal(kind(undefined, 500), null);
});

test("the one-time secret never reaches storage, URLs or the console", () => {
  const dir = new URL("../../app/clientarea/settings/veyra-tokens/", import.meta.url);
  for (const file of ["create-token-dialog.tsx", "reveal-token-dialog.tsx", "token-list.tsx", "model.ts"]) {
    const text = readFileSync(new URL(file, dir), "utf8");
    assert.doesNotMatch(text, /localStorage|sessionStorage|console\.|navigate\(|searchParams|document\.cookie/, file);
  }
});
