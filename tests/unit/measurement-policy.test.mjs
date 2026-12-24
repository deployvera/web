import assert from "node:assert/strict";
import test from "node:test";
import {
  allowsThirdPartyMeasurement,
  measurementPageLocation,
} from "../../app/marketing/measurement-policy.ts";

test("third-party measurement is blocked on authentication and recovery routes", () => {
  for (const pathname of [
    "/login",
    "/register",
    "/verify-otp",
    "/forgot-password",
    "/reset-password",
    "/reset-password/",
    "/%72eset-password",
    "/reset%2Dpassword",
    "/reset-password%2Fcontinued",
    "/%2572eset-password",
    "/%E0%A4%A",
  ]) {
    assert.equal(allowsThirdPartyMeasurement(pathname), false, pathname);
  }
  assert.equal(allowsThirdPartyMeasurement("/tr"), true);
  assert.equal(allowsThirdPartyMeasurement("/clientarea"), true);
});

test("measurement page locations always discard query strings and fragments", () => {
  assert.equal(
    measurementPageLocation("https://panel.deployvera.com", "/reset-password?token=secret#fragment"),
    "https://panel.deployvera.com/reset-password",
  );
  assert.equal(
    measurementPageLocation("https://landing.apps.deployvera.com", "/tr/docker-hosting"),
    "https://landing.apps.deployvera.com/tr/docker-hosting",
  );
});
