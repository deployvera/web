// Blog body screenshots: drives our own panel with mock API data and writes
// public/content/blog/shots/<name>-<lang>.webp. No real account or project is involved.
// Run: `MEMORIAL_MODE=off npx react-router dev --port 5199 --host 127.0.0.1`, then
// `node scripts/export-blog-shots.mjs` (needs the `cwebp` CLI).
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { chromium } from "@playwright/test";

const BASE = process.env.E2E_BASE_URL ?? "http://127.0.0.1:5199";
const OUT = "public/content/blog/shots/";
const REPO = "https://github.com/example/my-shop";

const user = { id: "fixture-user", email: "fixture@example.invalid", name: "Fixture", surname: "User", role: "user", status: "ACTIVE", email_verified: true };
const service = { id: "fixture-service", plan_id: "container-basic", plan_kind: "CONTAINER", status: "ACTIVE", plan_name: "Studio", max_deployments: 3, app_quota: 3, deployment_count: 0 };
const detection = {
  rootFiles: [], dockerfile: true, dockerCompose: false, packageJson: true, composer: false, python: false, staticIndex: false, staticSite: false,
  recommended: "dockerfile", composeIgnored: false, publishDirectoryHint: null, versionHints: { node: null, python: null, php: null }, portHint: 3000, portSource: "dockerfile",
};
const inspection = { manifestFound: true, packageName: "my-shop", startScript: "node server.js", suggestedStartCommand: null, warning: null, detection };
// A Vite frontend detected as a static site.
const staticInspection = {
  manifestFound: true, packageName: "my-site", startScript: null, suggestedStartCommand: null, warning: null,
  detection: { ...detection, dockerfile: false, staticSite: true, recommended: "static", publishDirectoryHint: "/dist", versionHints: { node: "22", python: null, php: null }, portHint: null, portSource: null },
};
const deployment = { id: "fixture-build", name: "my-shop", service_id: "fixture-service", repo_url: REPO, branch: "main", port: 3000, status: "BUILDING", exposure: "PUBLIC", domain: "https://my-shop.apps.example.test", service_status: "ACTIVE", created_at: "2026-12-01" };

const LOG = [
  "Starting deployment of example/my-shop:main to localhost.",
  "#6 [2/5] COPY package*.json ./",
  "#7 [3/5] RUN npm ci --omit=dev",
  "#8 [4/5] COPY . .",
  "#9 exporting to image",
];
const builds = {
  running: { status: "in_progress", log: LOG.slice(0, 3).join("\n"), finishedAt: null, durationSeconds: null, failureDiagnosis: null },
  port: { status: "failed", log: [...LOG, "listening on http://127.0.0.1:3000", "New container is not healthy, rolling back to the old container."].join("\n"), finishedAt: "2026-12-01T10:01:00Z", durationSeconds: 60, failureDiagnosis: { code: "port", confidence: "detected" } },
};

async function open(browser, lang, build, inspected = inspection) {
  const context = await browser.newContext({ viewport: { width: 430, height: 1400 }, deviceScaleFactor: 2, colorScheme: "dark", reducedMotion: "reduce", bypassCSP: true, baseURL: BASE });
  await context.addCookies([
    { name: "deployvera_user", value: encodeURIComponent(JSON.stringify(user)), url: BASE },
    { name: "deployvera_lang", value: lang, url: BASE },
  ]);
  const page = await context.newPage();
  await page.addInitScript(() => { localStorage.setItem("deployvera:panel-tour:v3", "done"); localStorage.setItem("deployvera_measurement_consent", "rejected"); });
  await page.route((u) => u.pathname.startsWith("/api/"), (route) => {
    const p = new URL(route.request().url()).pathname;
    if (p.endsWith("/refresh-token")) return route.fulfill({ json: { user, token: "fixture", expiresInSeconds: 3600 } });
    if (p.endsWith("/me")) return route.fulfill({ json: { user } });
    if (p.endsWith("/deployments/repository-branches")) return route.fulfill({ json: { branches: ["main"] } });
    if (p.endsWith("/deployments/inspect-repository")) return route.fulfill({ json: { inspection: inspected } });
    if (p.endsWith("/account/reauth")) return route.fulfill({ json: { token: "fixture-reauth", expiresInSeconds: 300, mfaRequired: false } });
    if (build) {
      const full = { id: "fixture-job", commit: "123abcd", startedAt: "2026-12-01T10:00:00Z", trigger: "MANUAL", ...build };
      if (p.endsWith("/builds/fixture-job")) return route.fulfill({ json: { build: full } });
      if (p.endsWith("/builds")) return route.fulfill({ json: { builds: [{ ...full, log: undefined }] } });
      if (p.endsWith("/build-settings")) return route.fulfill({ json: { settings: { buildPack: "dockerfile", port: 3000, baseDirectory: "/" } } });
      if (p.endsWith("/fixture-build") || p.endsWith("/fixture-build/sync")) return route.fulfill({ json: { deployment } });
    }
    return route.fulfill({ json: { services: [service], deployments: build ? [deployment] : [], github: { configured: false, connected: false }, gitlab: { configured: false, connected: false }, gitea: { connectorAllowed: false }, items: [], sessions: [], builds: [], commits: [], domains: [], databases: [], envs: [], events: [], invoices: [], tickets: [], connections: [], options: [], quota: { used: 0, limit: 3 }, settings: {} } });
  });
  return page;
}

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "blog-shots-"));
fs.mkdirSync(OUT, { recursive: true });

async function shot(locator, name) {
  await locator.page().evaluate(() => document.fonts.ready);
  // Fixed bars (mobile tab bar, chat launcher) must not cover the cropped element.
  await locator.page().addStyleTag({ content: "*{caret-color:transparent!important}" });
  await locator.page().evaluate(() => { for (const el of document.querySelectorAll("body *")) if (["fixed", "sticky"].includes(getComputedStyle(el).position)) el.style.display = "none"; });
  const png = path.join(tmp, `${name}.png`);
  await locator.screenshot({ path: png, animations: "disabled" });
  const out = `${OUT}${name}.webp`;
  execFileSync("cwebp", ["-q", "82", "-m", "6", "-quiet", png, "-o", out]);
  const head = fs.readFileSync(png);
  console.log(name, head.readUInt32BE(16), head.readUInt32BE(20), `${(fs.statSync(out).size / 1024).toFixed(1)}KB`);
}

const browser = await chromium.launch();
for (const lang of ["tr", "en", "de", "fr", "zh"]) {
  // Wizard: settings (detection card) and review.
  let page = await open(browser, lang);
  await page.goto("/clientarea/deployments/new");
  await page.locator("input[type=url]").fill(REPO);
  await page.locator('option[value="main"]').waitFor({ state: "attached" });
  await page.locator("input[type=url]").press("Enter");
  const card = page.getByTestId("detection-card");
  await card.waitFor();
  await shot(page.locator("form").filter({ has: card }), `wizard-settings-${lang}`);
  await page.context().close();

  page = await open(browser, lang);
  await page.goto("/clientarea/deployments/new");
  await page.locator("input[type=url]").fill(REPO);
  await page.locator('option[value="main"]').waitFor({ state: "attached" });
  await page.locator("input[type=url]").press("Enter");
  await page.getByTestId("advanced-settings").locator("summary").click();
  await shot(page.getByTestId("advanced-settings"), `wizard-advanced-${lang}`);
  await page.context().close();

  page = await open(browser, lang);
  await page.goto("/clientarea/deployments/new");
  await page.locator("input[type=url]").fill(REPO);
  await page.locator('option[value="main"]').waitFor({ state: "attached" });
  await page.locator("input[type=url]").press("Enter");
  await page.getByTestId("detection-card").waitFor();
  await page.locator("form button[type=submit]").click();
  await shot(page.getByTestId("review-summary"), `wizard-review-${lang}`);
  await page.context().close();

  // Static site: the settings step, and the publish folder with a build-time variable.
  page = await open(browser, lang, undefined, staticInspection);
  await page.goto("/clientarea/deployments/new");
  await page.locator("input[type=url]").fill("https://github.com/example/my-site");
  await page.locator('option[value="main"]').waitFor({ state: "attached" });
  await page.locator("input[type=url]").press("Enter");
  await page.getByTestId("detection-card").waitFor();
  await shot(page.getByTestId("detection-card"), `static-settings-${lang}`);
  await page.getByTestId("advanced-settings").locator("summary").click();
  await page.getByTestId("advanced-settings").locator("textarea").fill("VITE_API_URL=https://api.example.test");
  await shot(page.locator('section:has(> div input[placeholder="/dist"]), section:has(> label input[placeholder="/dist"])').first(), `static-publish-${lang}`);
  await shot(page.getByTestId("advanced-settings").locator("textarea").locator("xpath=../.."), `static-env-${lang}`);
  await page.context().close();

  // Build log: a running build and a build that failed the port check.
  for (const [kind, build] of Object.entries(builds)) {
    page = await open(browser, lang, build);
    await page.goto("/clientarea/deployments/fixture-build#tab=activity");
    const row = page.getByRole("button", { name: /123abcd/ }).first();
    await row.click();
    const password = page.locator("input[type=password]").first();
    await password.fill("fixture-password");
    await password.press("Enter");
    await password.waitFor({ state: "detached" });
    if ((await row.getAttribute("aria-expanded")) !== "true") await row.click();
    const progress = page.locator("li[aria-current=step]").first();
    await progress.waitFor();
    await shot(page.locator("section[aria-label]").filter({ has: page.locator(".bp-fill") }).first(), `build-${kind}-${lang}`);
    await page.context().close();
  }
}
await browser.close();
fs.rmSync(tmp, { recursive: true, force: true });
