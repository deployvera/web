import assert from "node:assert/strict";
import test from "node:test";
import { appQuotaKey } from "../../app/data/plan-quota.ts";
import { readFileSync } from "node:fs";

test("a limit of one deployment uses the singular sentence", () => {
  assert.equal(appQuotaKey(1), "plans.appQuotaOne");
});

test("other limits use the plural sentence", () => {
  for (const count of [0, 2, 3, 10]) assert.equal(appQuotaKey(count), "plans.appQuota");
});

test("every language dictionary has a singular sentence for one deployment", () => {
  const source = readFileSync(new URL("../../app/i18n/translations.ts", import.meta.url), "utf8")
    + readFileSync(new URL("../../app/i18n/base-tr.ts", import.meta.url), "utf8");
  const plural = source.match(/"plans\.appQuota":/g) ?? [];
  const singular = source.match(/"plans\.appQuotaOne": "[^"{]*1[^"{]*"/g) ?? [];
  assert.equal(plural.length, 5);
  assert.equal(singular.length, plural.length);
  assert.ok(source.includes('"plans.appQuotaOne": "Up to 1 app"'));
});
