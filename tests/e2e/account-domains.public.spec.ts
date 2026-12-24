import { test, expect, type Page } from "@playwright/test";

test.use({ bypassCSP: true, reducedMotion: "reduce" });

const user = { id: "fixture-user", email: "owner@example.invalid", name: "Fixture", surname: "User", role: "user", status: "ACTIVE", email_verified: true };
const wildcard = { type: "CNAME", name: "*.ajans.com", value: "edge.apps.deployvera.com", purpose: "ROUTING", note: "WILDCARD" };

const pendingDomain = () => ({
  id: "acc-2", domain: "yeni.org", status: "PENDING", autoAssign: false, wildcardReady: null, wildcardCheckedAt: null, verifiedAt: null,
  registrationId: null, createdAt: "2026-11-12T10:00:00Z",
  records: [{ type: "TXT", name: "_deployvera.yeni.org", value: "deployvera-verify=abc123", purpose: "OWNERSHIP" }, { ...wildcard, name: "*.yeni.org" }],
  projects: [],
});
const verifiedDomain = () => ({
  id: "acc-1", domain: "ajans.com", status: "VERIFIED", autoAssign: false, wildcardReady: false, wildcardCheckedAt: "2026-11-13T09:00:00Z", verifiedAt: "2026-11-10T09:00:00Z",
  registrationId: null, createdAt: "2026-11-10T08:00:00Z", records: [wildcard],
  projects: [{ deploymentId: "dep-9", deploymentName: "Musteri Sitesi", hostname: "musteri.ajans.com" }],
});

type Seen = { verify: string[]; patch: Array<Record<string, unknown>>; assign: Array<{ id: string; body: Record<string, unknown> }>; create: Array<Record<string, unknown>>; deploy: Array<Record<string, unknown>>; deleted: string[] };

async function mock(page: Page, baseURL: string, options: { autoAssign?: boolean; verifyStays?: boolean; second?: boolean; secondDefault?: boolean; base?: boolean; pendingBase?: boolean } = {}) {
  await page.context().addCookies([{ name: "deployvera_user", value: encodeURIComponent(JSON.stringify(user)), url: baseURL }]);
  await page.addInitScript(() => {
    localStorage.setItem("deployvera:panel-tour:v3", "done");
    localStorage.setItem("deployvera_measurement_consent", "rejected");
  });
  const seen: Seen = { verify: [], patch: [], assign: [], create: [], deploy: [], deleted: [] };
  const baseOverride = options.base ? { baseLabel: "apps", wildcardName: "*.apps.ajans.com", records: [{ ...wildcard, name: "*.apps.ajans.com" }] } : {};
  let domains: Array<Record<string, any>> = [{ ...verifiedDomain(), ...baseOverride, autoAssign: options.autoAssign ?? false }, (options.pendingBase ? { ...pendingDomain(), baseLabel: "apps", wildcardName: "*.apps.yeni.org", records: [{ type: "TXT", name: "_deployvera.yeni.org", value: "deployvera-verify=abc123", purpose: "OWNERSHIP" }, { ...wildcard, name: "*.apps.yeni.org" }] } : pendingDomain())];
  if (options.second) domains.push({ ...verifiedDomain(), id: "acc-4", domain: "studio.com", autoAssign: options.secondDefault ?? false, projects: [], records: [] });
  let deployment: Record<string, unknown> = {
    id: "dep-1", name: "Shop API", service_id: "svc-1", repo_url: "https://github.com/example/shop", branch: "main", port: 3000, status: "LIVE",
    exposure: "PUBLIC", domain: "https://shop.apps.deployvera.com", custom_domain: null, service_status: "ACTIVE", service_is_trial: false, created_at: "2026-11-03",
  };
  const candidates = [
    { deploymentId: "dep-1", deploymentName: "Shop API", serviceId: "svc-1", dnsTarget: "abc.deployvera.app", eligible: true, reason: null, customDomain: null, suggestedLabel: "shop-api" },
    { deploymentId: "dep-9", deploymentName: "Musteri Sitesi", serviceId: "svc-1", dnsTarget: "def.deployvera.app", eligible: true, reason: null, customDomain: "musteri.ajans.com", suggestedLabel: "musteri-sitesi" },
  ];
  await page.route((u) => u.pathname.startsWith("/api/"), async (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname.replace(/^\/api/, "");
    const method = request.method();
    const json = (body: unknown, status = 200) => route.fulfill({ status, json: body });
    if (path.endsWith("/refresh-token")) return json({ user, token: "fixture-token", expiresInSeconds: 3600 });
    if (path.endsWith("/me")) return json({ user });
    if (path === "/domains/connections") {
      return json({ connections: [], candidates: deployment.custom_domain ? [{ ...candidates[0], customDomain: deployment.custom_domain }, candidates[1]] : candidates, accountDomains: domains.filter((d) => d.status === "VERIFIED").map((d) => ({ id: d.id, domain: d.domain, autoAssign: d.autoAssign, baseLabel: d.baseLabel ?? null })) });
    }
    if (path === "/dns/provider") {
      return json({ domain: "yeni.org", zone: "yeni.org", nameservers: ["ns1.example.net"], provider: { id: "godaddy", name: "GoDaddy", dashboardUrl: null }, methods: ["DOMAIN_CONNECT", "MANUAL"] });
    }
    if (path === "/domains/registrar") return json({ available: false, currency: "TRY", taxRate: 0.2, tlds: [] });
    if (path === "/domains/registrations") return json({ registrations: [] });
    if (path === "/account-domains" && method === "GET") return json({ edgeTarget: "edge.apps.deployvera.com", domains });
    if (path === "/account-domains" && method === "POST") {
      const body = request.postDataJSON() as { domain: string; baseLabel?: string };
      seen.create.push(body);
      const zone = body.baseLabel ? `${body.baseLabel}.${body.domain}` : body.domain;
      const created = { ...pendingDomain(), id: "acc-3", domain: body.domain, baseLabel: body.baseLabel ?? null, wildcardName: `*.${zone}`, records: [{ type: "TXT", name: `_deployvera.${body.domain}`, value: "deployvera-verify=zzz", purpose: "OWNERSHIP" }, { ...wildcard, name: `*.${zone}` }] };
      domains = [...domains, created];
      return json({ domain: created }, 201);
    }
    const verify = path.match(/^\/account-domains\/([^/]+)\/verify$/);
    if (verify && method === "POST") {
      seen.verify.push(verify[1]);
      if (options.verifyStays && verify[1] === "acc-2") return json({ code: "ACCOUNT_DOMAIN_OWNERSHIP_NOT_READY", status: "TXT not visible" }, 409);
      domains = domains.map((d) => (d.id === verify[1] ? { ...d, status: "VERIFIED", wildcardReady: true, wildcardCheckedAt: "2026-11-13T10:00:00Z", records: [] } : d));
      return json({ domain: domains.find((d) => d.id === verify[1]) });
    }
    const patch = path.match(/^\/account-domains\/([^/]+)$/);
    if (patch && method === "PATCH") {
      const body = request.postDataJSON() as { autoAssign?: boolean; baseLabel?: string | null };
      seen.patch.push(body);
      if ("baseLabel" in body) {
        domains = domains.map((d) => {
          if (d.id !== patch[1]) return d;
          const zone = body.baseLabel ? `${body.baseLabel}.${d.domain}` : d.domain;
          return { ...d, baseLabel: body.baseLabel ?? null, wildcardName: `*.${zone}`, wildcardReady: false, records: [{ ...wildcard, name: `*.${zone}` }] };
        });
      } else {
        domains = domains.map((d) => ({ ...d, autoAssign: d.id === patch[1] ? body.autoAssign : body.autoAssign ? false : d.autoAssign }));
      }
      return json({ domain: domains.find((d) => d.id === patch[1]) });
    }
    if (patch && method === "DELETE") {
      seen.deleted.push(patch[1]);
      domains = domains.filter((d) => d.id !== patch[1]);
      return route.fulfill({ status: 204 });
    }
    const assign = path.match(/^\/account-domains\/([^/]+)\/assign$/);
    if (assign && method === "POST") {
      const body = request.postDataJSON() as { deploymentId: string; label?: string };
      seen.assign.push({ id: assign[1], body });
      const hostname = `${body.label ?? "shop-api"}.${options.base ? "apps." : ""}ajans.com`;
      deployment = { ...deployment, custom_domain: hostname, custom_domain_www: false };
      return json({ deployment, hostname });
    }
    if (/^\/deployments\/[^/]+\/domain\/verification$/.test(path)) {
      const body = request.postDataJSON() as { domain: string };
      return json({ verification: { alreadyVerified: false, domain: body.domain, includeWww: false, hostnames: [body.domain], recordName: null, recordType: null, recordValue: null, expiresInSeconds: 0, ownershipInherited: true, dnsTarget: "abc.deployvera.app", records: [{ type: "CNAME", name: body.domain, value: "abc.deployvera.app", purpose: "ROUTING" }] } });
    }
    if (path === "/services") return json({ services: [{ id: "svc-1", plan_id: "container-basic", plan_kind: "CONTAINER", status: "ACTIVE", plan_name: "Starter", max_deployments: 3, app_quota: 3, deployment_count: 0, is_trial: false }] });
    if (path === "/services/svc-1/deployments" && method === "POST") {
      seen.deploy.push(request.postDataJSON());
      return json({ deployment: { id: "created-app" } }, 201);
    }
    if (path.endsWith("/deployments/inspect-repository")) return json({ inspection: { manifestFound: false, packageName: null, startScript: null, suggestedStartCommand: null, warning: null, detection: null } });
    if (path.endsWith("/deployments/repository-branches")) return json({ branches: ["main"] });
    if (path.endsWith("/gitea/status")) return json({ gitea: { connectorAllowed: false } });
    if (path === "/deployments/dep-1" || path === "/deployments/dep-1/sync") return json({ deployment });
    return json({ deployments: [deployment], services: [], github: { configured: false, connected: false }, gitlab: { configured: false, connected: false }, items: [], builds: [], envs: [], events: [], commits: [], databases: [], options: [], connections: [], invoices: [], tickets: [], settings: {}, quota: { used: 0, limit: 3 } });
  });
  return seen;
}

test("domains page lists pending and verified account domains, verifies and toggles the default", async ({ page, baseURL }) => {
  const seen = await mock(page, baseURL!, { verifyStays: false });
  await page.goto("/clientarea/domains");

  const cards = page.getByTestId("account-domain");
  await expect(cards).toHaveCount(2);
  const verified = cards.filter({ hasText: "ajans.com" }).first();
  const pending = cards.filter({ hasText: "yeni.org" });

  await expect(verified).toContainText("Doğrulandı");
  await expect(verified).toContainText("Joker kayıt bekleniyor");
  await expect(verified.getByRole("link", { name: "Musteri Sitesi" })).toHaveAttribute("href", "/clientarea/deployments/dep-9");
  await expect(verified).toContainText("musteri.ajans.com");
  await expect(verified.getByRole("button", { name: "Sil" })).toBeDisabled();
  await expect(verified.getByRole("button", { name: "Sil" })).toHaveAccessibleDescription(/1 proje yayında/);
  await expect(pending.getByText("Bu kayıtları DNS sağlayıcınızda oluşturun.")).toBeVisible();
  await expect(verified.getByText("Joker kayıt henüz görünmüyor.")).toBeVisible();
  await expect(verified.getByRole("table", { name: "DNS kayıtları" })).toContainText("*.ajans.com");
  await expect(verified.getByRole("switch")).toBeEnabled();

  await expect(pending).toContainText("Doğrulama bekliyor");
  await expect(pending.getByRole("switch")).toBeDisabled();
  await expect(pending.getByRole("table", { name: "DNS kayıtları" })).toContainText("_deployvera.yeni.org");
  await expect(pending.getByRole("button", { name: "Sil" })).toBeEnabled();

  await pending.getByRole("button", { name: "Doğrula", exact: true }).click();
  await expect.poll(() => seen.verify).toEqual(["acc-2"]);
  await expect(pending).toContainText("yeni.org hazır");
  await expect(pending.getByRole("switch")).toBeEnabled();

  await pending.getByRole("switch").click();
  await expect.poll(() => seen.patch).toEqual([{ autoAssign: true }]);
  await expect(pending.getByRole("switch")).toBeChecked();
  await expect(verified.getByRole("switch")).not.toBeChecked();
});

test("a pending verification shows the API error and keeps the records", async ({ page, baseURL }) => {
  await mock(page, baseURL!, { verifyStays: true });
  await page.goto("/clientarea/domains");
  const pending = page.getByTestId("account-domain").filter({ hasText: "yeni.org" });
  await pending.getByRole("button", { name: "Doğrula", exact: true }).click();
  await expect(pending.getByRole("alert")).toContainText("TXT doğrulama kaydı henüz görünmüyor");
  await expect(pending).toContainText("Doğrulama bekliyor");
});

test("deleting an account domain asks for confirmation", async ({ page, baseURL }) => {
  const seen = await mock(page, baseURL!);
  await page.goto("/clientarea/domains");
  const pending = page.getByTestId("account-domain").filter({ hasText: "yeni.org" });
  await pending.getByRole("button", { name: "Sil" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Onayla" }).click();
  await expect.poll(() => seen.deleted).toEqual(["acc-2"]);
  await expect(page.getByTestId("account-domain")).toHaveCount(1);
});

test("quick-assign on the domains page binds an editable label", async ({ page, baseURL }) => {
  const seen = await mock(page, baseURL!);
  await page.goto("/clientarea/domains");
  const row = page.getByTestId("account-quick-row");
  await expect(row).toHaveCount(1);
  await expect(row).toContainText("Shop API");
  await expect(row.getByTestId("subdomain-preview")).toHaveText("shop-api.ajans.com");
  await row.getByLabel("Alt alan adı").fill("Musteri-1");
  await expect(row.getByTestId("subdomain-preview")).toHaveText("musteri-1.ajans.com");
  await row.getByLabel("Alt alan adı").fill("-bad");
  await expect(row.getByText("yalnızca küçük harf, rakam ve tire")).toBeVisible();
  await expect(row.getByRole("button", { name: "Bağla" })).toBeDisabled();
  await row.getByLabel("Alt alan adı").fill("musteri-1");
  await row.getByRole("button", { name: "Bağla" }).click();
  await expect.poll(() => seen.assign).toEqual([{ id: "acc-1", body: { deploymentId: "dep-1", label: "musteri-1" } }]);
  await expect(page.getByRole("status").filter({ hasText: "musteri-1.ajans.com" })).toBeVisible();
});

test("connect wizard account path: choose, add domain, verify, set default", async ({ page, baseURL }) => {
  const seen = await mock(page, baseURL!);
  await page.goto("/clientarea/domains/connect");
  await page.getByRole("radio", { name: /Tüm projelerim için kullan/ }).click();
  await expect(page.getByRole("radio", { name: /Tüm projelerim için kullan/ })).toBeChecked();
  await expect(page).toHaveURL(/mode=all/);
  await expect(page.getByText("Nasıl bağlamak istersiniz?")).toBeVisible();
  await expect(page.locator("[aria-current=step]")).toContainText("Alan adı");
  await expect(page.getByRole("heading", { name: "Hangi projeye bağlanacak?" })).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Ana alan adınızı yazın" })).toBeVisible();
  await page.getByLabel("Alan adı", { exact: true }).fill("kurum.com");
  await page.getByRole("button", { name: "DNS kayıtlarını hazırla" }).click();
  expect(seen.create).toEqual([{ domain: "kurum.com" }]);
  await expect(page).toHaveURL(/domain=acc-3/);

  await expect(page.getByRole("heading", { name: "DNS kayıtlarını ekleyin" })).toBeFocused();
  const table = page.getByRole("table", { name: "DNS kayıtları" });
  await expect(table).toContainText("_deployvera.kurum.com");
  await expect(table).toContainText("*.kurum.com");
  await expect(page.getByText("* kaydı her alt alan adını")).toBeVisible();
  await page.getByRole("button", { name: "Doğrula", exact: true }).click();

  await expect(page.getByRole("heading", { name: "Alan adı doğrulandı" })).toBeVisible();
  await expect(page.getByText("Joker kayıt hazır")).toBeVisible();
  const toggle = page.getByRole("switch", { name: "Yeni projeler için varsayılan" });
  await toggle.click();
  await expect(toggle).toBeChecked();
  expect(seen.patch).toEqual([{ autoAssign: true }]);
  await page.getByRole("link", { name: "Alan adlarına dön" }).first().click();
  await expect(page).toHaveURL(/\/clientarea\/domains$/);
});

test("connect wizard resumes a half-finished account domain from the URL", async ({ page, baseURL }) => {
  await mock(page, baseURL!);
  await page.goto("/clientarea/domains/connect?mode=all&domain=acc-2");
  await expect(page.getByRole("heading", { name: "DNS kayıtlarını ekleyin" })).toBeVisible();
  await expect(page.getByRole("table", { name: "DNS kayıtları" })).toContainText("_deployvera.yeni.org");
});

test("setup step offers Domain Connect without a base label and hides it with one", async ({ page, baseURL }) => {
  await mock(page, baseURL!);
  await page.goto("/clientarea/domains/connect?mode=all&domain=acc-2");
  await expect(page.getByRole("tablist", { name: "DNS kurulum yöntemi" })).toBeVisible();
  await expect(page.getByRole("button", { name: /GoDaddy ile onayla/ })).toBeVisible();

});

test("setup step hides Domain Connect for a base-label account domain with no dead end", async ({ page, baseURL }) => {
  await mock(page, baseURL!, { pendingBase: true });
  await page.goto("/clientarea/domains/connect?mode=all&domain=acc-2");
  await expect(page.getByRole("heading", { name: "DNS kayıtlarını ekleyin" })).toBeVisible();
  await expect(page.getByTestId("dns-provider-name")).toHaveText("GoDaddy");
  await expect(page.getByRole("tablist", { name: "DNS kurulum yöntemi" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: /ile onayla/ })).toHaveCount(0);
  await expect(page.getByTestId("dns-manual-guide")).toBeVisible();
  await expect(page.getByRole("table", { name: "DNS kayıtları" })).toContainText("*.apps.yeni.org");
});

test("deployment detail has no inline domain form: a connect button leads to the Domains page with the project preselected", async ({ page, baseURL }) => {
  await mock(page, baseURL!);
  await page.goto("/clientarea/deployments/dep-1#tab=access");
  const card = page.getByTestId("domain-card");
  await expect(card).toBeVisible();
  await expect(page.locator("#dp-custom-domain")).toHaveCount(0);
  await expect(page.getByTestId("publish-on-domain")).toHaveCount(0);
  await expect(card.getByRole("link", { name: "Alan adı bağla" })).toHaveAttribute("href", "/clientarea/domains/connect?deployment=dep-1");
});

async function toSettings(page: Page) {
  await page.goto("/clientarea/deployments/new");
  await page.locator("input[type=url]").fill("https://github.com/example/my-shop");
  await page.getByRole("button", { name: "Devam et" }).click();
  await expect(page.getByTestId("step-heading")).toHaveText("Ayarlar");
}

test("new deployment: default account domain shows the address; untouched sends no accountSubdomain", async ({ page, baseURL }) => {
  const seen = await mock(page, baseURL!, { autoAssign: true });
  await toSettings(page);
  const row = page.getByTestId("account-subdomain-row");
  await expect(row.getByTestId("new-subdomain-preview")).toHaveText("my-shop.ajans.com");
  await page.getByRole("button", { name: "Devam et" }).click();
  await expect(page.getByTestId("review-summary")).toContainText("my-shop.ajans.com");
  await page.getByRole("button", { name: "Dağıtımı oluştur" }).click();
  await expect.poll(() => seen.deploy.length).toBe(1);
  expect("accountSubdomain" in seen.deploy[0]).toBe(false);
});

test("new deployment: edited label is sent, opt-out sends null", async ({ page, baseURL }) => {
  const seen = await mock(page, baseURL!, { autoAssign: true });
  await toSettings(page);
  await page.getByTestId("account-subdomain-row").getByLabel("Alt alan adı").fill("musteri1");
  await expect(page.getByTestId("new-subdomain-preview")).toHaveText("musteri1.ajans.com");
  await page.getByRole("button", { name: "Devam et" }).click();
  await page.getByRole("button", { name: "Dağıtımı oluştur" }).click();
  await expect.poll(() => seen.deploy.length).toBe(1);
  expect(seen.deploy[0].accountSubdomain).toEqual({ label: "musteri1" });

  await page.goto("/clientarea/deployments/new");
  await page.locator("input[type=url]").fill("https://github.com/example/my-shop");
  await page.getByRole("button", { name: "Devam et" }).click();
  await page.getByRole("checkbox", { name: "Bu adreste yayınla" }).uncheck();
  await page.getByRole("button", { name: "Devam et" }).click();
  await page.getByRole("button", { name: "Dağıtımı oluştur" }).click();
  await expect.poll(() => seen.deploy.length).toBe(2);
  expect(seen.deploy[1].accountSubdomain).toBeNull();
});

test("new deployment: verified domain without a default shows an unchecked opt-in row and sends nothing untouched", async ({ page, baseURL }) => {
  const seen = await mock(page, baseURL!, { autoAssign: false });
  await toSettings(page);
  const row = page.getByTestId("account-subdomain-row");
  await expect(row).toBeVisible();
  await expect(row.getByRole("checkbox")).not.toBeChecked();
  await page.getByRole("button", { name: "Devam et" }).click();
  await page.getByRole("button", { name: "Dağıtımı oluştur" }).click();
  await expect.poll(() => seen.deploy.length).toBe(1);
  expect("accountSubdomain" in seen.deploy[0]).toBe(false);
});

test("new deployment: opting in without a default sends the explicit domain", async ({ page, baseURL }) => {
  const seen = await mock(page, baseURL!, { autoAssign: false });
  await toSettings(page);
  await page.getByTestId("account-subdomain-row").getByRole("checkbox").check();
  await expect(page.getByTestId("new-subdomain-preview")).toHaveText("my-shop.ajans.com");
  await page.getByRole("button", { name: "Devam et" }).click();
  await page.getByRole("button", { name: "Dağıtımı oluştur" }).click();
  await expect.poll(() => seen.deploy.length).toBe(1);
  expect(seen.deploy[0].accountSubdomain).toEqual({ domain: "ajans.com" });
});

test("new deployment: several verified domains show a select with the default preselected; the choice is previewed and sent", async ({ page, baseURL }) => {
  const seen = await mock(page, baseURL!, { autoAssign: true, second: true });
  await toSettings(page);
  const row = page.getByTestId("account-subdomain-row");
  const select = row.getByRole("combobox", { name: "Alan adı" });
  await expect(select).toHaveValue("acc-1");
  await expect(select.locator("option")).toHaveText([".ajans.com", ".studio.com"]);
  expect((await select.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await expect(page.getByTestId("new-subdomain-preview")).toHaveText("my-shop.ajans.com");

  await select.selectOption("acc-4");
  await expect(page.getByTestId("new-subdomain-preview")).toHaveText("my-shop.studio.com");
  await page.getByRole("button", { name: "Devam et" }).click();
  await expect(page.getByTestId("review-summary")).toContainText("my-shop.studio.com");
  await page.getByRole("button", { name: "Dağıtımı oluştur" }).click();
  await expect.poll(() => seen.deploy.length).toBe(1);
  expect(seen.deploy[0].accountSubdomain).toEqual({ domain: "studio.com" });
});

test("new deployment: a single verified domain keeps the static suffix (no select)", async ({ page, baseURL }) => {
  await mock(page, baseURL!, { autoAssign: true });
  await toSettings(page);
  await expect(page.getByTestId("account-subdomain-row").getByRole("combobox")).toHaveCount(0);
});

test("connect wizard project mode shows only the project list; step indicator adapts to mode", async ({ page, baseURL }) => {
  await mock(page, baseURL!);
  await page.goto("/clientarea/domains/connect");
  await expect(page.getByText("Nasıl bağlamak istersiniz?")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Hangi projeye bağlanacak?" })).toBeVisible();
  await expect(page.locator("[aria-current=step]")).toContainText("Proje");
  await page.getByRole("radio", { name: /Tüm projelerim için kullan/ }).click();
  await expect(page.getByRole("navigation", { name: "Adımlar" }).locator("li")).toHaveText([/Alan adı/, /DNS kayıtları/, /Hazır/]);
  await page.getByRole("radio", { name: /Tek bir projeye bağla/ }).click();
  await expect(page).not.toHaveURL(/mode=all/);
  await expect(page.getByRole("heading", { name: "Hangi projeye bağlanacak?" })).toBeVisible();
});

test("inherited ownership shows a note instead of a TXT record in the per-project wizard", async ({ page, baseURL }) => {
  await mock(page, baseURL!);
  await page.goto("/clientarea/domains/connect?deployment=dep-1");
  await page.getByLabel("Alan adı", { exact: true }).fill("shop.ajans.com");
  await page.getByRole("button", { name: "DNS kayıtlarını hazırla" }).click();
  await expect(page.getByText("Sahiplik ajans.com hesap alan adınızdan devralındı; TXT kaydı gerekmez.")).toBeVisible();
  await expect(page.getByText("null")).toHaveCount(0);
});

test("connect wizard: choosing a base subdomain previews the address and sends baseLabel", async ({ page, baseURL }) => {
  const seen = await mock(page, baseURL!);
  await page.goto("/clientarea/domains/connect?mode=all");
  await page.getByLabel("Alan adı", { exact: true }).fill("kurum.com");
  const placement = page.getByTestId("base-placement");
  await expect(placement.getByRole("radio", { name: /Doğrudan alan adının altında/ })).toBeChecked();
  await expect(placement).toContainText("musteri1.kurum.com");
  await placement.getByRole("radio", { name: /Bir alt alan adının altında/ }).click();
  const base = placement.getByLabel("Taban alt alan adı");
  await base.fill("www");
  await expect(placement.getByText("\"www\" olamaz")).toBeVisible();
  await expect(page.getByRole("button", { name: "DNS kayıtlarını hazırla" })).toBeDisabled();
  await base.fill("Apps");
  await expect(placement.getByText("Projeleriniz musteri1.apps.kurum.com gibi")).toBeVisible();
  await expect(placement).toContainText("*.apps.kurum.com");
  await page.getByRole("button", { name: "DNS kayıtlarını hazırla" }).click();
  expect(seen.create).toEqual([{ domain: "kurum.com", baseLabel: "apps" }]);
  const table = page.getByRole("table", { name: "DNS kayıtları" });
  await expect(table).toContainText("_deployvera.kurum.com");
  await expect(table).toContainText("*.apps.kurum.com");
});

test("account domain card shows the base pattern and edits it with a note that projects stay", async ({ page, baseURL }) => {
  const seen = await mock(page, baseURL!, { base: true });
  await page.goto("/clientarea/domains");
  const card = page.getByTestId("account-domain").filter({ hasText: "ajans.com" }).first();
  await expect(card.getByTestId("base-label-pattern")).toHaveText("proje-adi.apps.ajans.com");
  await expect(card.getByRole("table", { name: "DNS kayıtları" })).toContainText("*.apps.ajans.com");
  await card.getByRole("button", { name: "Düzenle" }).click();
  const form = card.getByTestId("base-label-form");
  await expect(form.getByLabel("Taban alt alan adı")).toHaveValue("apps");
  await expect(form).toContainText("Mevcut projeler şu anki adreslerinde kalır");
  await form.getByLabel("Taban alt alan adı").fill("sites");
  await form.getByRole("button", { name: "Kaydet" }).click();
  await expect.poll(() => seen.patch).toEqual([{ baseLabel: "sites" }]);
  await expect(card.getByTestId("base-label-pattern")).toHaveText("proje-adi.sites.ajans.com");
  await expect(card.getByRole("table", { name: "DNS kayıtları" })).toContainText("*.sites.ajans.com");
  await card.getByRole("button", { name: "Düzenle" }).click();
  await card.getByRole("radio", { name: /Doğrudan alan adının altında/ }).click();
  await card.getByRole("button", { name: "Kaydet" }).click();
  await expect.poll(() => seen.patch.at(-1)).toEqual({ baseLabel: null });
  await expect(card.getByTestId("base-label-pattern")).toHaveText("proje-adi.ajans.com");
});

test("quick-assign and new-project rows show the full base suffix", async ({ page, baseURL }) => {
  const seen = await mock(page, baseURL!, { base: true, autoAssign: true });
  await page.goto("/clientarea/domains");
  const row = page.getByTestId("account-quick-row");
  await expect(row.getByTestId("subdomain-preview")).toHaveText("shop-api.apps.ajans.com");
  await expect(row).toContainText(".apps.ajans.com");
  await row.getByRole("button", { name: "Bağla" }).click();
  await expect.poll(() => seen.assign).toEqual([{ id: "acc-1", body: { deploymentId: "dep-1", label: "shop-api" } }]);

  await toSettings(page);
  const newRow = page.getByTestId("account-subdomain-row");
  await expect(newRow.getByTestId("new-subdomain-preview")).toHaveText("my-shop.apps.ajans.com");
  await expect(newRow).toContainText(".apps.ajans.com");
  await page.getByRole("button", { name: "Devam et" }).click();
  await expect(page.getByTestId("review-summary")).toContainText("my-shop.apps.ajans.com");
});
