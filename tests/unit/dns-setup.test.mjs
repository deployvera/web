import test from "node:test";
import assert from "node:assert/strict";
import {
  formatConflict,
  guideFor,
  guidePath,
  isTransientWatchError,
  nextPollDelay,
  pickMethods,
  recordStatuses,
  resolveDashboardUrl,
  safeRedirectUrl,
  shortenValue,
  isFinishNotReady,
  pollDelayAfter,
  shouldRunFinish,
  watchSummary,
} from "../../app/clientarea/domains/dns-setup-helpers.ts";

test("pickMethods preselects the best automatic method and hides tabs for manual only", () => {
  assert.deepEqual(pickMethods(["CLOUDFLARE_TOKEN", "MANUAL"]), { auto: "CLOUDFLARE_TOKEN", manual: true, tabs: true, initial: "auto" });
  assert.equal(pickMethods(["REGISTRAR_OWNED", "CLOUDFLARE_TOKEN", "MANUAL"]).auto, "REGISTRAR_OWNED");
  assert.equal(pickMethods(["DOMAIN_CONNECT", "MANUAL"]).auto, "DOMAIN_CONNECT");
  for (const input of [["MANUAL"], [], null, undefined, ["SOMETHING_NEW"]]) {
    assert.deepEqual(pickMethods(input), { auto: null, manual: true, tabs: false, initial: "manual" });
  }
});

test("pickMethods skips Domain Connect for base-label domains and falls back to the next method", () => {
  const off = { domainConnect: false };
  assert.equal(pickMethods(["DOMAIN_CONNECT", "MANUAL"], off).auto, null);
  assert.deepEqual(pickMethods(["DOMAIN_CONNECT", "MANUAL"], off), { auto: null, manual: true, tabs: false, initial: "manual" });
  assert.equal(pickMethods(["DOMAIN_CONNECT", "CLOUDFLARE_TOKEN", "MANUAL"], off).auto, "CLOUDFLARE_TOKEN");
  assert.equal(pickMethods(["REGISTRAR_OWNED", "DOMAIN_CONNECT", "MANUAL"], off).auto, "REGISTRAR_OWNED");
  assert.equal(pickMethods(["DOMAIN_CONNECT", "MANUAL"], { domainConnect: true }).auto, "DOMAIN_CONNECT");
  assert.equal(pickMethods(["DOMAIN_CONNECT", "MANUAL"], {}).auto, "DOMAIN_CONNECT");
});

test("nextPollDelay: 10s for 2 minutes, 30s until 10 minutes, then stop", () => {
  assert.equal(nextPollDelay(0), 10_000);
  assert.equal(nextPollDelay(119_999), 10_000);
  assert.equal(nextPollDelay(120_000), 30_000);
  assert.equal(nextPollDelay(599_999), 30_000);
  assert.equal(nextPollDelay(600_000), null);
  assert.equal(nextPollDelay(Number.NaN), 10_000);
  assert.equal(nextPollDelay(-5), 10_000);
});

test("recordStatuses and watchSummary come from the /dns/check `seen` flags", () => {
  const records = [{ type: "TXT", name: "_deployvera.a.com" }, { type: "A", name: "a.com" }, { type: "CNAME", name: "www.a.com" }];
  const check = (seen, ready = false) => ({ ready, records: [
    { type: "TXT", name: "_DeployVera.a.com.", seen: seen[0] }, { type: "A", name: "a.com", seen: seen[1] }, { type: "CNAME", name: "www.a.com", seen: seen[2] },
  ] });
  assert.deepEqual(recordStatuses(records, null), ["waiting", "waiting", "waiting"]);
  assert.deepEqual(recordStatuses(records, check([true, false, false])), ["seen", "waiting", "waiting"]);
  const partial = watchSummary(records, check([true, true, false]));
  assert.deepEqual([partial.seen, partial.total, partial.complete], [2, 3, false]);
  assert.equal(watchSummary(records, check([false, false, false], true)).complete, true);
  assert.equal(watchSummary(records, null, true).complete, true);
  assert.equal(watchSummary([], null, true).complete, false);
  // A record the response does not mention stays waiting.
  assert.deepEqual(recordStatuses([{ type: "MX", name: "x" }], check([true, true, true])), ["waiting"]);
});

test("finish runs on the first ready poll and then at most once per 60 s", () => {
  assert.equal(shouldRunFinish(null, 1000), true);
  assert.equal(shouldRunFinish(1000, 30_999), false);
  assert.equal(shouldRunFinish(1000, 61_000), true);
  for (const code of ["CUSTOM_DOMAIN_OWNERSHIP_NOT_READY", "CUSTOM_DOMAIN_DNS_NOT_READY", "ACCOUNT_DOMAIN_OWNERSHIP_NOT_READY"]) assert.equal(isFinishNotReady(code), true, code);
  for (const code of ["CUSTOM_DOMAIN_IN_USE", "DNS_CHECK_NO_CHALLENGE", undefined]) assert.equal(isFinishNotReady(code), false, String(code));
});

test("pollDelayAfter backs off to 60 s on 429 but still stops at the limit", () => {
  assert.equal(pollDelayAfter(0, false), 10_000);
  assert.equal(pollDelayAfter(0, true), 60_000);
  assert.equal(pollDelayAfter(200_000, true), 60_000);
  assert.equal(pollDelayAfter(600_000, true), null);
});

test("isTransientWatchError keeps polling through network, rate-limit and 5xx errors only", () => {
  assert.equal(isTransientWatchError({ httpStatus: 0, code: "NETWORK" }), true);
  assert.equal(isTransientWatchError({ httpStatus: 429 }), true);
  assert.equal(isTransientWatchError({ httpStatus: 503 }), true);
  assert.equal(isTransientWatchError({ httpStatus: 409, code: "CUSTOM_DOMAIN_IN_USE" }), false);
  assert.equal(isTransientWatchError({ httpStatus: 403, code: "CUSTOM_DOMAIN_TRIAL_FORBIDDEN" }), false);
});

test("formatConflict keeps name/type and shortens long values", () => {
  const line = formatConflict({ type: "A", name: "ajans.com", existing: "1.2.3.4", wanted: { value: "edge.apps.deployvera.com" } });
  assert.deepEqual(line, { name: "ajans.com", type: "A", existing: "1.2.3.4", wanted: "edge.apps.deployvera.com" });
  assert.equal(formatConflict({ type: "TXT", name: "x", existing: "", wanted: { value: "v" } }).existing, "—");
  const long = "a".repeat(200);
  const short = shortenValue(long, 40);
  assert.equal(short.length, 40);
  assert.ok(short.includes("…"));
  assert.equal(shortenValue("short", 40), "short");
});

test("guideFor resolves providers by id or name and falls back to generic", () => {
  for (const [id, expected] of [
    ["cloudflare", "cloudflare"], ["godaddy", "godaddy"], ["namecheap", "namecheap"], ["ionos", "ionos"], ["hostinger", "hostinger"],
    ["natro", "natro"], ["turhost", "turhost"], ["isimtescil", "isimtescil"], ["google-cloud-dns", "google"], ["aws-route-53", "route53"], ["route53", "route53"],
  ]) {
    assert.equal(guideFor({ id }).id, expected, id);
  }
  assert.equal(guideFor({ id: "x", name: "İsimtescil" }).id, "isimtescil");
  assert.equal(guideFor({ id: "x", name: "AWS Route 53" }).id, "route53");
  assert.equal(guideFor({ id: "wix", name: "Wix" }).id, "generic");
  assert.equal(guideFor(null).id, "generic");
  assert.equal(guidePath(guideFor({ id: "namecheap" }), "ajans.com"), "Domain List → Manage → Advanced DNS");
  assert.equal(guidePath(guideFor({ id: "cloudflare" }), "ajans.com"), "Websites → ajans.com → DNS → Records");
  assert.ok(guideFor({ id: "namecheap" }).tips.includes("namecheap"));
});

test("resolveDashboardUrl fills {domain} and only allows https", () => {
  assert.equal(resolveDashboardUrl("https://ap.www.namecheap.com/domains/domaincontrolpanel/{domain}/advancedns", "ajans.com"), "https://ap.www.namecheap.com/domains/domaincontrolpanel/ajans.com/advancedns");
  assert.equal(resolveDashboardUrl("https://dash.cloudflare.com", "ajans.com"), "https://dash.cloudflare.com/");
  assert.equal(resolveDashboardUrl("javascript:alert(1)", "a.com"), null);
  assert.equal(resolveDashboardUrl("http://insecure.example/", "a.com"), null);
  assert.equal(resolveDashboardUrl(null, "a.com"), null);
  assert.equal(safeRedirectUrl("https://domainconnect.example/apply"), "https://domainconnect.example/apply");
  assert.equal(safeRedirectUrl("javascript:1"), null);
  assert.equal(safeRedirectUrl(42), null);
});

test("TXT no-quotes note exists in all five languages and asks for unquoted values", async () => {
  const { readFileSync } = await import("node:fs");
  const ts = (await import("typescript")).default;
  const source = readFileSync(new URL("../../app/i18n/translations-manage.ts", import.meta.url), "utf8");
  const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
  const manage = await import(`data:text/javascript;base64,${Buffer.from(compiled).toString("base64")}`);
  const all = { tr: manage.manageTr, en: manage.manageEn, de: manage.manageDe, fr: manage.manageFr, zh: manage.manageZh };
  for (const [lang, dict] of Object.entries(all)) assert.ok(dict["dm.dns.txtNoQuotes"]?.length > 20, lang);
  assert.match(all.tr["dm.dns.txtNoQuotes"], /tırnak işareti olmadan/);
});
