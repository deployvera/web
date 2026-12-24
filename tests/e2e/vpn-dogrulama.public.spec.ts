import { test, expect } from "@playwright/test";

test.use({ bypassCSP: true, reducedMotion: "reduce" });

const jwt = (amr: string) => `${Buffer.from(JSON.stringify({ sub: "fixture-user", amr })).toString("base64url")}.x`;

for (const [amr, asks] of [["tailscale", false], ["password", true]] as const) {
  test(`Manage ${asks ? "asks for the password on a password session" : "opens without any prompt on a VPN session"}`, async ({ page, context, baseURL }) => {
    const user = { id: "fixture-user", email: "fixture@example.invalid", role: "user", name: "Fixture", status: "ACTIVE", email_verified: true };
    let sessions = 0;
    await context.addCookies([{ name: "deployvera_user", value: encodeURIComponent(JSON.stringify(user)), url: baseURL! }]);
    await page.addInitScript(() => { localStorage.setItem("deployvera_measurement_consent", "rejected"); localStorage.setItem("deployvera:panel-tour:v3", "done"); });
    await page.route((u) => u.pathname.startsWith("/api/"), async (route) => {
      const path = new URL(route.request().url()).pathname;
      if (path.endsWith("/refresh-token")) return route.fulfill({ json: { user, token: jwt(amr), expiresInSeconds: 3600 } });
      if (path.endsWith("/me")) return route.fulfill({ json: { user } });
      if (route.request().method() === "POST" && path.includes("/fixture-pg/")) { sessions++; return route.fulfill({ json: { url: `${baseURL}/robots.txt` } }); }
      if (path.endsWith("/managed-databases")) return route.fulfill({ json: { databases: [{ id: "fixture-pg", service_id: "service", service_label: "Fixture", engine: "POSTGRESQL", name: "Example database", database_name: "app", status: "RUNNING", service_status: "ACTIVE", internal_endpoint: { host: "dv-fixture-pg", port: 5432, address: "dv-fixture-pg:5432", scope: "SERVICE" } }], quotaPerService: 3 } });
      return route.fulfill({ json: { services: [], connections: [], deployments: [], invoices: [], tickets: [] } });
    });
    await page.goto("/clientarea/databases");
    const popup = asks ? null : page.waitForEvent("popup");
    await page.getByRole("button", { name: "Yönet", exact: true }).click();
    if (asks) {
      await expect(page.getByRole("dialog")).toBeVisible();
      expect(sessions).toBe(0);
    } else {
      await (await popup!).waitForURL("**/robots.txt");
      await expect(page.getByRole("dialog")).toHaveCount(0);
      expect(sessions).toBeGreaterThan(0);
    }
  });
}
