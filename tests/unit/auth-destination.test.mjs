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

test("selected plan and currency continue to the order page; unknown plans fall back to the panel", () => {
  assert.equal(
    authDestination(new URLSearchParams("category=container&plan=container-basic&period=yearly&currency=EUR")),
    "/clientarea/order?category=container&plan=container-basic&period=yearly&currency=EUR",
  );
  assert.equal(authDestination(new URLSearchParams("category=container&plan=container-starter")), "/clientarea");
  assert.equal(authDestination(new URLSearchParams("category=container&plan=nope&currency=USD")), "/clientarea");
});

test("no upgrade link uses the retired container-starter plan id", async () => {
  const { readdirSync, readFileSync } = await import("node:fs");
  const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(`${dir}/${e.name}`) : [`${dir}/${e.name}`]);
  const hits = walk("app").filter((f) => /\.(tsx?|mjs)$/.test(f) && readFileSync(f, "utf8").includes("container-starter"));
  assert.deepEqual(hits, []);
});
