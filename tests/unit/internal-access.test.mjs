import test from "node:test";
import assert from "node:assert/strict";
import { isInternalBlockedPath } from "../../app/lib/internal-access.ts";

test("Internal blocks customer billing routes but keeps internal project creation", () => {
  assert.equal(isInternalBlockedPath("/clientarea/invoices"), true);
  assert.equal(isInternalBlockedPath("/clientarea/invoices/inv-1/pay"), true);
  assert.equal(isInternalBlockedPath("/clientarea/order"), false);
});

test("Internal blocks admin billing routes", () => {
  assert.equal(isInternalBlockedPath("/tiramisu/invoices"), true);
  assert.equal(isInternalBlockedPath("/tiramisu/invoices/inv-1"), true);
  assert.equal(isInternalBlockedPath("/tiramisu/plans"), true);
});

test("Internal keeps operational routes available and respects path boundaries", () => {
  assert.equal(isInternalBlockedPath("/clientarea"), false);
  assert.equal(isInternalBlockedPath("/clientarea/services"), false);
  assert.equal(isInternalBlockedPath("/clientarea/invoices-archive"), false);
  assert.equal(isInternalBlockedPath("/tiramisu"), false);
  assert.equal(isInternalBlockedPath("/tiramisu/deployments"), false);
});

test("Internal blocks every billing, plan, upgrade, checkout, domain-sales and marketing-analytics route", () => {
  for (const path of [
    "/clientarea/billing", "/clientarea/checkout", "/clientarea/upgrade", "/clientarea/plans", "/clientarea/payment",
    "/clientarea/domains/register", "/tiramisu/domains", "/tiramisu/audience", "/tiramisu/visitors", "/tiramisu/sales", "/tiramisu/billing",
  ]) assert.equal(isInternalBlockedPath(path), true, path);
  // Özel alan adı: dış ağa yalnız yönetici açar (API: 403 PUBLIC_EXPOSURE_ADMIN_ONLY).
  assert.equal(isInternalBlockedPath("/clientarea/domains"), true);
  assert.equal(isInternalBlockedPath("/clientarea/domains/connect"), true);
});
