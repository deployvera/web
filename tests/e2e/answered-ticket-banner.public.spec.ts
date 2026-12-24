import { test, expect } from "@playwright/test";

test.use({ bypassCSP: true, reducedMotion: "reduce" });

const user = { id: "fixture-user", email: "owner@example.invalid", name: "Fixture", surname: "User", role: "user", status: "ACTIVE", email_verified: true };
const ticket = { id: "t-1", number: "2612-10-0001", user_id: user.id, department: "TECHNICAL", priority: "NORMAL", subject: "Alan adı bağlanmıyor", status: "WAITING_CUSTOMER", created_at: "2026-12-20T10:00:00Z", updated_at: "2026-12-21T09:00:00Z", message_count: "2" };

test("destek yanıtı bannerı gösterilir, kapatılır ve kalıcı olur", async ({ page, baseURL }) => {
  await page.context().addCookies([{ name: "deployvera_user", value: encodeURIComponent(JSON.stringify(user)), url: baseURL! }]);
  await page.addInitScript(() => {
    localStorage.setItem("deployvera:panel-tour:v3", "done");
    localStorage.setItem("deployvera_measurement_consent", "rejected");
  });
  await page.route((u) => u.pathname.startsWith("/api/"), async (route) => {
    const path = new URL(route.request().url()).pathname.replace(/^\/api/, "");
    if (path.endsWith("/refresh-token")) return route.fulfill({ json: { user, token: "fixture-token", expiresInSeconds: 3600 } });
    if (path.endsWith("/me")) return route.fulfill({ json: { user } });
    if (path === "/tickets") return route.fulfill({ json: { tickets: [ticket] } });
    return route.fulfill({ json: {} });
  });
  await page.goto("/clientarea/support");
  const banner = page.getByTestId("answered-tickets-banner");
  await expect(banner).toContainText("Destek talebinize yanıt verildi");
  await expect(banner.getByRole("link")).toHaveAttribute("href", "/clientarea/support/t-1");
  await banner.getByRole("button").click();
  await expect(banner).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole("heading").first()).toBeVisible();
  await expect(banner).toHaveCount(0);
});
