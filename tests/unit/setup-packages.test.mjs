import assert from "node:assert/strict";
import test from "node:test";
import { BUSINESS_WAITLIST_PATH, SETUP_PACKAGES, setupPackagePrice, setupRequestPath } from "../../app/data/setup-packages.ts";
import { currencyForLanguage } from "../../app/data/currency.ts";

test("setup package ids are stable", () => {
  assert.deepEqual(SETUP_PACKAGES.map((p) => p.id), ["golive", "quick", "migration", "agency"]);
});

test("every package has a positive integer price in all three currencies", () => {
  for (const pkg of SETUP_PACKAGES) {
    for (const currency of ["TRY", "USD", "EUR"]) {
      const price = setupPackagePrice(pkg, currency);
      assert.ok(Number.isInteger(price) && price > 0, `${pkg.id} ${currency}`);
    }
    assert.ok(Number.isInteger(pkg.businessDays) && pkg.businessDays > 0);
  }
});

test("prices match the published list", () => {
  const byId = Object.fromEntries(SETUP_PACKAGES.map((p) => [p.id, p.prices]));
  assert.deepEqual(byId.golive, { USD: 149, EUR: 149, TRY: 5490 });
  assert.deepEqual(byId.quick, { USD: 49, EUR: 49, TRY: 1799 });
  assert.deepEqual(byId.migration, { USD: 149, EUR: 149, TRY: 5490 });
  assert.deepEqual(byId.agency, { USD: 390, EUR: 390, TRY: 14490 });
});

test("currency follows the language like the plan cards do", () => {
  assert.equal(setupPackagePrice(SETUP_PACKAGES[1], currencyForLanguage("tr")), 1799);
  assert.equal(setupPackagePrice(SETUP_PACKAGES[1], currencyForLanguage("en")), 49);
  assert.equal(currencyForLanguage("de"), "EUR");
  assert.equal(currencyForLanguage("fr"), "EUR");
  assert.equal(currencyForLanguage("zh"), "USD");
});

test("request links carry topic and package only", () => {
  assert.equal(setupRequestPath("migration"), "/contact?topic=setup&package=migration");
  assert.equal(BUSINESS_WAITLIST_PATH, "/contact?topic=business");
  assert.doesNotMatch(setupRequestPath("quick") + BUSINESS_WAITLIST_PATH, /category=/);
});
