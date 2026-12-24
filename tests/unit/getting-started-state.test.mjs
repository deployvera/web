import assert from "node:assert/strict";
import test from "node:test";
import { gettingStartedState, ORDER_PATH } from "../../app/clientarea/dashboard/getting-started-state.ts";

const service = (extra = {}) => ({ id: "svc1", status: "ACTIVE", is_trial: false, unit_price: "0", ...extra });
const deployment = (id = "dep1") => ({ id, status: "FAILED" });

test("a new account is sent to the order page, not to one specific plan", () => {
  const state = gettingStartedState([], []);
  assert.equal(state.step, 0);
  assert.equal(state.paths[0], ORDER_PATH);
  assert.ok(!ORDER_PATH.includes("plan="));
  assert.equal(state.offersFirstSetup, false);
});

test("an active service moves the next step to adding the app", () => {
  const state = gettingStartedState([service()], []);
  assert.equal(state.step, 1);
  assert.equal(state.paths[1], "/clientarea/deployments/new?service=svc1");
});

test("an existing deployment moves the next step to following it", () => {
  const state = gettingStartedState([service()], [deployment("dep9")]);
  assert.equal(state.step, 2);
  assert.equal(state.paths[2], "/clientarea/deployments/dep9");
});

test("services that are not active send the customer to the service list", () => {
  assert.equal(gettingStartedState([service({ status: "SUSPENDED" })], []).paths[0], "/clientarea/services");
});

test("the first setup together is offered on every active service, the free plan included", () => {
  assert.equal(gettingStartedState([service({ is_trial: true })], []).offersFirstSetup, true);
  assert.equal(gettingStartedState([service({ unit_price: "29.00" })], []).offersFirstSetup, true);
  assert.equal(gettingStartedState([service()], []).offersFirstSetup, true);
  assert.equal(gettingStartedState([service({ status: "SUSPENDED", is_trial: true })], []).offersFirstSetup, false);
});
