import { test, expect, type Page } from "@playwright/test";

test.use({ bypassCSP: true });

// --- fixtures (keep above the MARKER line: the screenshot helper reuses them) ---
const candidates = [
  { deploymentId: "dep-1", deploymentName: "Shop API", serviceId: "svc-1", dnsTarget: "abc123.deployvera.app", eligible: true, reason: null, customDomain: null },
  { deploymentId: "dep-2", deploymentName: "Old site", serviceId: "svc-1", dnsTarget: "def456.deployvera.app", eligible: true, reason: null, customDomain: "old.example.org" },
  { deploymentId: "dep-3", deploymentName: "Trial app", serviceId: "svc-2", dnsTarget: null, eligible: false, reason: "TRIAL", customDomain: null },
];
const connections = [
  {
    deploymentId: "dep-2", deploymentName: "Old site", serviceId: "svc-1", hostname: "old.example.org", includeWww: true,
    hostnames: ["old.example.org", "www.old.example.org"], dnsTarget: "def456.deployvera.app", deploymentStatus: "LIVE", registrationId: null,
  },
];
const registrations = [
  { id: "reg-1", domain: "ornek.com", status: "PENDING_PAYMENT", years: 2, currency: "TRY", total: "1200.00", invoiceId: "inv-1", expiresAt: null, deploymentId: null, failureCode: null, createdAt: "2026-11-10T10:00:00Z" },
  { id: "reg-2", domain: "aktif.net", status: "ACTIVE", years: 1, currency: "TRY", total: "600.00", invoiceId: "inv-2", expiresAt: "2027-11-10T10:00:00Z", deploymentId: "dep-2", failureCode: null, createdAt: "2026-11-01T10:00:00Z" },
  { id: "reg-3", domain: "olmadi.org", status: "FAILED", years: 1, currency: "TRY", total: "600.00", invoiceId: "inv-3", expiresAt: null, deploymentId: null, failureCode: "REGISTRAR_ERROR", createdAt: "2026-11-02T10:00:00Z" },
];
const searchResults = [
  { domain: "ornek.com", tld: "com", available: true, price: { currency: "TRY", register: "600.00", renew: "650.00", taxRate: "20" }, reason: null },
  { domain: "ornek.net", tld: "net", available: false, price: null, reason: "TAKEN" },
  { domain: "ornek.xyz", tld: "xyz", available: false, price: null, reason: "NOT_SOLD" },
];
const verification = (includeWww: boolean) => ({
  alreadyVerified: false,
  domain: "example.com",
  includeWww,
  hostnames: includeWww ? ["example.com", "www.example.com"] : ["example.com"],
  recordName: "_deployvera.example.com",
  recordType: "TXT",
  recordValue: "deployvera-verify=7f3a9c1e5b",
  expiresInSeconds: 1800,
  dnsTarget: "abc123.deployvera.app",
  records: [
    { type: "TXT", name: "_deployvera.example.com", value: "deployvera-verify=7f3a9c1e5b", purpose: "OWNERSHIP" },
    { type: "A", name: "example.com", value: "203.0.113.10", purpose: "ROUTING", note: "APEX_A_RECORD" },
    ...(includeWww ? [{ type: "CNAME", name: "www.example.com", value: "abc123.deployvera.app", purpose: "ROUTING" }] : []),
  ],
});

type Seen = { patch?: Record<string, unknown>; prepare: Record<string, unknown>[]; create?: Record<string, unknown>; createKey?: string | null; search: string[] };

async function mockClientarea(page: Page, baseURL: string, options: { registrar?: boolean; extraRegistrations?: Array<Record<string, unknown>> } = {}) {
  const user = { id: "fixture-user", email: "owner@example.invalid", name: "Fixture", surname: "User", role: "user", status: "ACTIVE", email_verified: true };
  await page.context().addCookies([{ name: "deployvera_user", value: encodeURIComponent(JSON.stringify(user)), url: baseURL }]);
  await page.addInitScript(() => {
    localStorage.setItem("deployvera:panel-tour:v3", "done");
    localStorage.setItem("deployvera_measurement_consent", "rejected");
  });
  const seen: Seen = { prepare: [], search: [] };
  await page.route((u) => u.pathname.startsWith("/api/"), async (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname.replace(/^\/api/, "");
    const method = request.method();
    const json = (body: unknown, status = 200) => route.fulfill({ status, json: body });
    if (path.endsWith("/refresh-token")) return json({ user, token: "fixture-token", expiresInSeconds: 3600 });
    if (path.endsWith("/me")) return json({ user });
    if (path === "/domains/connections" && method === "GET") return json({ connections, candidates });
    if (path === "/domains/registrar") return json(options.registrar === false ? { available: false, currency: "TRY", taxRate: 0.2, tlds: [] } : { available: true, currency: "TRY", taxRate: 0.2, tlds: [{ tld: "com", registerPrice: "600.00", renewPrice: "650.00" }] });
    if (path === "/domains/registrations" && method === "GET") return json({ registrations: [...registrations, ...(options.extraRegistrations ?? [])] });
    if (path === "/domains/registrations" && method === "POST") {
      seen.create = request.postDataJSON();
      seen.createKey = await request.headerValue("idempotency-key");
      return json({ registration: { ...registrations[0], domain: "ornek.com" }, invoiceId: "inv-new" }, 201);
    }
    if (path === "/domains/search") {
      seen.search.push(new URL(request.url()).search);
      return json({ query: "ornek", results: searchResults });
    }
    if (/^\/domains\/connections\/[^/]+\/check$/.test(path)) {
      return json({ hostname: "old.example.org", checks: [{ hostname: "old.example.org", pointsToTarget: true }, { hostname: "www.old.example.org", pointsToTarget: false }], checkedAt: "2026-11-13T09:30:00Z" });
    }
    if (/\/deployments\/[^/]+\/domain\/verification$/.test(path)) {
      const body = request.postDataJSON() as Record<string, unknown>;
      seen.prepare.push(body);
      return json({ status: "OK", verification: verification(body.includeWww === undefined ? true : body.includeWww === true) });
    }
    if (/\/deployments\/[^/]+\/domain$/.test(path) && method === "PATCH") {
      seen.patch = request.postDataJSON();
      return json({ status: "OK", deployment: { id: "dep-1", custom_domain: "example.com" } });
    }
    return json({ services: [], deployments: [], invoices: [], items: [], invoice: { id: "inv-new", status: "UNPAID" } });
  });
  return seen;
}
// MARKER

test("Domains lists connections and registrations and checks DNS", async ({ page, baseURL }) => {
  await mockClientarea(page, baseURL!);
  await page.goto("/clientarea/domains");

  const connection = page.getByTestId("domain-connection");
  await expect(connection).toContainText("old.example.org");
  await expect(connection).toContainText("+ www");
  await expect(connection.getByRole("link", { name: "Old site" })).toHaveAttribute("href", "/clientarea/deployments/dep-2");
  await expect(connection).toContainText("def456.deployvera.app");
  await expect(page.getByRole("link", { name: "Alan adı bağla" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Alan adı satın al" })).toBeVisible();

  await connection.getByRole("button", { name: "DNS'i kontrol et" }).click();
  await expect(connection).toContainText("old.example.org DeployVera'ya yönleniyor");
  await expect(connection).toContainText("www.old.example.org henüz yönlenmiyor");

  const rows = page.getByTestId("domain-registration");
  await expect(rows).toHaveCount(3);
  await expect(rows.nth(0).getByRole("link", { name: "Ödemeyi tamamla" })).toHaveAttribute("href", "/clientarea/invoices/inv-1/pay");
  await expect(rows.nth(1)).toContainText("Aktif");
  await expect(rows.nth(1).getByRole("link", { name: "Old site" })).toBeVisible();
  await expect(rows.nth(2)).toContainText("Kayıt başarısız");
  await expect(rows.nth(2).getByRole("link", { name: "Destekle iletişime geç" })).toHaveAttribute("href", "/clientarea/support");
});

test("connect wizard prepares records, toggles www and sends includeWww on PATCH", async ({ page, baseURL }) => {
  const seen = await mockClientarea(page, baseURL!);
  await page.goto("/clientarea/domains/connect");

  await expect(page.getByRole("radio", { name: /Trial app/ })).toBeDisabled();
  await expect(page.getByText("Deneme paketinde özel alan adı kullanılamaz.")).toBeVisible();
  await expect(page.locator("[aria-current=step]")).toContainText("Proje");
  await page.getByRole("radio", { name: /Shop API/ }).check();
  await page.getByRole("button", { name: "Devam" }).click();

  await expect(page.getByRole("heading", { name: "Alan adınızı yazın" })).toBeFocused();
  await expect(page.locator("[aria-current=step]")).toContainText("Alan adı");
  await page.getByLabel("Alan adı", { exact: true }).fill("example.com");
  await page.getByRole("button", { name: "DNS kayıtlarını hazırla" }).click();

  await expect(page.getByRole("heading", { name: "DNS kayıtlarını ekleyin" })).toBeFocused();
  const table = page.getByRole("table", { name: "DNS kayıtları" });
  await expect(table).toContainText("_deployvera.example.com");
  await expect(table).toContainText("203.0.113.10");
  await expect(table).toContainText("www.example.com");
  await expect(page.getByText("Kök alan adları CNAME kabul etmediği için A kaydı kullanılır.")).toBeVisible();
  await expect(page.getByTestId("dns-txt-no-quotes").first()).toContainText("tırnak işareti olmadan");
  await page.getByText("DNS paneli ipuçları").click();
  await expect(page.getByText("Cloudflare kullanıyorsanız")).toBeVisible();
  await expect(page.getByText("30 dakika geçerlidir")).toBeVisible();

  const www = page.getByRole("checkbox", { name: /www adresini de ekle/ });
  await expect(www).toBeChecked();
  await www.uncheck();
  await expect(table).not.toContainText("www.example.com");
  expect(seen.prepare.at(-1)).toMatchObject({ domain: "example.com", includeWww: false });

  await page.getByRole("button", { name: "Doğrula ve bağla" }).click();
  await expect(page.getByRole("heading", { name: "Alan adı bağlandı" })).toBeVisible();
  expect(seen.patch).toEqual({ domain: "example.com", includeWww: false });
  await expect(page.getByRole("link", { name: "Projeyi aç" })).toHaveAttribute("href", "/clientarea/deployments/dep-1");
});

test("registrar unavailable hides buying and keeps an honest coming-soon state", async ({ page, baseURL }) => {
  await mockClientarea(page, baseURL!, { registrar: false });
  await page.goto("/clientarea/domains");
  await expect(page.getByTestId("domain-connection")).toBeVisible();
  await expect(page.getByRole("link", { name: "Alan adı satın al" })).toHaveCount(0);
  await expect(page.getByText("Alan adı satın alma şu an açık değil.")).toBeVisible();

  await page.goto("/clientarea/domains/register");
  await expect(page.getByText("Yakında.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Sorgula" })).toHaveCount(0);
});

test("register searches, creates the order and goes to the invoice", async ({ page, baseURL }) => {
  const seen = await mockClientarea(page, baseURL!);
  await page.goto("/clientarea/domains/register");

  await page.getByLabel("Alan adı veya anahtar kelime").fill("ornek");
  await page.getByRole("button", { name: "Sorgula" }).click();
  await expect(page.getByRole("radio", { name: /ornek\.com/ })).toBeEnabled();
  await expect(page.getByRole("radio", { name: /ornek\.net/ })).toBeDisabled();
  await expect(page.getByText("Alınmış")).toBeVisible();
  await expect(page.getByText("Bu uzantı satışta değil")).toBeVisible();
  expect(seen.search[0]).toContain("q=ornek");
  expect(seen.search[0]).toContain("currency=TRY");

  await page.getByRole("radio", { name: /ornek\.com/ }).check();
  await page.getByLabel("Kayıt süresi").selectOption("2");
  await expect(page.getByLabel("Bir projede yayınla (isteğe bağlı)")).toHaveCount(0);
  await page.getByRole("radio", { name: /Bir projeye bağla/ }).check();
  await page.getByLabel("Bir projede yayınla (isteğe bağlı)").selectOption("dep-1");
  await expect(page.getByText("Seçtiğiniz süre için toplam tutar faturada gösterilir")).toBeVisible();

  const submit = page.getByRole("button", { name: "Fatura oluştur" });
  await expect(submit).toBeDisabled();
  await page.getByRole("checkbox", { name: /Okudum ve kabul ediyorum/ }).check();
  await submit.click();

  await expect(page).toHaveURL(/\/clientarea\/invoices\/inv-new\/pay$/);
  expect(seen.create).toMatchObject({ domain: "ornek.com", years: 2, currency: "TRY", deploymentId: "dep-1", includeWww: true, legalAcceptance: { accepted: true } });
  expect(seen.createKey).toBeTruthy();
});

test("register: three-way target, account option sends asAccountDomain (+makeDefault) and never deploymentId", async ({ page, baseURL }) => {
  const seen = await mockClientarea(page, baseURL!);
  await page.goto("/clientarea/domains/register");
  await page.getByLabel("Alan adı veya anahtar kelime").fill("ornek");
  await page.getByRole("button", { name: "Sorgula" }).click();
  await page.getByRole("radio", { name: /ornek\.com/ }).check();

  const group = page.getByTestId("register-target");
  await expect(group.getByRole("radio")).toHaveCount(3);
  await expect(group.getByRole("radio", { name: /Yalnızca satın al/ })).toBeChecked();
  await expect(group).toContainText("Önerilen");
  await expect(page.getByRole("checkbox", { name: /Yeni projeler için varsayılan yap/ })).toHaveCount(0);

  // Proje seçeneği seçili ama proje yok: gönderilemez.
  await page.getByRole("radio", { name: /Bir projeye bağla/ }).check();
  await page.getByRole("checkbox", { name: /Okudum ve kabul ediyorum/ }).check();
  await expect(page.getByRole("button", { name: "Fatura oluştur" })).toBeDisabled();

  await page.getByRole("radio", { name: /Hesap alan adım olarak kullan/ }).check();
  await expect(page.getByLabel("Bir projede yayınla (isteğe bağlı)")).toHaveCount(0);
  await page.getByRole("checkbox", { name: /Yeni projeler için varsayılan yap/ }).check();
  await page.getByRole("button", { name: "Fatura oluştur" }).click();
  await expect(page).toHaveURL(/\/clientarea\/invoices\/inv-new\/pay$/);
  expect(seen.create).toMatchObject({ domain: "ornek.com", asAccountDomain: true, makeDefault: true });
  expect("deploymentId" in seen.create!).toBe(false);
  expect("includeWww" in seen.create!).toBe(false);
});

test("register: only-buy sends neither deploymentId nor asAccountDomain", async ({ page, baseURL }) => {
  const seen = await mockClientarea(page, baseURL!);
  await page.goto("/clientarea/domains/register");
  await page.getByLabel("Alan adı veya anahtar kelime").fill("ornek");
  await page.getByRole("button", { name: "Sorgula" }).click();
  await page.getByRole("radio", { name: /ornek\.com/ }).check();
  await page.getByRole("checkbox", { name: /Okudum ve kabul ediyorum/ }).check();
  await page.getByRole("button", { name: "Fatura oluştur" }).click();
  await expect(page).toHaveURL(/\/clientarea\/invoices\/inv-new\/pay$/);
  expect("deploymentId" in seen.create!).toBe(false);
  expect("asAccountDomain" in seen.create!).toBe(false);
});

test("Domains: account-domain registration links to its card once set up, shows setting-up before", async ({ page, baseURL }) => {
  await mockClientarea(page, baseURL!, {
    extraRegistrations: [
      { id: "reg-4", domain: "ajans.com", status: "ACTIVE", years: 1, currency: "TRY", total: "600.00", invoiceId: "inv-4", expiresAt: "2027-11-10T10:00:00Z", deploymentId: null, asAccountDomain: true, makeDefault: true, accountDomainId: "acc-9", failureCode: null, createdAt: "2026-11-12T10:00:00Z" },
      { id: "reg-5", domain: "studio.com", status: "ACTIVE", years: 1, currency: "TRY", total: "600.00", invoiceId: "inv-5", expiresAt: "2027-11-10T10:00:00Z", deploymentId: null, asAccountDomain: true, makeDefault: false, accountDomainId: null, failureCode: null, createdAt: "2026-11-12T11:00:00Z" },
    ],
  });
  await page.goto("/clientarea/domains");
  const ready = page.getByTestId("domain-registration").filter({ hasText: "ajans.com" });
  await expect(ready.getByTestId("registration-account-state")).toContainText("Hesap alan adı olarak hazır");
  await expect(ready.getByRole("link", { name: "Alan adı kartını aç" })).toHaveAttribute("href", "/clientarea/domains#account-domain-acc-9");
  await expect(ready.getByRole("link", { name: "Projeye bağla" })).toHaveCount(0);
  const pending = page.getByTestId("domain-registration").filter({ hasText: "studio.com" });
  await expect(pending.getByTestId("registration-account-state")).toContainText("kuruluyor");
});

test("admin domains shows TLD prices, registrar cost and a retry for failed registrations", async ({ page, baseURL }) => {
  const user = { id: "fixture-admin", email: "admin@example.invalid", name: "Admin", surname: "User", role: "admin", status: "ACTIVE", email_verified: true };
  await page.context().addCookies([{ name: "deployvera_user", value: encodeURIComponent(JSON.stringify(user)), url: baseURL! }]);
  await page.addInitScript(() => {
    localStorage.setItem("deployvera_measurement_consent", "rejected");
    sessionStorage.setItem("deployvera_admin_unlock", JSON.stringify({ token: "fixture-unlock", expiresAt: Date.now() + 1800000, updatedAt: Date.now() }));
  });
  await page.route((u) => u.pathname.startsWith("/api/"), (route) => {
    const path = new URL(route.request().url()).pathname.replace(/^\/api/, "");
    const json = (body: unknown) => route.fulfill({ json: body });
    if (path.endsWith("/refresh-token")) return json({ user, token: "fixture-token", expiresInSeconds: 3600 });
    if (path.endsWith("/me")) return json({ user });
    if (path.endsWith("/admin/session")) return json({ unlocked: true, mfaEnabled: true });
    if (path === "/admin/domain-prices") return json({ prices: [{ tld: "com", currency: "TRY", registerPrice: "600.00", renewPrice: "650.00", active: true }], registrarAvailable: true, costs: [{ tld: "com", register: { currency: "USD", amount: 9.5 }, renew: { currency: "USD", amount: 10.5 } }], registrarError: null });
    if (path === "/admin/domain-registrations") return json({ registrations: registrations.map((item) => ({ ...item, userEmail: "customer@example.invalid", attempts: 3 })) });
    return json({});
  });
  await page.goto("/tiramisu/domains");
  await expect(page.getByRole("heading", { name: "Uzantı fiyatları" })).toBeVisible();
  const table = page.getByRole("table", { name: "Uzantı fiyatları" });
  await expect(table).toContainText(".com");
  await expect(table).toContainText("Sağlayıcı maliyeti");
  await expect(table.getByRole("button", { name: "Düzenle" })).toBeVisible();
  const regs = page.getByRole("table", { name: "Kayıtlar" });
  await expect(regs).toContainText("olmadi.org");
  await expect(regs.getByRole("button", { name: "Yeniden dene" })).toHaveCount(1);
});

test("connect wizard with ?deployment= preselects the project and skips straight to the domain step", async ({ page, baseURL }) => {
  await mockClientarea(page, baseURL!);
  await page.goto("/clientarea/domains/connect?deployment=dep-1");
  await expect(page.getByRole("heading", { name: "Alan adınızı yazın" })).toBeVisible();
  await expect(page.locator("[aria-current=step]")).toContainText("Alan adı");
  await page.getByRole("button", { name: "Geri", exact: true }).click();
  await expect(page.getByRole("radio", { name: /Shop API/ })).toBeChecked();
});
