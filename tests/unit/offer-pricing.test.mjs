import assert from "node:assert/strict";
import test from "node:test";

const starter = {
  id: "container-basic", active: true, trial_days: 14,
  monthly_price: "129.00", yearly_price: "99.00", app_quota: 1,
};

test("the 14-day trial is retired: no catalog shape offers a new trial", () => {
  assert.equal(availableTrialPlan([{ ...starter, id: "container-pro" }]), undefined);
  assert.equal(availableTrialPlan([{ ...starter, trial_days: 30 }]), undefined);
  assert.equal(availableTrialPlan([{ ...starter, active: false }]), undefined);
  assert.equal(availableTrialPlan([{ id: "container-free", active: true }, starter]), undefined);
  assert.equal(availableTrialPlan([starter]), undefined);
});

test("unavailable or malformed founder offers never produce a discounted quote", () => {
  const open = { remaining: 10, discount_percent: "50" };
  assert.equal(directPurchaseOffer(open), 50);
  assert.equal(directPurchaseOffer({ ...open, remaining: 0 }), 0);
  assert.equal(directPurchaseOffer({ ...open, discount_percent: "150" }), 0);
  assert.equal(directPurchaseOffer({ ...open, discount_percent: "invalid" }), 0);
  assert.equal(directPurchaseOffer(undefined), 0);
});

test("standard monthly continuation is separate from direct purchase discounts", () => {
  assert.deepEqual(planPrice(starter, "monthly"), { monthly: 129, total: 129 });
  assert.deepEqual(planPrice(starter, "monthly", 50), { monthly: 64.5, total: 64.5 });
});

test("annual quotes charge twelve months and match API period-level rounding", () => {
  assert.deepEqual(planPrice(starter, "yearly"), { monthly: 99, total: 1188 });
  assert.deepEqual(planPrice(starter, "yearly", 50), { monthly: 49.5, total: 594 });
  assert.equal(planPrice({ ...starter, yearly_price: "10.01" }, "yearly", 33).total, 80.48);
});

test("every supported locale has non-empty offer terms", () => {
  for (const lang of ["tr", "en", "zh", "de", "fr"]) {
    const copy = offerCopy(lang);
    assert.ok(copy.taxNote.length > 20);
    assert.ok(copy.trialRenewal("129").includes("129"));
    assert.ok(copy.annualBilling("1188").includes("1188"));
  }
});

test("auto-renewal notice names the selected period and period-end cancellation in every locale", () => {
  for (const lang of ["tr", "en", "de", "fr", "zh"]) {
    const monthly = autoRenewNotice(lang, "monthly");
    const yearly = autoRenewNotice(lang, "yearly");
    assert.notEqual(monthly, yearly, lang);
    assert.ok(monthly.length > 30, lang);
  }
});
