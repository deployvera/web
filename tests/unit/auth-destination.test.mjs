import assert from "node:assert/strict";
import test from "node:test";

test("auth destinations preserve offers and reject destinations outside the panel", () => {
  for (const path of ["https://example.com", "//example.com", "/clientarea-evil", "/clientarea/../../login", "/clientarea/%2e%2e/login", "/clientarea\\..\\login"]) {
    assert.equal(safeClientPath(path), "/clientarea");
  }
  assert.equal(safeClientPath("/clientarea/services?status=active#list"), "/clientarea/services?status=active#list");
  assert.equal(authDestination(new URLSearchParams("pilot=design-partner")), "/clientarea/support?new=1&pilot=design-partner");
  const offer = new URLSearchParams("category=container&plan=container-standard&period=yearly");
  assert.equal(authDestination(offer), "/clientarea/order?category=container&plan=container-standard&period=yearly");
  assert.equal(authDestination(offer, ""), "/clientarea");
  assert.equal(authDestination(new URLSearchParams("next=%2Fclientarea%2Fservices")), "/clientarea/services");
});
