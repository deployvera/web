import { expect, test } from "@playwright/test";
import { spawn, type ChildProcess } from "node:child_process";
import net from "node:net";

let origin: string;
let server: ChildProcess;
// The production CSP allows the real API; this test substitutes a local mock API.
test.use({ bypassCSP: true });
test.beforeAll(async () => {
  const port = await new Promise<number>(resolve => {
    const socket = net.createServer();
    socket.listen(0, "127.0.0.1", () => {
      const port = (socket.address() as net.AddressInfo).port;
      socket.close(() => resolve(port));
    });
  });
  origin = `http://127.0.0.1:${port}`;
  server = spawn(process.execPath, ["node_modules/@react-router/serve/dist/cli.js", "build/server/index.js"], {
    env: { ...process.env, NODE_ENV: "production", HOST: "127.0.0.1", PORT: String(port), DEPLOYVERA_PRELAUNCH: "false", DEPLOYVERA_NOINDEX: "true" },
    stdio: "ignore",
  });
  await expect.poll(() => fetch(`${origin}/api/health`).then(r => r.status).catch(() => 0), { timeout: 15_000 }).toBe(200);
});
test.afterAll(() => { server?.kill(); });

test("guest admin requests return a real HTTP 404", async ({ request }) => {
  const response = await request.get(`${origin}/tiramisu`, {
    headers: { "Accept-Language": "tr-TR" },
    maxRedirects: 0,
  });
  expect(response.status()).toBe(404);
});

for (const authenticated of [false, true]) {
  test(`panel entry restores ${authenticated ? "an existing API session without a panel hint" : "the guest sign-in page"}`, async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem("deployvera_measurement_consent", "rejected");
      localStorage.setItem("deployvera:panel-tour:v3", "done");
    });
    const user = { id: "panel-fixture", email: "fixture@example.invalid", name: "Test", surname: "User", role: "user", email_verified: true, email_verified_at: "2026-10-01" };
    let refreshes = 0;
    await page.route(/^https?:\/\/(?:api\.deployvera\.com|(?:127\.0\.0\.1|localhost):8000)\/api\//, async route => {
      const path = new URL(route.request().url()).pathname;
      if (path.endsWith("/refresh-token")) {
        refreshes++;
        return route.fulfill(authenticated
          ? { json: { token: "fixture-access-token", expiresInSeconds: 3600, user } }
          : { status: 401, json: { code: "INVALID_REFRESH" } });
      }
      return route.fulfill({ json: { user, services: [], invoices: [], deployments: [], tickets: [] } });
    });
    await page.goto(`${origin}/login?next=%2Fclientarea`);
    if (authenticated) {
      await expect(page).toHaveURL(/\/clientarea$/);
      await expect(page.getByRole("textbox", { name: "E-posta adresi" })).toHaveCount(0);
      await expect(page.getByRole("link", { name: "DeployVera", exact: true }).first()).toHaveAttribute("href", "https://deployvera.com/");
      await expect.poll(() => page.context().cookies().then(cookies => cookies.some(cookie => cookie.name === "deployvera_user"))).toBe(true);
    } else {
      await expect(page).toHaveURL(/\/login\?next=%2Fclientarea$/);
      await expect(page.getByRole("textbox", { name: "E-posta adresi" })).toBeVisible();
      await expect(page.getByRole("button", { name: "Giriş yap", exact: true })).toBeEnabled();
    }
    expect(refreshes).toBe(1);
  });
}
