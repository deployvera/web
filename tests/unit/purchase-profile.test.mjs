import assert from "node:assert/strict";
import test from "node:test";
import { isForeignPaddleOrder, purchaseProfileComplete } from "../../app/clientarea/order/purchase-profile.ts";

const minimal = { name: "Jane", surname: "Doe", email_verified: true };
const full = { name: "Ayşe", surname: "Yılmaz", country: "Türkiye", city: "İstanbul", zip: "34000", has_phone: true, has_address: true, has_identity_record: true, email_verified: true };

test("foreign Paddle orders need only name, surname, country and verified email", () => {
  for (const country of ["US", "Singapore", "India"]) {
    assert.equal(purchaseProfileComplete({ ...minimal, country }, "USD"), true);
    assert.equal(purchaseProfileComplete({ ...minimal, country }), true);
  }
  assert.equal(purchaseProfileComplete({ ...minimal, country: "US", email_verified: false }), false);
  assert.equal(purchaseProfileComplete({ ...minimal, country: "US", surname: " " }), false);
});

test("Turkey and TRY orders keep the strict profile requirements", () => {
  assert.equal(purchaseProfileComplete(full, "TRY"), true);
  assert.equal(purchaseProfileComplete({ ...full, has_address: false }, "USD"), false);
  assert.equal(purchaseProfileComplete({ ...full, has_phone: false }), false);
  assert.equal(purchaseProfileComplete({ ...minimal, country: "US" }, "TRY"), false);
});

test("unknown country falls back to the strict rule", () => {
  assert.equal(isForeignPaddleOrder("", "USD"), false);
  assert.equal(isForeignPaddleOrder(null), false);
  assert.equal(purchaseProfileComplete(minimal, "USD"), false);
});

test("TRY orders do not require a national ID; it is optional for invoices only", () => {
  assert.equal(purchaseProfileComplete({ ...full, has_identity_record: false }, "TRY"), true);
  assert.equal(purchaseProfileComplete({ ...full, has_identity_record: false, has_address: false }, "TRY"), false);
});
