import { expect, test, type Page } from "@playwright/test";

test.use({ bypassCSP: true, reducedMotion: "reduce" });

const E = "\u001B";
const LOG = [
  `${E}[32mready${E}[0m ${E}[1;38;5;208mon${E}[0m ${E}[38;2;20;30;200mport 3000${E}[0m ${E}]0;title\u0007${E}[2K`,
  `${E}[41;97m FAIL ${E}[0m ${E}[33munit${E}[0m ${E}[90mdim note${E}[0m`,
  '2026-12-22T10:00:00Z INFO [api] {"user":"ada","id":42,"ok":true,"parent":null}',
  "<order id=\"7\"><total currency='TRY'>190</total></order>",
  'level=warn msg="slow query" took=120ms cached=false',
  "ERROR upstream timed out",
  '10.0.0.2 "GET /health HTTP/1.1" 200 12',
  '10.0.0.2 "POST /pay HTTP/1.1" 502 0',
  "<script>window.__pwned = 1</script>",
].join("\n");

async function openLogs(page: Page, baseURL: string) {
  const user = { id: "log-owner", email: "fixture@example.invalid", name: "Fixture", role: "user", status: "ACTIVE", email_verified: true };
  const deployment = { id: "logs-a", name: "Log app", service_id: "service", repo_url: "https://github.com/example/app", branch: "main", port: 4000, status: "LIVE", exposure: "PUBLIC", domain: "https://fixture.invalid", service_status: "ACTIVE", created_at: "2026-11-06" };
  await page.context().addCookies([{ name: "deployvera_user", value: encodeURIComponent(JSON.stringify(user)), url: baseURL }]);
  await page.addInitScript(() => { localStorage.setItem("deployvera:panel-tour:v3", "done"); localStorage.setItem("deployvera_measurement_consent", "rejected"); });
  await page.route((u) => u.pathname.startsWith("/api/"), async (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path.endsWith("/refresh-token")) return route.fulfill({ json: { user, token: "fixture-token", expiresInSeconds: 3600 } });
    if (path.endsWith("/me")) return route.fulfill({ json: { user } });
    if (path.endsWith("/account/reauth")) return route.fulfill({ json: { token: "fixture-reauth", expiresInSeconds: 300 } });
    if (path.endsWith("/logs-a/logs")) return route.fulfill({ json: { logs: LOG } });
    if (path.endsWith("/logs-a") || path.endsWith("/logs-a/sync")) return route.fulfill({ json: { deployment } });
    return route.fulfill({ json: { deployments: [], services: [], commits: [], builds: [], domains: [], items: [], databases: [], options: [], quota: { used: 0, limit: 3 }, connections: [], invoices: [], tickets: [], settings: {}, security: { latest: null } } });
  });
  await page.goto("/clientarea/deployments/logs-a#tab=activity");
  const card = page.getByTestId("container-logs");
  await card.getByRole("button").first().click();
  const dialog = page.getByRole("dialog");
  await dialog.locator("input[type=password]").fill("fixture-account-password");
  await dialog.getByRole("button", { name: "Doğrula ve devam et" }).click();
  await expect(card.locator("pre")).toContainText("upstream timed out");
  return card;
}

test("log colouring: option, persistence, plain copy and untrusted text", async ({ page, baseURL, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const card = await openLogs(page, baseURL!);
  const pre = card.locator("pre");
  const select = card.getByRole("combobox", { name: "Log renklendirme" });

  await expect(select).toHaveValue("auto");
  await expect(pre.locator(".log-key", { hasText: '"user"' })).toHaveCount(1);
  await expect(pre.locator(".log-tag").first()).toHaveText("order");
  await expect(pre.locator('span[style*="--log-ansi-2"]')).toHaveText("ready");
  await expect(pre).toContainText("<script>window.__pwned = 1</script>");
  expect(await page.evaluate(() => (window as unknown as { __pwned?: number }).__pwned)).toBeUndefined();

  // Her zaman koyu yüzey (yönetici terminalleri) açık temada da koyu paleti almalı.
  await page.evaluate(() => { document.documentElement.dataset.theme = "light"; });
  const key = pre.locator(".log-key").first();
  await expect(key).toHaveCSS("color", "rgb(26, 85, 176)");
  await pre.evaluate((el) => el.classList.add("log-dark"));
  await expect(key).toHaveCSS("color", "rgb(121, 184, 255)");
  await pre.evaluate((el) => el.classList.remove("log-dark"));

  await card.getByRole("button", { name: "Logu kopyala" }).click();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).not.toContain(E);
  expect(copied).toContain("ready on port 3000");
  expect(copied).toBe(await pre.textContent());

  await card.getByRole("searchbox").fill("upstream");
  await expect(pre.locator("mark")).toHaveText("upstream");
  await card.getByRole("searchbox").fill("");

  await select.selectOption("off");
  await expect(pre.locator("span")).toHaveCount(0);
  await page.reload();
  const again = await openLogs(page, baseURL!);
  await expect(again.getByRole("combobox", { name: "Log renklendirme" })).toHaveValue("off");
});

test("log colouring screenshots", async ({ page, baseURL }) => {
  const dir = process.env.LOG_SHOTS;
  test.skip(!dir, "set LOG_SHOTS to a directory to capture screenshots");
  const card = await openLogs(page, baseURL!);
  for (const theme of ["light", "dark"]) {
    for (const width of [375, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      await page.evaluate((value) => { document.documentElement.dataset.theme = value; }, theme);
      await card.screenshot({ path: `${dir}/customer-${theme}-${width}.png` });
    }
  }
});
