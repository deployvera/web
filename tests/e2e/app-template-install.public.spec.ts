import { expect, test, type Page } from "@playwright/test";

test.use({ bypassCSP: true, reducedMotion: "reduce" });

const user = { id: "fixture-user", email: "tpl@example.invalid", name: "Fixture", role: "user", status: "ACTIVE", email_verified: true };
const service = { id: "svc-1", plan_kind: "CONTAINER", status: "ACTIVE", name: "Fixture" };

async function open(page: Page, baseURL: string, services: unknown[], onCreate?: (body: any) => void) {
  await page.context().addCookies([{ name: "deployvera_user", value: encodeURIComponent(JSON.stringify(user)), url: baseURL }]);
  await page.addInitScript(() => {
    localStorage.setItem("deployvera:panel-tour:v3", "done");
    localStorage.setItem("deployvera_measurement_consent", "rejected");
  });
  await page.route((u) => u.pathname.startsWith("/api/"), (route) => {
    const { pathname } = new URL(route.request().url());
    if (pathname.endsWith("/refresh-token")) return route.fulfill({ json: { user, token: "fixture-token", expiresInSeconds: 3600 } });
    if (pathname.endsWith("/me")) return route.fulfill({ json: { user } });
    if (route.request().method() === "POST" && pathname.endsWith("/deployments")) {
      onCreate?.(route.request().postDataJSON());
      return route.fulfill({ json: { deployment: { id: "dep-1" }, buildStarted: true } });
    }
    return route.fulfill({ json: { services, plans: [], deployments: [], items: [], invoices: [], tickets: [], domains: [], databases: [], settings: {} } });
  });
  await page.goto("/clientarea/order?category=apps");
}

test("Kur, uygun hizmet yokken sipariş sayfasına götürür", async ({ page, baseURL }) => {
  await open(page, baseURL!, []);
  await page.getByRole("button", { name: "Kur", exact: true }).first().click();
  await expect(page).toHaveURL((u) => u.pathname === "/clientarea/order" && u.search === "");
});

test("n8n Kur, notları ve parolayı gösterir; onaydan sonra önizleme parolasıyla dağıtır", async ({ page, baseURL }) => {
  let created: any;
  await open(page, baseURL!, [service], (body) => { created = body; });
  await page.getByRole("button", { name: "Kur", exact: true }).first().click();
  await expect(page.getByText("sahip hesabını sen oluştur")).toBeVisible();
  await expect(page.getByText("harici PostgreSQL")).toBeVisible();
  expect(created).toBeUndefined();
  await page.getByRole("button", { name: "Anladım, devam et" }).click();
  await expect(page).toHaveURL(/\/clientarea\/deployments\/dep-1/);
  expect(created.previewAuth).toMatchObject({ enabled: true, username: "preview" });
  expect(created.previewAuth.password.length).toBeGreaterThanOrEqual(12);
  expect(created.port).toBe(5678);
});
