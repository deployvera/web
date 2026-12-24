import { expect, test, type Page } from "@playwright/test";

test.use({ reducedMotion: "reduce" });

const user = { id: "harman-user", email: "harman@example.invalid", name: "Ada", surname: "Lovelace", role: "user", status: "ACTIVE", email_verified: true };
const service = { id: "svc", status: "ACTIVE", plan_kind: "CONTAINER", plan_id: "container-standard", plan_name: { tr: "Standart", en: "Standard" }, app_quota: 6, unit_price: "349", currency: "TRY", label: "Hizmet" };
const deployments = [
  { id: "web", name: "Web", service_id: "svc", status: "LIVE", branch: "main", port: 3000, build_pack: "railpack", public_domain: "web.apps.example.test", auto_deploy: true, repo_url: "https://github.com/example/web", created_at: "2026-12-01T10:00:00Z" },
  { id: "api", name: "Api", service_id: "svc", status: "FAILED", branch: "main", port: 8080, last_error: "npm ERR! missing script: start", created_at: "2026-12-01T10:00:00Z" },
];

type Fixture = { services: unknown[]; deployments: unknown[]; extra?: (path: string) => unknown };

async function openPanel(page: Page, baseURL: string, fixture: Fixture = { services: [service], deployments }) {
  await page.context().addCookies([
    { name: "deployvera_user", value: encodeURIComponent(JSON.stringify(user)), url: baseURL },
    { name: "deployvera_lang", value: "tr", url: baseURL },
  ]);
  await page.addInitScript(() => {
    localStorage.setItem("deployvera:panel-tour:v3", "done");
    localStorage.setItem("deployvera_measurement_consent", "rejected");
  });
  await page.route((url) => url.pathname.startsWith("/api/"), (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path.endsWith("/refresh-token")) return route.fulfill({ json: { user, token: "fixture-token", expiresInSeconds: 3600 } });
    if (path.endsWith("/me")) return route.fulfill({ json: { user } });
    if (path.endsWith("/preflight")) return route.fulfill({ json: { preflight: { checkedAt: "2026-12-01T10:00:00Z", mode: "enforce", blocked: false, findings: [
      { code: "start_command_dev_replaced", severity: "fix", applied: true, message: { tr: "npm start ile yayınladık.", en: "Deployed with npm start." } },
    ] } } });
    const extra = fixture.extra?.(path);
    if (extra) return route.fulfill({ json: extra });
    return route.fulfill({ json: { services: fixture.services, deployments: fixture.deployments, invoices: [], tickets: [], items: [], databases: [] } });
  });
}

test("Harman home lists projects, opens a row with the API's fixes and keeps the classic layout one step away", async ({ page, baseURL }) => {
  await openPanel(page, baseURL!);
  await page.goto("/clientarea");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("2 projen var.");
  await expect(page.getByPlaceholder("depo adresini yapıştır…")).toBeVisible();

  const row = page.getByRole("button", { name: /^Web/ });
  await row.click();
  await expect(row).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByText("npm start ile yayınladık.")).toBeVisible();
  await page.getByRole("button", { name: "Detayları göster" }).click();
  await expect(page.locator(".hm-facts").getByText("railpack")).toBeVisible();

  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await expect(page.getByRole("navigation", { name: "Panel" }).last()).toBeVisible();

  await page.goto("/clientarea?eski=1");
  await expect(page.getByTestId("dashboard-priority")).toBeVisible();
  await page.goto("/clientarea?eski=0");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("2 projen var.");
});

test("Harman projects page groups by service, searches, shows commit details and a right rail", async ({ page, baseURL }) => {
  const personal = { ...service, id: "svc-2", label: "Kişisel", app_quota: 3 };
  const grouped = [
    { ...deployments[0], latest_build: { id: "b1", status: "finished", commit: "a1b2c3d4", commitMessage: "feat: ödeme sayfası", createdAt: "2026-12-01T10:00:00Z", startedAt: "2026-12-01T10:00:00Z", finishedAt: "2026-12-01T10:01:12Z" } },
    { ...deployments[1], service_id: "svc-2" },
  ];
  await openPanel(page, baseURL!, {
    services: [service, personal],
    deployments: grouped,
    extra: (path) => (path.endsWith("/commit-status") ? { state: "behind", latest: "ffffffff", deployed: "a1b2c3d4" } : path.endsWith("/shares") ? { shares: [] } : path.endsWith("/invoices") ? { invoices: [{ id: "inv-1", status: "UNPAID" }] } : null),
  });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/clientarea");

  await expect(page.getByRole("button", { name: /^Hizmet/ })).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByRole("button", { name: /^Kişisel/ })).toContainText("1/3 yer");
  await expect(page.getByText("a1b2c3d")).toBeVisible();
  await expect(page.getByText("feat: ödeme sayfası")).toBeVisible();

  const attention = page.getByTestId("hm-attention");
  await expect(attention.getByText("Api")).toBeVisible();
  await expect(attention.getByText("Canlı sürüm dalın gerisinde")).toBeVisible();
  await expect(attention.getByRole("link", { name: /Ödenmemiş fatura: 1/ })).toHaveAttribute("href", "/clientarea/invoices?status=unpaid");
  await expect(page.getByTestId("hm-setup")).toContainText("Ortam değişkenlerini ekle");
  await page.getByTestId("hm-setup").getByRole("button", { name: /Kapat/ }).click();
  await expect(page.getByTestId("hm-setup")).toHaveCount(0);

  await page.getByRole("searchbox", { name: "Projelerde ara" }).fill("api");
  await expect(page.getByRole("button", { name: "Web", exact: true })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Api", exact: true })).toBeVisible();
  await page.getByRole("searchbox", { name: "Projelerde ara" }).fill("");
  await page.getByRole("button", { name: /^Hizmet/ }).click();
  await expect(page.getByRole("button", { name: "Web", exact: true })).toHaveCount(0);

  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("classic-view switch asks what was missing, is optional and always switches", async ({ page, baseURL }) => {
  await openPanel(page, baseURL!);
  const sent: unknown[] = [];
  await page.route("**/api/ui-feedback", (route) => { sent.push(route.request().postDataJSON()); return route.fulfill({ status: 204 }); });
  await page.goto("/clientarea");

  const open = page.getByRole("button", { name: "Eski görünüme geç" }).first();
  await open.click();
  const dialog = page.getByRole("dialog", { name: "Yeni görünümde neyi beğenmediniz?" });
  await expect(dialog).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  expect(new URL(page.url()).search).toBe("");

  await open.click();
  await dialog.getByLabel("Yavaş").check();
  await dialog.getByLabel("Eklemek istediğiniz bir şey var mı?").fill("Menü yerleşimi");
  await dialog.getByRole("button", { name: "Gönder ve geç" }).click();
  await expect(page.getByTestId("dashboard-priority")).toBeVisible();
  expect(sent).toEqual([{ kind: "harman_to_classic", reasons: ["slow"], note: "Menü yerleşimi" }]);

  await page.goto("/clientarea?eski=0");
  await page.getByRole("button", { name: "Eski görünüme geç" }).first().click();
  await page.getByRole("button", { name: "Atla ve geç" }).click();
  await expect(page.getByTestId("dashboard-priority")).toBeVisible();
  expect(sent).toHaveLength(1);
});

test("a free account without a project can install the sample app or ask for help", async ({ page, baseURL }) => {
  const free = { ...service, plan_id: "container-free", unit_price: "0", app_quota: 1 };
  await openPanel(page, baseURL!, { services: [free], deployments: [] });
  const created: any[] = [];
  await page.route((url) => url.pathname.endsWith("/services/svc/deployments"), (route) => {
    created.push(route.request().postDataJSON());
    return created.length === 1
      ? route.fulfill({ status: 503, json: { code: "DEPLOY_ENGINE_UNAVAILABLE" } })
      : route.fulfill({ json: { deployment: { id: "dep-sample" }, buildStarted: true } });
  });
  await page.goto("/clientarea");
  await expect(page.getByRole("link", { name: "Yardım iste" })).toBeVisible();
  const install = page.getByRole("button", { name: "Örnek uygulamayı kur" });
  await install.click();
  await expect(page.locator("main").getByRole("alert")).toBeVisible();
  await install.click();
  await expect(page).toHaveURL(/\/clientarea\/deployments\/dep-sample$/);
  expect(created[1]).toMatchObject({ repoUrl: "https://github.com/deployvera/hello-deployvera", port: 3000 });
});

test("the sample app is not offered once there is a project", async ({ page, baseURL }) => {
  await openPanel(page, baseURL!);
  await page.goto("/clientarea");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("2 projen var.");
  await expect(page.getByRole("button", { name: "Örnek uygulamayı kur" })).toHaveCount(0);
});
