import { test, expect } from "@playwright/test";

test.use({ bypassCSP: true, reducedMotion: "reduce", viewport: { width: 1280, height: 900 } });

test("a configured running database shows 'Şimdi yedekle' and calls the run endpoint", async ({ page, baseURL }) => {
  const user = { id: "fixture-user", email: "fixture@example.invalid", role: "user", name: "Fixture", status: "ACTIVE", email_verified: true };
  let runs = 0;
  await page.context().addCookies([{ name: "deployvera_user", value: encodeURIComponent(JSON.stringify(user)), url: baseURL! }]);
  await page.addInitScript(() => { localStorage.setItem("deployvera_measurement_consent", "rejected"); localStorage.setItem("deployvera:panel-tour:v3", "done"); });
  await page.route((u) => u.pathname.startsWith("/api/"), async (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path.endsWith("/refresh-token")) return route.fulfill({ json: { user, token: "fixture-token", expiresInSeconds: 3600 } });
    if (path.endsWith("/me")) return route.fulfill({ json: { user } });
    if (path.endsWith("/backups/run")) { runs++; expect(route.request().method()).toBe("POST"); return route.fulfill({ status: 202, json: { status: "ok", backup: { started: true, scheduleId: "s1" } } }); }
    if (path.endsWith("/fixture-pg/backups")) return route.fulfill({ json: { status: "ok", engine: "POSTGRESQL", supported: true, state: "ok", lastSuccessAt: "2026-12-20T03:00:00Z", lastSuccessSizeBytes: 1000, policy: { frequency: "daily", onServerCount: 7, offsite: { enabled: false, retentionDays: 7 }, retentionDays: 7 }, backups: [], schedules: [], executions: [] } });
    if (path.endsWith("/managed-databases")) return route.fulfill({ json: { databases: [{ id: "fixture-pg", service_id: "service", service_label: "Fixture", engine: "POSTGRESQL", name: "Example database", database_name: "app", status: "RUNNING", service_status: "ACTIVE", internal_endpoint: { host: "dv-fixture-pg", port: 5432, address: "dv-fixture-pg:5432", scope: "SERVICE" } }], quotaPerService: 3 } });
    return route.fulfill({ json: { services: [], connections: [], deployments: [], invoices: [], tickets: [] } });
  });
  await page.goto("/clientarea/databases");
  await page.getByText("Yedekler", { exact: true }).click();
  // Yeni panel kabuğunda başlık stilsiz kalıyordu: rozet başlığa yapışıyor, odak çerçevesi açıklamanın üstüne biniyordu.
  const summary = page.locator("summary").filter({ has: page.getByTestId("backup-badge") });
  const [title, badge, head, desc] = await Promise.all([
    summary.locator(".dv-section__title").boundingBox(), summary.getByTestId("backup-badge").boundingBox(),
    summary.boundingBox(), page.locator("details:has([data-testid=backup-badge]) > .dv-section__desc").boundingBox(),
  ]);
  expect(badge!.x - (title!.x + title!.width)).toBeGreaterThanOrEqual(8);
  expect(desc!.y).toBeGreaterThanOrEqual(head!.y + head!.height + 6);
  await summary.press("Tab"); await page.keyboard.press("Shift+Tab");
  await page.screenshot({ path: "test-results/yedek-basligi.png" });
  await page.getByTestId("backup-now").click();
  await expect(page.getByText("Yedek başlatıldı.")).toBeVisible();
  expect(runs).toBe(1);
});
