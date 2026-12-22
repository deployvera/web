import { expect, test, type Page, type Route } from "@playwright/test";

test.use({ bypassCSP: true, reducedMotion: "reduce" });

const E = "\u001B";
const A = "app-20261222-old";
const B = "app-20261222-new";
const day = (d: string, containers = [{ name: A, commit: "abc1234def", first: `${d}T01:00:00Z`, last: `${d}T02:00:00Z` }]) => ({ day: d, containers });
const DAYS = [
  day("2026-12-22", [
    { name: A, commit: "abc1234def", first: "2026-12-22T01:00:00Z", last: "2026-12-22T02:00:00Z" },
    { name: B, commit: "fed9876cba", first: "2026-12-22T03:00:00Z", last: "2026-12-22T04:00:00Z" },
  ]),
  day("2026-12-21"),
];
const line = (container: string, time: string, text: string) => ({ container, time, stream: "stdout", text });

type Handler = (route: Route, url: URL) => Promise<void> | void;

const archive: Handler = (route, url) => {
  if (url.pathname.endsWith("/log-archive")) {
    return url.searchParams.get("before")
      ? route.fulfill({ json: { status: "ok", before: null, days: [day("2026-11-01")] } })
      : route.fulfill({ json: { status: "ok", before: "2026-12-21", days: DAYS } });
  }
  const d = url.pathname.split("/").pop()!;
  if (url.searchParams.get("cursor")) return route.fulfill({ json: { status: "ok", day: d, cursor: null, lines: [line(B, `${d}T03:00:05.5Z`, "second page line")] } });
  return route.fulfill({ json: { status: "ok", day: d, cursor: d === "2026-12-22" ? "app:1:500" : null, lines: [line(A, `${d}T01:02:03.000000009Z`, `${E}[32mready${E}[0m on ${d}`)] } });
};

async function openCard(page: Page, baseURL: string, handler: Handler = archive) {
  const user = { id: "log-owner", email: "fixture@example.invalid", name: "Fixture", role: "user", status: "ACTIVE", email_verified: true };
  const deployment = { id: "logs-a", name: "Log app", service_id: "service", repo_url: "https://github.com/example/app", branch: "main", port: 4000, status: "LIVE", exposure: "PUBLIC", domain: "https://fixture.invalid", service_status: "ACTIVE", created_at: "2026-11-06" };
  const calls: string[] = [];
  let grants = 0;
  await page.context().addCookies([{ name: "deployvera_user", value: encodeURIComponent(JSON.stringify(user)), url: baseURL }]);
  await page.addInitScript(() => { localStorage.setItem("deployvera:panel-tour:v3", "done"); localStorage.setItem("deployvera_measurement_consent", "rejected"); });
  await page.route((u) => u.pathname.startsWith("/api/"), async (route) => {
    const url = new URL(route.request().url());
    const path = url.pathname;
    if (path.includes("/log-archive")) { calls.push(path + url.search); return handler(route, url); }
    if (path.endsWith("/refresh-token")) return route.fulfill({ json: { user, token: "fixture-token", expiresInSeconds: 3600 } });
    if (path.endsWith("/me")) return route.fulfill({ json: { user } });
    if (path.endsWith("/account/reauth")) return route.fulfill({ json: { token: `fixture-reauth-${++grants}`, expiresInSeconds: 300 } });
    if (path.endsWith("/logs-a/logs")) return route.fulfill({ json: { logs: "live line" } });
    if (path.endsWith("/logs-a") || path.endsWith("/logs-a/sync")) return route.fulfill({ json: { deployment } });
    return route.fulfill({ json: { deployments: [], services: [], commits: [], builds: [], domains: [], items: [], databases: [], options: [], quota: { used: 0, limit: 3 }, connections: [], invoices: [], tickets: [], settings: {}, security: { latest: null } } });
  });
  await page.goto("/clientarea/deployments/logs-a#tab=activity");
  const card = page.getByTestId("container-logs");
  await card.getByRole("button").first().click();
  const dialog = page.getByRole("dialog");
  await dialog.locator("input[type=password]").fill("fixture-account-password");
  await dialog.getByRole("button", { name: "Doğrula ve devam et" }).click();
  await expect(card.locator("pre")).toContainText("live line");
  return { card, calls };
}

const older = (page: Page) => page.getByTestId("container-logs").getByRole("button", { name: "Eski loglar" });

test("archive: opens on demand, lists days, reads, filters and pages", async ({ page, baseURL }) => {
  const { card, calls } = await openCard(page, baseURL!);
  expect(calls).toEqual([]);
  await older(page).click();

  const dayPicker = card.getByRole("combobox", { name: "Gün" });
  const pre = card.locator("pre");
  await expect(dayPicker.locator("option")).toHaveText(["22 Aralık 2026", "21 Aralık 2026"]);
  await expect(pre).toContainText("──── abc1234 ────");
  await expect(pre).toContainText("01:02:03  ready on 2026-12-22");
  await expect(pre.locator('span[style*="--log-ansi-2"]')).toHaveText("ready");

  const version = card.getByRole("combobox", { name: "Sürüm" });
  await version.selectOption(B);
  await expect(card).toContainText("Yüklenen kısımda bu sürümün satırı yok");
  await card.getByRole("button", { name: "Devamını yükle" }).click();
  await expect(pre).toContainText("──── fed9876 ────");
  await expect(pre).not.toContainText("ready");
  await version.selectOption("");
  await expect(pre).toContainText("ready");
  await expect(pre).toContainText("03:00:05  second page line");
  await expect(card.getByRole("button", { name: "Devamını yükle" })).toHaveCount(0);

  await card.getByRole("button", { name: "Daha eski günleri göster" }).click();
  await expect(dayPicker.locator("option")).toHaveCount(3);
  await dayPicker.selectOption("2026-12-21");
  await expect(pre).toContainText("ready on 2026-12-21");
  await expect(pre).not.toContainText("second page");
  await expect(card.getByRole("combobox", { name: "Sürüm" })).toHaveCount(0);

  await card.getByRole("button", { name: "Canlı" }).click();
  await expect(pre).toContainText("live line");
});

test("archive: a late answer for the previous day is ignored; remote days say so", async ({ page, baseURL }) => {
  let release!: () => void;
  const held = new Promise<void>((resolve) => { release = resolve; });
  let done = false;
  const { card } = await openCard(page, baseURL!, async (route, url) => {
    if (url.pathname.endsWith("/log-archive")) return route.fulfill({ json: { status: "ok", before: null, days: [day("2026-12-22"), day("2026-11-01")] } });
    const d = url.pathname.split("/").pop()!;
    if (d === "2026-11-01") await held;
    await route.fulfill({ json: { status: "ok", day: d, cursor: null, lines: [line(A, `${d}T01:00:00Z`, `text of ${d}`)] } });
    if (d === "2026-11-01") done = true;
  });
  await older(page).click();
  const pre = card.locator("pre");
  await expect(pre).toContainText("text of 2026-12-22");
  const dayPicker = card.getByRole("combobox", { name: "Gün" });
  await dayPicker.selectOption("2026-11-01");
  await expect(card.getByRole("status").filter({ hasText: "yedekten getiriliyor" })).toBeVisible();
  await dayPicker.selectOption("2026-12-22");
  await expect(pre).toContainText("text of 2026-12-22");
  release();
  await expect.poll(() => done).toBe(true);
  await page.waitForTimeout(300);
  await expect(pre).toContainText("text of 2026-12-22");
  await expect(pre).not.toContainText("2026-11-01");
});

test("archive: busy, retry, reauth and empty states", async ({ page, baseURL }) => {
  // Geliştirme sunucusu ilk isteği iki kez atabilir; yanıt sayaçla değil adımla değişir.
  let answer = { status: 429, json: { code: "WORKSPACE_BUSY" } as object };
  const { card } = await openCard(page, baseURL!, (route) => route.fulfill(answer));
  await older(page).click();
  await expect(card.getByRole("alert")).toContainText("Sunucu şu an meşgul");
  answer = { status: 503, json: { code: "LOG_ARCHIVE_UNAVAILABLE" } };
  await card.getByRole("button", { name: "Yeniden dene" }).click();
  await expect(card.getByRole("alert")).toContainText("Log arşivine şu an ulaşılamıyor");
  answer = { status: 404, json: { code: "DEPLOYMENT_NOT_FOUND" } };
  await card.getByRole("button", { name: "Yeniden dene" }).click();
  await expect(card.getByRole("alert")).toContainText("Bu loglar bulunamadı");
  answer = { status: 401, json: { code: "ACCOUNT_REAUTH_REQUIRED" } };
  await card.getByRole("button", { name: "Yeniden dene" }).click();
  await expect(card.getByRole("button", { name: "Yeniden doğrula" })).toBeVisible();
  answer = { status: 200, json: { status: "ok", days: [], before: null } };
  await card.getByRole("button", { name: "Yeniden doğrula" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.locator("input[type=password]").fill("fixture-account-password");
  await dialog.getByRole("button", { name: "Doğrula ve devam et" }).click();
  await expect(card).toContainText("Henüz arşivlenmiş log yok");
});

test("archive screenshots", async ({ page, baseURL }) => {
  const dir = process.env.LOG_SHOTS;
  test.skip(!dir, "set LOG_SHOTS to a directory to capture screenshots");
  const { card } = await openCard(page, baseURL!);
  await older(page).click();
  await expect(card.locator("pre")).toContainText("ready");
  for (const theme of ["light", "dark"]) {
    for (const width of [375, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      await page.evaluate((value) => { document.documentElement.dataset.theme = value; }, theme);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
      await card.screenshot({ path: `${dir}/archive-${theme}-${width}.png` });
    }
  }
});
