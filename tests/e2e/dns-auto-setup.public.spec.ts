import { test, expect, type Page } from "@playwright/test";

test.use({ bypassCSP: true });

const user = { id: "fixture-user", email: "owner@example.invalid", name: "Fixture", surname: "User", role: "user", status: "ACTIVE", email_verified: true };

type Provider = { id: string; name: string; dashboardUrl: string | null } | null;
type Options = {
  provider?: Provider;
  nameservers?: string[];
  methods?: string[];
  /** Account-domain verify: "waiting" → 409 OWNERSHIP_NOT_READY, "ready" → VERIFIED + wildcard ready. */
  verify?: "waiting" | "ready";
  /** Project PATCH: "ownership" → OWNERSHIP_NOT_READY, "routing" → DNS_NOT_READY, "ready" → 200. */
  patch?: "ownership" | "routing" | "ready";
  conflict?: boolean;
  lookupFails?: boolean;
  /** /dns/check starts as ready (all records seen). */
  ready?: boolean;
  check?: "ok" | "nochallenge" | "ratelimit";
};

const cloudflare: Provider = { id: "cloudflare", name: "Cloudflare", dashboardUrl: "https://dash.cloudflare.com/" };
const namecheap: Provider = { id: "namecheap", name: "Namecheap", dashboardUrl: "https://ap.www.namecheap.com/domains/domaincontrolpanel/{domain}/advancedns" };

const conflicts = [
  { type: "A", name: "ajans.com", existing: "192.0.2.10", wanted: { type: "CNAME", name: "ajans.com", value: "edge.apps.deployvera.com", purpose: "ROUTING" } },
];

async function mock(page: Page, baseURL: string, options: Options = {}) {
  await page.context().addCookies([{ name: "deployvera_user", value: encodeURIComponent(JSON.stringify(user)), url: baseURL }]);
  await page.addInitScript(() => {
    localStorage.setItem("deployvera:panel-tour:v3", "done");
    localStorage.setItem("deployvera_measurement_consent", "rejected");
  });
  const seen = { autoSetup: [] as Array<Record<string, any>>, verify: 0, patch: 0, check: 0, checkTargets: [] as Array<Record<string, any>>, providerQueries: [] as string[] };
  const state = { verify: options.verify ?? "waiting", patch: options.patch ?? "ownership", conflict: options.conflict ?? false, ready: options.ready ?? false, seenFlags: [] as boolean[], check: options.check ?? "ok" };
  let currentRecords: Array<Record<string, any>> = [];
  let domain: Record<string, any> | null = null;
  const accountRecords = (name: string) => [
    { type: "TXT", name: `_deployvera.${name}`, value: "deployvera-verify=abc123", purpose: "OWNERSHIP" },
    { type: "CNAME", name: `*.${name}`, value: "edge.apps.deployvera.com", purpose: "ROUTING", note: "WILDCARD" },
  ];
  await page.route((u) => u.pathname.startsWith("/api/"), async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const path = url.pathname.replace(/^\/api/, "");
    const method = request.method();
    const json = (body: unknown, status = 200) => route.fulfill({ status, json: body });
    if (path.endsWith("/refresh-token")) return json({ user, token: "fixture-token", expiresInSeconds: 3600 });
    if (path.endsWith("/me")) return json({ user });
    if (path === "/domains/connections") {
      return json({
        connections: [],
        candidates: [{ deploymentId: "dep-1", deploymentName: "Shop API", serviceId: "svc-1", dnsTarget: "abc.deployvera.app", eligible: true, reason: null, customDomain: null }],
        accountDomains: [],
      });
    }
    if (path === "/dns/provider") {
      seen.providerQueries.push(url.searchParams.get("domain") ?? "");
      if (options.lookupFails) return json({ code: "DNS_PROVIDER_LOOKUP_FAILED", status: "lookup failed" }, 502);
      const provider = options.provider === undefined ? cloudflare : options.provider;
      return json({
        domain: url.searchParams.get("domain"), zone: url.searchParams.get("domain"),
        nameservers: options.nameservers ?? (provider ? ["ada.ns.cloudflare.com", "bob.ns.cloudflare.com"] : []),
        provider, methods: options.methods ?? (provider?.id === "cloudflare" ? ["CLOUDFLARE_TOKEN", "MANUAL"] : ["MANUAL"]),
      });
    }
    if (path === "/dns/auto-setup" && method === "POST") {
      const body = request.postDataJSON() as Record<string, any>;
      seen.autoSetup.push(body);
      if (state.conflict && body.replaceConflicts !== true) return json({ code: "DNS_RECORD_CONFLICT", status: "conflict", conflicts }, 409);
      return json({ applied: [conflicts[0].wanted], skipped: [] });
    }
    if (path === "/dns/check" && method === "POST") {
      seen.check += 1;
      seen.checkTargets.push((request.postDataJSON() as Record<string, any>).target);
      if (state.check === "nochallenge") return json({ code: "DNS_CHECK_NO_CHALLENGE", status: "no challenge" }, 409);
      if (state.check === "ratelimit") return json({ code: "RATE_LIMITED", status: "slow down" }, 429);
      return json({ records: currentRecords.map((r, i) => ({ ...r, seen: state.ready || Boolean(state.seenFlags[i]) })), ready: state.ready, checkedAt: "2026-11-13T10:00:00Z" });
    }
    if (path === "/account-domains" && method === "GET") return json({ edgeTarget: "edge.apps.deployvera.com", domains: domain ? [domain] : [] });
    if (path === "/account-domains" && method === "POST") {
      const body = request.postDataJSON() as { domain: string };
      currentRecords = accountRecords(body.domain);
      domain = { id: "acc-1", domain: body.domain, status: "PENDING", autoAssign: false, wildcardReady: null, wildcardCheckedAt: null, verifiedAt: null, registrationId: null, createdAt: "2026-11-13T10:00:00Z", records: accountRecords(body.domain), projects: [] };
      return json({ domain }, 201);
    }
    if (/^\/account-domains\/[^/]+\/verify$/.test(path)) {
      seen.verify += 1;
      if (state.verify === "waiting") return json({ code: "ACCOUNT_DOMAIN_OWNERSHIP_NOT_READY", status: "TXT not visible" }, 409);
      domain = { ...domain, status: "VERIFIED", wildcardReady: true, wildcardCheckedAt: "2026-11-13T10:05:00Z", records: [] };
      return json({ domain });
    }
    if (/\/deployments\/[^/]+\/domain\/verification$/.test(path)) {
      const body = request.postDataJSON() as { domain: string };
      currentRecords = [
        { type: "TXT", name: `_deployvera.${body.domain}`, value: "deployvera-verify=7f3a9c1e5b", purpose: "OWNERSHIP" },
        { type: "A", name: body.domain, value: "203.0.113.10", purpose: "ROUTING", note: "APEX_A_RECORD" },
      ];
      return json({
        verification: {
          alreadyVerified: false, domain: body.domain, includeWww: false, hostnames: [body.domain], recordName: `_deployvera.${body.domain}`, recordType: "TXT", recordValue: "deployvera-verify=7f3a9c1e5b",
          expiresInSeconds: 1800, dnsTarget: "abc.deployvera.app",
          records: [
            { type: "TXT", name: `_deployvera.${body.domain}`, value: "deployvera-verify=7f3a9c1e5b", purpose: "OWNERSHIP" },
            { type: "A", name: body.domain, value: "203.0.113.10", purpose: "ROUTING", note: "APEX_A_RECORD" },
          ],
        },
      });
    }
    if (/\/deployments\/[^/]+\/domain$/.test(path) && method === "PATCH") {
      seen.patch += 1;
      if (state.patch === "ownership") return json({ code: "CUSTOM_DOMAIN_OWNERSHIP_NOT_READY", status: "TXT not visible" }, 409);
      if (state.patch === "routing") return json({ code: "CUSTOM_DOMAIN_DNS_NOT_READY", status: "DNS not ready" }, 409);
      return json({ status: "OK", deployment: { id: "dep-1", custom_domain: "example.com" } });
    }
    return json({ services: [], deployments: [], invoices: [], items: [], connections: [] });
  });
  return { seen, state };
}

async function openAccountRecords(page: Page, name = "ajans.com") {
  await page.goto("/clientarea/domains/connect?mode=all");
  await page.getByLabel("Alan adı", { exact: true }).fill(name);
  await page.getByRole("button", { name: "DNS kayıtlarını hazırla" }).click();
  await expect(page.getByRole("heading", { name: "DNS kayıtlarını ekleyin" })).toBeVisible();
}

async function openProjectRecords(page: Page, name = "example.com") {
  await page.goto("/clientarea/domains/connect?deployment=dep-1");
  await page.getByLabel("Alan adı", { exact: true }).fill(name);
  await page.getByRole("button", { name: "DNS kayıtlarını hazırla" }).click();
  await expect(page.getByRole("heading", { name: "DNS kayıtlarını ekleyin" })).toBeVisible();
}

test("Cloudflare detected: token path writes records, live watch turns green and the success step appears", async ({ page, baseURL }) => {
  await page.clock.install();
  const { seen, state } = await mock(page, baseURL!, { verify: "waiting" });
  await openAccountRecords(page);

  await expect(page.getByTestId("dns-provider-name")).toHaveText("Cloudflare");
  await page.getByText("Ad sunucuları").click();
  await expect(page.getByText("ada.ns.cloudflare.com")).toBeVisible();
  await expect(page.getByRole("tab", { name: "Otomatik kur" })).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("link", { name: "API Tokens sayfasını aç" })).toHaveAttribute("href", "https://dash.cloudflare.com/profile/api-tokens");
  await expect(page.getByRole("link", { name: "API Tokens sayfasını aç" })).toHaveAttribute("rel", /noopener/);
  await expect(page.getByTestId("dns-cf-zone")).toHaveText("ajans.com");

  const token = page.getByLabel("Cloudflare API token");
  await expect(token).toHaveAttribute("type", "password");
  await expect(token).toHaveAttribute("autocomplete", "off");
  const submit = page.getByRole("button", { name: "Kayıtları otomatik kur" });
  await expect(submit).toBeDisabled();
  await token.fill("cf-secret-token");
  await page.getByRole("button", { name: "Göster" }).click();
  await expect(token).toHaveAttribute("type", "text");
  await page.getByRole("button", { name: "Gizle" }).click();
  await expect(submit).toBeEnabled();
  await submit.click();

  await expect(page.getByTestId("dns-applied")).toContainText("1 eklendi, 0 zaten doğruydu");
  expect(seen.autoSetup).toEqual([{ target: { kind: "ACCOUNT_DOMAIN", accountDomainId: "acc-1" }, method: "CLOUDFLARE_TOKEN", cloudflareToken: "cf-secret-token" }]);
  // The pasted token is gone from the DOM once the request is made.
  expect(await page.evaluate(() => document.body.innerHTML.includes("cf-secret-token"))).toBe(false);

  // Immediate watch check after the write: still waiting (every row pulses).
  await expect.poll(() => seen.check).toBe(1);
  expect(seen.checkTargets[0]).toEqual({ kind: "ACCOUNT_DOMAIN", accountDomainId: "acc-1" });
  await expect(page.getByTestId("dns-watch-summary")).toContainText("0/2 kayıt görüldü");
  await expect(page.locator("[data-status=waiting]")).toHaveCount(2);

  // One record shows up: only the dot of that row turns green; the finishing call is still not made.
  state.seenFlags = [true, false];
  await page.clock.fastForward(10_000);
  await expect(page.getByTestId("dns-watch-summary")).toContainText("1/2 kayıt görüldü");
  await expect(page.locator("[data-status=seen]")).toHaveCount(1);
  expect(seen.verify).toBe(0);

  // DNS is ready: the next poll triggers the verify call exactly once and the wizard moves on by itself.
  state.ready = true;
  state.verify = "ready";
  await page.clock.fastForward(10_000);
  await expect(page.getByRole("heading", { name: "Alan adı doğrulandı" })).toBeVisible();
  expect(seen.verify).toBe(1);
});

test("conflict: warning lists the record, Vazgeç keeps everything, Değiştir ve kur re-sends with replaceConflicts", async ({ page, baseURL }) => {
  const { seen } = await mock(page, baseURL!, { conflict: true, verify: "ready", ready: true });
  await openAccountRecords(page);

  await page.getByLabel("Cloudflare API token").fill("cf-token-2");
  await page.getByRole("button", { name: "Kayıtları otomatik kur" }).click();
  const card = page.getByTestId("dns-conflict");
  await expect(card).toContainText("ajans.com");
  await expect(card).toContainText("192.0.2.10");
  await expect(card).toContainText("edge.apps.deployvera.com");
  await expect(card).toContainText("mevcut");
  expect(seen.autoSetup).toHaveLength(1);
  expect(seen.autoSetup[0].replaceConflicts).toBeUndefined();

  // Vazgeç: nothing more is sent and the token field is empty again.
  await card.getByRole("button", { name: "Vazgeç" }).click();
  await expect(card).toHaveCount(0);
  await expect(page.getByLabel("Cloudflare API token")).toHaveValue("");
  expect(seen.autoSetup).toHaveLength(1);

  await page.getByLabel("Cloudflare API token").fill("cf-token-3");
  await page.getByRole("button", { name: "Kayıtları otomatik kur" }).click();
  await page.getByTestId("dns-conflict").getByRole("button", { name: "Değiştir ve kur" }).click();
  await expect(page.getByRole("heading", { name: "Alan adı doğrulandı" })).toBeVisible();
  expect(seen.autoSetup).toHaveLength(3);
  expect(seen.autoSetup[2]).toMatchObject({ method: "CLOUDFLARE_TOKEN", cloudflareToken: "cf-token-3", replaceConflicts: true });
});

test("manual Namecheap guide: deep link, path, records table and a live watch that progresses", async ({ page, baseURL }) => {
  await page.clock.install();
  const { seen, state } = await mock(page, baseURL!, { provider: namecheap, patch: "ownership" });
  await openProjectRecords(page);

  await expect(page.getByTestId("dns-provider-name")).toHaveText("Namecheap");
  await expect(page.getByRole("tab")).toHaveCount(0);
  const guide = page.getByTestId("dns-manual-guide");
  await expect(guide).toHaveAttribute("data-guide", "namecheap");
  await expect(guide).toContainText("Advanced DNS");
  await expect(guide).toContainText("Add New Record");
  await expect(guide).toContainText("Save all changes");
  await expect(page.getByTestId("dns-open-panel")).toHaveAttribute("href", "https://ap.www.namecheap.com/domains/domaincontrolpanel/example.com/advancedns");
  await expect(page.getByTestId("dns-open-panel")).toHaveAttribute("target", "_blank");
  await expect(page.getByRole("table", { name: "DNS kayıtları" })).toContainText("203.0.113.10");
  expect(seen.autoSetup).toHaveLength(0);

  // Polling uses /dns/check only: the PATCH is never called while records are missing.
  await page.clock.fastForward(10_000);
  await expect.poll(() => seen.check).toBe(1);
  expect(seen.checkTargets[0]).toEqual({ kind: "DEPLOYMENT", deploymentId: "dep-1", domain: "example.com", includeWww: false });
  await expect(page.getByTestId("dns-watch-summary")).toContainText("0/2 kayıt görüldü");
  state.seenFlags = [true, false];
  await page.clock.fastForward(10_000);
  await expect(page.getByTestId("dns-watch-summary")).toContainText("1/2 kayıt görüldü");
  await expect(page.locator("[data-status=seen]")).toHaveCount(1);
  await expect(page.locator("[data-status=waiting]")).toHaveCount(1);
  expect(seen.patch).toBe(0);

  // Everything resolves: the PATCH runs once and the wizard goes to its success step without a click.
  state.ready = true;
  state.patch = "ready";
  await page.clock.fastForward(10_000);
  await expect(page.getByRole("heading", { name: "Alan adı bağlandı" })).toBeVisible();
  expect(seen.patch).toBe(1);
});

test("ready but the resolver disagrees: the finishing call is retried at most once per minute", async ({ page, baseURL }) => {
  await page.clock.install();
  const { seen, state } = await mock(page, baseURL!, { provider: namecheap, ready: true, patch: "routing" });
  await openProjectRecords(page);

  await page.clock.fastForward(10_000);
  await expect.poll(() => seen.patch).toBe(1);
  for (let n = 2; n <= 6; n += 1) {
    await page.clock.fastForward(10_000);
    await expect.poll(() => seen.check).toBe(n);
  }
  expect(seen.patch).toBe(1); // 50 s after the first attempt
  await page.clock.fastForward(10_000);
  await expect.poll(() => seen.patch).toBe(2);
  state.patch = "ready";
  const heading = page.getByRole("heading", { name: "Alan adı bağlandı" });
  for (let n = 0; n < 8 && !(await heading.isVisible()); n += 1) {
    await page.clock.fastForward(10_000);
    await page.waitForTimeout(200);
  }
  await expect(heading).toBeVisible();
  expect(seen.patch).toBe(3);
});

test("DNS_CHECK_NO_CHALLENGE stops the watch and offers to prepare the records again", async ({ page, baseURL }) => {
  await page.clock.install();
  const { seen } = await mock(page, baseURL!, { provider: namecheap, check: "nochallenge" });
  await openProjectRecords(page);

  await page.clock.fastForward(10_000);
  await expect(page.getByText("Doğrulama kaydı artık geçerli değil")).toBeVisible();
  await page.clock.fastForward(60_000);
  await page.waitForTimeout(300);
  expect(seen.check).toBe(1);
  expect(seen.patch).toBe(0);
  await page.getByRole("button", { name: "DNS kayıtlarını hazırla" }).click();
  await expect(page.getByRole("heading", { name: "Alan adınızı yazın" })).toBeVisible();
});

test("429 from /dns/check backs off to 60 s without showing an error", async ({ page, baseURL }) => {
  await page.clock.install();
  const { seen } = await mock(page, baseURL!, { provider: namecheap, check: "ratelimit" });
  await openProjectRecords(page);

  await page.clock.fastForward(10_000);
  await expect.poll(() => seen.check).toBe(1);
  await page.clock.fastForward(10_000);
  await page.waitForTimeout(300);
  expect(seen.check).toBe(1);
  await page.clock.fastForward(50_000);
  await expect.poll(() => seen.check).toBe(2);
  await expect(page.getByRole("alert")).toHaveCount(0);
});

test("watch backs off after 2 minutes and stalls after 10 with a manual re-check", async ({ page, baseURL }) => {
  await page.clock.install();
  const { seen, state } = await mock(page, baseURL!, { provider: namecheap, patch: "ownership" });
  await openProjectRecords(page);

  // First two minutes: one check every 10 s.
  for (let n = 1; n <= 12; n += 1) {
    await page.clock.fastForward(10_000);
    await expect.poll(() => seen.check).toBe(n);
  }
  // Then every 30 s: a 10 s step does nothing, the remaining 20 s triggers the next check.
  await page.clock.fastForward(10_000);
  await page.waitForTimeout(300);
  expect(seen.check).toBe(12);
  await page.clock.fastForward(20_000);
  await expect.poll(() => seen.check).toBe(13);

  // Keep going in 30 s steps until the 10 minute limit: the watch stops and offers a manual re-check.
  for (let n = 14; n <= 28; n += 1) {
    await page.clock.fastForward(30_000);
    await expect.poll(() => seen.check).toBe(n);
  }
  await expect(page.getByText("Hâlâ görünmüyor; DNS yayılması 24 saate kadar sürebilir.")).toBeVisible();
  const stopped = seen.check;
  await page.clock.fastForward(120_000);
  await page.waitForTimeout(300);
  expect(seen.check).toBe(stopped);
  expect(seen.patch).toBe(0);
  state.ready = true;
  state.patch = "ready";
  await page.getByRole("button", { name: "Tekrar kontrol et" }).click();
  await expect(page.getByRole("heading", { name: "Alan adı bağlandı" })).toBeVisible();
});

test("unknown provider falls back to the generic guide and lookup failures do not block", async ({ page, baseURL }) => {
  await mock(page, baseURL!, { provider: null, nameservers: [], methods: ["MANUAL"] });
  await openProjectRecords(page);
  await expect(page.getByTestId("dns-provider-name")).toHaveText("tespit edilemedi");
  await expect(page.getByTestId("dns-manual-guide")).toHaveAttribute("data-guide", "generic");
  await expect(page.getByTestId("dns-open-panel")).toHaveCount(0);
  await expect(page.getByRole("table", { name: "DNS kayıtları" })).toContainText("_deployvera.example.com");

  const failing = await page.context().newPage();
  await mock(failing, baseURL!, { lookupFails: true });
  await openProjectRecords(failing);
  await expect(failing.getByTestId("dns-provider-name")).toHaveText("tespit edilemedi");
  await expect(failing.getByText("DNS sağlayıcısı şu an sorgulanamadı")).toBeVisible();
  await expect(failing.getByTestId("dns-manual-guide")).toBeVisible();
});

test("registrar-owned domain: one click writes the records, no token field, Domain Connect stays hidden", async ({ page, baseURL }) => {
  const { seen } = await mock(page, baseURL!, { provider: { id: "unknown", name: "DeployVera", dashboardUrl: null }, methods: ["REGISTRAR_OWNED", "MANUAL"], verify: "ready", ready: true });
  await openAccountRecords(page);

  await expect(page.getByText("Bu alan adı DeployVera üzerinden alındı.")).toBeVisible();
  await expect(page.getByLabel("Cloudflare API token")).toHaveCount(0);
  await expect(page.getByRole("button", { name: /ile onayla/ })).toHaveCount(0);
  await page.getByRole("button", { name: "Kayıtları otomatik kur" }).click();
  await expect(page.getByRole("heading", { name: "Alan adı doğrulandı" })).toBeVisible();
  expect(seen.autoSetup).toEqual([{ target: { kind: "ACCOUNT_DOMAIN", accountDomainId: "acc-1" }, method: "REGISTRAR_OWNED" }]);
});

test("switching to the manual tab shows the provider guide while auto stays the default", async ({ page, baseURL }) => {
  await mock(page, baseURL!, {});
  await openAccountRecords(page);
  await page.getByRole("tab", { name: "Kendim ekleyeceğim" }).click();
  await expect(page.getByTestId("dns-manual-guide")).toHaveAttribute("data-guide", "cloudflare");
  await expect(page.getByTestId("dns-manual-guide")).toContainText("gri bulut");
  await page.getByRole("tab", { name: "Otomatik kur" }).click();
  await expect(page.getByLabel("Cloudflare API token")).toBeVisible();
});
