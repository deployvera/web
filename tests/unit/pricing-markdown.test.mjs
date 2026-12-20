import assert from "node:assert/strict";
import test from "node:test";
import { pricingMarkdown } from "../../app/catalog/pricing-markdown.ts";

const plan = (id, monthly, yearly, currency) => ({ id, kind: "CONTAINER", active: true, name: { en: id }, monthly_price: monthly, yearly_price: yearly, yearly_total: null, currency, cpu_limit: "1", memory_mb: 1024, disk_gb: 10, app_quota: 3, trial_days: null });
const catalog = (c, m) => [plan("free", "0", "0", c), plan("studio", m, m, c)];

test("amounts come from the catalog and the file is dated", () => {
  const text = pricingMarkdown({ USD: catalog("USD", "9.00"), EUR: catalog("EUR", "8.00"), TRY: catalog("TRY", "300.00") }, "2026-12-20");
  assert.match(text, /Generated: 2026-12-20/);
  assert.match(text, /USD: 9\.00 USD \/ month, 108\.00 USD \/ year/);
  assert.match(text, /free/);
  assert.match(text, /auto-renew until cancelled/);
});

test("returns null instead of partial data when a currency has no catalog", () => {
  assert.equal(pricingMarkdown({ USD: catalog("USD", "9.00"), EUR: null, TRY: catalog("TRY", "1") }, "2026-12-20"), null);
});

test("yearly amount uses yearly_total, not yearly_price * 12", () => {
  const withTotal = (c) => [{ ...plan("studio", "29.00", "24.17", c), yearly_total: "290.00" }];
  const text = pricingMarkdown({ USD: withTotal("USD"), EUR: withTotal("EUR"), TRY: withTotal("TRY") }, "2026-12-20");
  assert.match(text, /290\.00 USD \/ year/);
  assert.doesNotMatch(text, /290\.04/);
});

test("catalog parser keeps yearly_total from the API", async () => {
  const { parsePlan } = await import("../../app/catalog/plan-catalog.ts");
  const parsed = parsePlan({ ...plan("studio", "29.00", "24.17", "USD"), name: { tr: "a", en: "a", zh: "a" }, category: "container", yearly_total: "290.00" });
  assert.equal(parsed.yearly_total, "290.00");
});
