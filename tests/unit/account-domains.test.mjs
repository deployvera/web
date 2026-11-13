import test from "node:test";
import assert from "node:assert/strict";
import {
  accountSubdomainPayload,
  canDeleteAccountDomain,
  canToggleDefault,
  inheritedAccountDomain,
  isValidLabel,
  needsRecords,
  normalizeLabel,
  pickAccountDomain,
  registrationTarget,
  slugifyLabel,
  subdomainHost,
} from "../../app/clientarea/domains/account-domains.ts";

test("isValidLabel follows the API label rule", () => {
  for (const ok of ["a", "musteri1", "my-app", "a1", "9lives", "  Musteri1 "]) assert.equal(isValidLabel(ok), true, ok);
  for (const bad of ["", "-a", "a-", "a.b", "a_b", "müşteri", "a b", "x".repeat(64)]) assert.equal(isValidLabel(bad), false, bad);
  assert.equal(isValidLabel("x".repeat(63)), true);
});

test("normalizeLabel trims and lowercases", () => {
  assert.equal(normalizeLabel("  MuSteri1 "), "musteri1");
});

test("subdomainHost previews label.domain and is null when incomplete", () => {
  assert.equal(subdomainHost("Musteri1", "ajans.com"), "musteri1.ajans.com");
  assert.equal(subdomainHost("", "ajans.com"), null);
  assert.equal(subdomainHost("a", undefined), null);
});

test("slugifyLabel mirrors the API default label", () => {
  assert.equal(slugifyLabel("Müşteri Sitesi 1"), "musteri-sitesi-1");
  assert.equal(slugifyLabel("  Shop_API!! "), "shop-api");
  assert.equal(slugifyLabel("ışık"), "isik");
  assert.equal(slugifyLabel("???"), "app");
  assert.equal(slugifyLabel(""), "app");
  assert.ok(slugifyLabel("a".repeat(80)).length <= 63);
});

test("accountSubdomainPayload: omit untouched, label when edited, null when opted out", () => {
  assert.deepEqual(accountSubdomainPayload({ optOut: false, editedLabel: null }), {});
  assert.deepEqual(accountSubdomainPayload({ optOut: false, editedLabel: "  " }), {});
  assert.deepEqual(accountSubdomainPayload({ optOut: false, editedLabel: " Musteri1 " }), { accountSubdomain: { label: "musteri1" } });
  assert.deepEqual(accountSubdomainPayload({ optOut: true, editedLabel: "x" }), { accountSubdomain: null });
  assert.ok("accountSubdomain" in accountSubdomainPayload({ optOut: true, editedLabel: null }));
});

test("delete, default and records rules", () => {
  assert.equal(canDeleteAccountDomain({ projects: [] }), true);
  assert.equal(canDeleteAccountDomain({ projects: [{ deploymentId: "d", deploymentName: "n", hostname: "h" }] }), false);
  assert.equal(canToggleDefault({ status: "VERIFIED" }), true);
  assert.equal(canToggleDefault({ status: "PENDING" }), false);
  const records = [{ type: "CNAME", name: "*.a.com", value: "e", purpose: "ROUTING", note: "WILDCARD" }];
  assert.equal(needsRecords({ status: "PENDING", wildcardReady: null, records }), true);
  assert.equal(needsRecords({ status: "VERIFIED", wildcardReady: false, records }), true);
  assert.equal(needsRecords({ status: "VERIFIED", wildcardReady: true, records }), false);
  assert.equal(needsRecords({ status: "PENDING", wildcardReady: null, records: [] }), false);
});

test("inheritedAccountDomain picks the longest matching account domain", () => {
  const domains = [{ domain: "ajans.com" }, { domain: "apps.ajans.com" }];
  assert.equal(inheritedAccountDomain("musteri.apps.ajans.com", domains), "apps.ajans.com");
  assert.equal(inheritedAccountDomain("Musteri.Ajans.com", domains), "ajans.com");
  assert.equal(inheritedAccountDomain("notajans.com", domains), null);
  assert.equal(inheritedAccountDomain("x.org", []), null);
});

test("accountSubdomainPayload carries an explicit domain, with or without a label", () => {
  assert.deepEqual(accountSubdomainPayload({ optOut: false, editedLabel: null, domain: "Studio.com" }), { accountSubdomain: { domain: "studio.com" } });
  assert.deepEqual(accountSubdomainPayload({ optOut: false, editedLabel: " Site ", domain: "studio.com" }), { accountSubdomain: { label: "site", domain: "studio.com" } });
  assert.deepEqual(accountSubdomainPayload({ optOut: false, editedLabel: null, domain: null }), {});
  assert.equal(accountSubdomainPayload({ optOut: true, editedLabel: "x", domain: "studio.com" }).accountSubdomain, null);
});

test("pickAccountDomain: explicit choice, else default, else first verified", () => {
  const list = [{ id: "a", autoAssign: false }, { id: "b", autoAssign: true }, { id: "c", autoAssign: false }];
  assert.equal(pickAccountDomain(list, null)?.id, "b");
  assert.equal(pickAccountDomain(list, "c")?.id, "c");
  assert.equal(pickAccountDomain(list, "gone")?.id, "b");
  assert.equal(pickAccountDomain(list.map((x) => ({ ...x, autoAssign: false })), null)?.id, "a");
  assert.equal(pickAccountDomain([], null), undefined);
});


test("registrationTarget: account and project are mutually exclusive", () => {
  const base = { deploymentId: "dep-1", includeWww: true, makeDefault: true };
  assert.deepEqual(registrationTarget({ ...base, target: "account" }), { asAccountDomain: true, makeDefault: true });
  assert.deepEqual(registrationTarget({ ...base, target: "account", makeDefault: false }), { asAccountDomain: true });
  assert.deepEqual(registrationTarget({ ...base, target: "project" }), { deploymentId: "dep-1", includeWww: true });
  assert.deepEqual(registrationTarget({ ...base, target: "project", deploymentId: "" }), {});
  assert.deepEqual(registrationTarget({ ...base, target: "none" }), {});
});
