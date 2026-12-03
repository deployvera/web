import assert from "node:assert/strict";
import test from "node:test";
import { returnToPath } from "../../app/auth/next-path.ts";

const params = (query) => new URLSearchParams(query);

test("accepts the order page the trial button sends customers back to", () => {
  assert.equal(returnToPath(params("returnTo=%2Fclientarea%2Forder")), "/clientarea/order");
  assert.equal(returnToPath(params("returnTo=%2Fclientarea%2Forder%3Fcategory%3Dcontainer")), "/clientarea/order?category=container");
});

test("accepts the panel home", () => {
  assert.equal(returnToPath(params("returnTo=%2Fclientarea")), "/clientarea");
});

test("is null when absent", () => {
  assert.equal(returnToPath(params("")), null);
});

test("rejects off-site, protocol-relative, admin and traversal targets", () => {
  for (const value of ["https://evil.example/x", "//evil.example", "/tiramisu", "/clientarea/../tiramisu", "javascript:alert(1)", "\\\\evil"]) {
    const result = returnToPath(new URLSearchParams({ returnTo: value }));
    assert.ok(result === null || result.startsWith("/clientarea"), `${value} -> ${result}`);
    assert.ok(result === null || !result.includes("tiramisu"), `${value} -> ${result}`);
  }
  assert.equal(returnToPath(params("returnTo=https%3A%2F%2Fevil.example%2Fx")), null);
  assert.equal(returnToPath(params("returnTo=%2F%2Fevil.example")), null);
});
