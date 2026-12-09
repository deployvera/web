import assert from "node:assert/strict";
import test from "node:test";
import { sanitizeDiscountParam, upgradeOfferActive, upgradeOrderPath, upgradeOfferEnds } from "../../app/lib/upgrade-offer-core.ts";
import { authDestination } from "../../app/auth/next-path.ts";

const on = { active: true, percent: 50, scope: "all_renewals", endsAt: null };

test("upgrade offer is active without a public code and never embeds one", () => {
  const base = "/clientarea/order?category=container&plan=container-basic";
  assert.equal(upgradeOfferActive(on), true, "banner does not depend on a code");
  assert.equal(upgradeOrderPath(on), base);
  assert.equal(upgradeOrderPath({ ...on, code: "LEAKED1" }), base, "a stray code from the API is ignored");
  assert.equal(upgradeOrderPath({ ...on, active: false }), base);
  assert.equal(upgradeOrderPath(null), base);
  assert.equal(upgradeOfferActive({ ...on, active: false }), false);
  assert.equal(upgradeOfferActive({ ...on, endsAt: "2020-01-01T00:00:00Z" }), false, "expired offer is hidden");
  assert.equal(upgradeOfferEnds(on, "tr-TR"), null, "no invented end date");
  assert.match(upgradeOfferEnds({ ...on, endsAt: "2099-12-06T20:59:59Z" }, "en-US"), /2099/);
});

test("discount param is sanitized and survives the register redirect", () => {
  assert.equal(sanitizeDiscountParam("x;y"), null);
  assert.equal(sanitizeDiscountParam("TM40HZD7AM"), "TM40HZD7AM");
  assert.equal(
    authDestination(new URLSearchParams("category=container&plan=container-basic&discount=TM40HZD7AM")),
    "/clientarea/order?category=container&plan=container-basic&period=monthly&discount=TM40HZD7AM",
  );
  assert.ok(!authDestination(new URLSearchParams("category=container&plan=container-basic&discount=a%26b")).includes("discount"));
});
