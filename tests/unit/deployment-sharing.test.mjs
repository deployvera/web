import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { OWNER_ACCESS, ROLE_HINT, ROLE_LABEL, SHARE_ROLES, isValidShareEmail, shareErrorText } from "../../app/clientarea/deployments/share-roles.ts";

const LANGS = ["tr", "en", "de", "fr", "zh"];

test("share roles have labels and hints in every locale", () => {
  assert.deepEqual(SHARE_ROLES, ["VIEWER", "DEVELOPER", "MANAGER"]);
  for (const role of [...SHARE_ROLES, "OWNER"]) for (const lang of LANGS) assert.ok(ROLE_LABEL[role][lang], `${role}/${lang}`);
  for (const role of SHARE_ROLES) for (const lang of LANGS) assert.ok(ROLE_HINT[role][lang], `${role}/${lang}`);
});

test("share errors map known codes and fall back to a generic message", () => {
  for (const code of ["SHARE_USER_NOT_FOUND", "SHARE_SELF", "SHARE_LIMIT", "SHARE_INVALID_EMAIL", "SHARE_ROLE_FORBIDDEN"]) {
    for (const lang of LANGS) assert.ok(shareErrorText(code)[lang]);
    assert.notEqual(shareErrorText(code).tr, shareErrorText(undefined).tr);
  }
  assert.equal(shareErrorText("UNKNOWN").tr, shareErrorText(undefined).tr);
});

test("email validation", () => {
  assert.ok(isValidShareEmail(" ali@example.com "));
  for (const bad of ["", "ali", "ali@", "a b@c.d", `${"a".repeat(250)}@c.de`]) assert.ok(!isValidShareEmail(bad), bad);
});

test("owner access is the fallback until the role is known", () => {
  assert.deepEqual(OWNER_ACCESS, { role: "OWNER", view: true, deploy: true, manage: true, share: true, delete: true });
});

test("deployment page hides actions the role cannot use", () => {
  const read = (f) => readFileSync(new URL(`../../app/clientarea/deployments/${f}`, import.meta.url), "utf8");
  const page = read("deployment-detail.tsx");
  assert.match(page, /api\.deploymentAccess\(id\)/);
  assert.match(read("detail-summary.tsx"), /const actionable = access\.deploy;/, "redeploy/start/stop/restart need deploy");
  assert.match(read("detail-settings-tab.tsx"), /\{access\.delete && !item\.adopted && \(\s*<Panel/, "delete is owner-only");
  assert.match(read("detail-project-form.tsx"), /\{access\.delete && \(\s*<div className="grid gap-3 rounded-xl/, "service move is owner-only");
  assert.match(read("detail-activity-tab.tsx"), /\{access\.manage && \(\s*<section id="container-workspace"/, "terminal needs manage");
  assert.match(page, /\.\.\.\(access\.manage\s*\? \[\s*\{\s*id: "environment"/, "env tab needs manage");
  assert.match(page, /\.\.\.\(access\.manage\s*\? \[\s*\{\s*id: "settings"/, "settings and build tab needs manage");
  assert.match(read("detail-access-tab.tsx"), /<ShareCard deploymentId=\{item\.id\} access=\{access\} \/>/);
  const list = readFileSync(new URL("../../app/clientarea/deployments/deployments.tsx", import.meta.url), "utf8");
  assert.match(list, /<SharedWithMe \/>/);
});
