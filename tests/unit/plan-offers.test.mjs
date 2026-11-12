import assert from "node:assert/strict";
import test from "node:test";
import { offerPrice, planOffers, softwareApplicationJsonLd } from "../../app/catalog/plan-offers.ts";

const plan = (over = {}) => ({
  id: "container-standard", category: "container", kind: "CONTAINER",
  name: { tr: "Standart", en: "Standard", zh: "标准" },
  monthly_price: "349.00", yearly_price: "299.00", currency: "TRY",
  cpu_limit: "3", memory_mb: 6144, disk_gb: 15, app_quota: 6, active: true, trial_days: null, ...over,
});
const free = plan({ id: "container-free", name: { tr: "Ücretsiz", en: "Free", zh: "免费" }, monthly_price: "0.00", yearly_price: "0.00" });
const url = "https://deployvera.com/docker";

test("price text is normalised without conversion", () => {
  assert.equal(offerPrice("349.00"), "349");
  assert.equal(offerPrice("0.00"), "0");
  assert.equal(offerPrice("3.50"), "3.5");
  assert.equal(offerPrice(12), "12");
});

test("one Offer per active plan, free plan priced 0, page URL instead of query URLs", () => {
  const offers = planOffers([free, plan(), plan({ id: "container-soon", active: false })], { lang: "tr", url });
  assert.deepEqual(offers.map((o) => [o.name, o.price, o.priceCurrency]), [["Ücretsiz", "0", "TRY"], ["Standart", "349", "TRY"]]);
  for (const offer of offers) {
    assert.equal(offer.url, url);
    assert.equal(offer.availability, "https://schema.org/InStock");
    assert.equal(offer.priceSpecification.billingDuration, "P1M");
    assert.doesNotMatch(JSON.stringify(offer), /category=|plan=/);
  }
});

test("names are localised with an English fallback and each currency keeps its own price", () => {
  const usd = plan({ currency: "USD", monthly_price: "7.00", name: { tr: "Standart", en: "Standard", zh: "标准" } });
  const [offer] = planOffers([usd], { lang: "de", url });
  assert.equal(offer.name, "Standard");
  assert.equal(offer.price, "7");
  assert.equal(offer.priceCurrency, "USD");
});

test("SoftwareApplication carries offers only when there are active plans and never invents ratings", () => {
  const withOffers = softwareApplicationJsonLd({ name: "DeployVera PaaS", url, description: "d", plans: [free, plan()], lang: "en", offerUrl: "https://deployvera.com/register" });
  assert.equal(withOffers["@type"], "SoftwareApplication");
  assert.equal(withOffers.offers.length, 2);
  assert.equal(withOffers.offers[0].url, "https://deployvera.com/register");
  assert.equal("aggregateRating" in withOffers, false);
  assert.equal("review" in withOffers, false);
  const bare = softwareApplicationJsonLd({ name: "n", url, description: "d", plans: [], lang: "tr" });
  assert.equal("offers" in bare, false);
});
