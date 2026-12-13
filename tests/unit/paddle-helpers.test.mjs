import assert from "node:assert/strict";
import test from "node:test";
import { extractCountryCodeFromHeaders, requirePaddleEnvironment } from "../../app/lib/paddle.ts";
import { mergePaddleTierConfig, PADDLE_TIERS } from "../../app/data/paddle-tiers.ts";

test("extractCountryCodeFromHeaders detects valid ISO codes and omits OTHERS/absent", () => {
  assert.equal(extractCountryCodeFromHeaders(new Headers({ "x-vercel-ip-country": "gb" })), "GB");
  assert.equal(extractCountryCodeFromHeaders(new Headers({ "cf-ipcountry": "IE" })), "IE");
  assert.equal(extractCountryCodeFromHeaders(new Headers({ "x-vercel-ip-country": "OTHERS" })), null);
  assert.equal(extractCountryCodeFromHeaders(new Headers({ "cf-ipcountry": "XX" })), null);
  assert.equal(extractCountryCodeFromHeaders(new Headers()), null);
});

test("requirePaddleEnvironment never silently defaults", () => {
  assert.throws(() => requirePaddleEnvironment(undefined));
  assert.throws(() => requirePaddleEnvironment(""));
  assert.throws(() => requirePaddleEnvironment("staging"));
  assert.equal(requirePaddleEnvironment("live"), "live");
  assert.equal(requirePaddleEnvironment("sandbox"), "sandbox");
});

test("mergePaddleTierConfig applies remote Paddle price IDs cleanly", () => {
  const merged = mergePaddleTierConfig(PADDLE_TIERS, [
    { planId: "container-basic", monthlyPriceId: "pri_basic_m", yearlyPriceId: null },
  ]);
  assert.equal(merged[0].priceId.month, "pri_basic_m");
  assert.equal(merged[0].priceId.year, "");
});
