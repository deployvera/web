import { expect, test, type Page } from "@playwright/test";

test.use({ reducedMotion: "reduce" });

const user = { id: "harman-user", email: "harman@example.invalid", name: "Ada", surname: "Lovelace", role: "user", status: "ACTIVE", email_verified: true };
const service = { id: "svc", status: "ACTIVE", plan_kind: "CONTAINER", plan_id: "container-standard", plan_name: { tr: "Standart", en: "Standard" }, app_quota: 6, unit_price: "349", currency: "TRY", label: "Hizmet" };
const deployments = [
  { id: "web", name: "Web", service_id: "svc", status: "LIVE", branch: "main", port: 3000, build_pack: "railpack", public_domain: "web.apps.example.test", auto_deploy: true, repo_url: "https://github.com/example/web", created_at: "2026-12-01T10:00:00Z" },
  { id: "api", name: "Api", service_id: "svc", status: "FAILED", branch: "main", port: 8080, last_error: "npm ERR! missing script: start", created_at: "2026-12-01T10:00:00Z" },
];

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

  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await expect(page.getByRole("navigation", { name: "Panel" }).last()).toBeVisible();

  await page.goto("/clientarea?eski=1");
  await expect(page.getByTestId("dashboard-priority")).toBeVisible();
  await page.goto("/clientarea?eski=0");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("2 projen var.");
});
