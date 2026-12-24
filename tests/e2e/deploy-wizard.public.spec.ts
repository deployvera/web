import { expect, test, type Page } from "@playwright/test";

test.use({ bypassCSP: true, reducedMotion: "reduce" });

const user = { id: "fixture-user", email: "fixture@example.invalid", name: "Fixture", surname: "User", role: "user", status: "ACTIVE", email_verified: true };
const service = { id: "fixture-service", plan_id: "container-basic", plan_kind: "CONTAINER", status: "ACTIVE", plan_name: "Starter", max_deployments: 3, app_quota: 3, deployment_count: 0 };
const REPO = "https://github.com/example/my-shop";

const detection = (overrides: Record<string, unknown> = {}) => ({
  rootFiles: [], dockerfile: false, dockerCompose: false, packageJson: false, composer: false, python: false,
  staticIndex: false, staticSite: false, recommended: null, composeIgnored: false,
  publishDirectoryHint: null, versionHints: { node: null, python: null, php: null }, portHint: null, ...overrides,
});
const inspection = (detectionValue: unknown) => ({
  manifestFound: true, packageName: null, startScript: null, suggestedStartCommand: null, warning: null, detection: detectionValue,
});

type Mode = { inspect?: "ok" | "empty" | "error"; inspection?: unknown; service?: Record<string, unknown>; gitea?: Record<string, unknown> };

/** Mocks the API for the wizard; records create bodies and inspect calls. */
async function setup(page: Page, baseURL: string, mode: Mode = {}) {
  const bodies: any[] = [];
  const state = { inspectCalls: 0 };
  await page.context().addCookies([{ name: "deployvera_user", value: encodeURIComponent(JSON.stringify(user)), url: baseURL }]);
  await page.addInitScript(() => { localStorage.setItem("deployvera:panel-tour:v3", "done"); localStorage.setItem("deployvera_measurement_consent", "rejected"); });
  await page.route((u) => u.pathname.startsWith("/api/"), (route) => {
    const path = new URL(route.request().url()).pathname;
    const method = route.request().method();
    if (path.endsWith("/refresh-token")) return route.fulfill({ json: { user, token: "fixture", expiresInSeconds: 3600 } });
    if (path.endsWith("/me")) return route.fulfill({ json: { user } });
    if (path.endsWith("/gitea/status")) return route.fulfill({ json: { gitea: mode.gitea ?? { connectorAllowed: false } } });
    if (path.endsWith("/gitea/repositories")) return route.fulfill({ json: { repositories: [{ htmlUrl: "https://git.example.test/fixture/app", fullName: "fixture/app", defaultBranch: "main", private: false }] } });
    if (path.endsWith("/deployments/repository-branches")) return route.fulfill({ json: { branches: ["main", "develop"] } });
    if (path.endsWith("/deployments/inspect-repository")) {
      state.inspectCalls += 1;
      if (mode.inspect === "error") return route.fulfill({ status: 500, json: { code: "INTERNAL" } });
      if (mode.inspect === "empty") return route.fulfill({ json: {} });
      return route.fulfill({ json: { inspection: mode.inspection } });
    }
    if (path === "/api/services/fixture-service/deployments" && method === "POST") {
      bodies.push(route.request().postDataJSON());
      return route.fulfill({ status: 201, json: { deployment: { id: "created-app" } } });
    }
    return route.fulfill({ json: { services: [{ ...service, ...mode.service }], deployments: [], github: { configured: false, connected: false }, gitlab: { configured: false, connected: false }, items: [], sessions: [], builds: [], envs: [], events: [] } });
  });
  return { bodies, state };
}

const heading = (page: Page) => page.getByTestId("step-heading");
const next = (page: Page) => page.getByRole("button", { name: "Devam et" });
const back = (page: Page) => page.getByRole("button", { name: "Geri", exact: true });
const deploy = (page: Page) => page.getByRole("button", { name: "Dağıtımı oluştur" });

async function toSettings(page: Page) {
  await page.goto("/clientarea/deployments/new");
  await page.locator("input[type=url]").fill(REPO);
  await next(page).click();
  await expect(heading(page)).toHaveText("Ayarlar");
}

test("happy path: Dockerfile repository goes through three steps and posts the detected settings", async ({ page, baseURL }) => {
  const { bodies } = await setup(page, baseURL!, { inspection: inspection(detection({ dockerfile: true, recommended: "dockerfile", portHint: 8080 })) });
  await page.goto("/clientarea/deployments/new");

  await expect(heading(page)).toHaveText("Projeniz nerede?");
  await expect(page.locator('[aria-current="step"]')).toContainText("Depo");
  await expect(next(page)).toBeDisabled();
  await page.locator("input[type=url]").fill(REPO);
  await expect(page.getByRole("combobox").filter({ has: page.locator('option[value="develop"]') })).toHaveValue("main");
  await next(page).click();

  await expect(heading(page)).toHaveText("Ayarlar");
  await expect(heading(page)).toBeFocused();
  await expect(page.locator('[aria-current="step"]')).toContainText("Ayarlar");
  await expect(page.getByTestId("detection-card")).toContainText("Projenizi bulduk");
  await expect(page.getByTestId("detection-card")).toContainText("Dockerfile bulundu → projenizi kendi Dockerfile'ınızla derleyeceğiz.");
  await expect(page.getByTestId("selected-method")).toHaveText("Dockerfile");
  await expect(page.getByLabel("Uygulama adı")).toHaveValue("my-shop");
  await expect(page.getByLabel("Servis portu")).toHaveValue("8080");
  await expect(page.getByTestId("advanced-settings")).not.toHaveAttribute("open", "");
  await next(page).click();

  await expect(heading(page)).toHaveText("Gözden geçirin ve dağıtın");
  const summary = page.getByTestId("review-summary");
  await expect(summary).toContainText(REPO);
  await expect(summary).toContainText("my-shop");
  await expect(summary).toContainText("Dockerfile");
  await expect(summary).toContainText("8080");
  await expect(page.getByText("Gelişmiş ayarların hepsi varsayılan.")).toBeVisible();
  await deploy(page).click();

  await expect.poll(() => bodies.length).toBe(1);
  expect(bodies[0]).toEqual({
    envVars: [], repoUrl: REPO, source: "public", branch: "main", name: "my-shop", buildPack: "dockerfile",
    nodeVersion: undefined, exposure: "PUBLIC", port: 8080, isStatic: false,
  });
  await expect(page).toHaveURL(/\/clientarea\/deployments\/created-app\?deploy=1$/);
});

test("static detection preselects a static site and posts port 80 with the hinted folder", async ({ page, baseURL }) => {
  const { bodies } = await setup(page, baseURL!, { inspection: inspection(detection({ packageJson: true, staticSite: true, recommended: "static", publishDirectoryHint: "/build", versionHints: { node: "22", python: null, php: null } })) });
  await toSettings(page);
  await expect(page.getByTestId("detection-card")).toContainText("Statik site bulundu → statik site olarak yayınlanacak.");
  await expect(page.getByTestId("selected-method")).toHaveText("Statik site");
  await expect(page.getByTestId("detection-card")).toContainText("/build");
  await expect(page.getByLabel("Servis portu")).toHaveCount(0);
  await next(page).click();
  await deploy(page).click();
  await expect.poll(() => bodies.length).toBe(1);
  expect(bodies[0]).toMatchObject({ buildPack: "railpack", isStatic: true, port: 80, publishDirectory: "/build", nodeVersion: "22" });
  expect(bodies[0].phpVersion).toBeUndefined();
  expect(bodies[0].startCommand).toBeUndefined();
});

// Public repositories may publish "/" (commit 531fa04); the root limitation stays for other sources (unit-tested in publish-directory.test.mjs).
test("plain index.html at the root of a public repository is published from / without a root warning", async ({ page, baseURL }) => {
  const { bodies } = await setup(page, baseURL!, { inspection: inspection(detection({ staticIndex: true, staticSite: true, recommended: "static" })) });
  await toSettings(page);
  await expect(page.getByTestId("selected-method")).toHaveText("Statik site");
  await expect(page.getByTestId("detection-card").getByRole("alert")).toHaveCount(0);
  await next(page).click();
  await expect(heading(page)).toHaveText("Gözden geçirin ve dağıtın");
  await deploy(page).click();
  await expect.poll(() => bodies.length).toBe(1);
  expect(bodies[0]).toMatchObject({ isStatic: true, port: 80, publishDirectory: "/" });
});

test("compose files are called out as not run as-is and never become the method", async ({ page, baseURL }) => {
  const { bodies } = await setup(page, baseURL!, { inspection: inspection(detection({ dockerfile: true, dockerCompose: true, recommended: "dockerfile", composeIgnored: true })) });
  await toSettings(page);
  const notice = page.getByTestId("compose-notice");
  await expect(notice).toContainText("Docker Compose dosyası bulundu");
  await expect(notice).toContainText("Compose dosyalarını olduğu gibi çalıştırmaz");
  await expect(notice).toContainText("Dockerfile'ınızı kullanacağız");
  await expect(notice.getByRole("link", { name: "Compose projesini taşıma rehberi" })).toHaveAttribute("href", "/docs/tr/compose-migration");
  await expect(notice.getByRole('link', { name: 'Compose dosyanızı denetleyin' })).toHaveAttribute('href', '/tools/compose-check');
  await page.getByRole("button", { name: "Yöntemi değiştir" }).click();
  const methods = page.getByRole("group", { name: "Derleme yöntemi" });
  await expect(methods.getByRole("radio")).toHaveCount(3);
  await expect(methods.getByRole("radio", { name: /Compose/ })).toHaveCount(0);
  await next(page).click();
  await deploy(page).click();
  await expect.poll(() => bodies.length).toBe(1);
  expect(bodies[0].buildPack).toBe("dockerfile");
});

for (const mode of ["empty", "error"] as const) {
  test(`falls back to automatic detection when inspection returns ${mode === "empty" ? "nothing" : "an error"}`, async ({ page, baseURL }) => {
    const { bodies } = await setup(page, baseURL!, { inspect: mode });
    await toSettings(page);
    await expect(page.getByTestId("detection-card")).toContainText("Projenizi otomatik olarak algılayamadık; otomatik derleme algılamasını kullanacağız.");
    await expect(page.getByTestId("selected-method")).toHaveText("Otomatik algıla (Railpack)");
    await expect(page.getByTestId("compose-notice")).toHaveCount(0);
    await next(page).click();
    await deploy(page).click();
    await expect.poll(() => bodies.length).toBe(1);
    expect(bodies[0]).toMatchObject({ buildPack: "railpack", isStatic: false, port: 3000, nodeVersion: "auto", pythonVersion: "auto" });
    expect(bodies[0].phpVersion).toBeUndefined();
  });
}

test("detection without the new field (older API) still lets the user continue", async ({ page, baseURL }) => {
  await setup(page, baseURL!, { inspection: { manifestFound: true, packageName: "x", startScript: "node server.js", suggestedStartCommand: "npm run start", warning: null } });
  await toSettings(page);
  await expect(page.getByTestId("detection-card")).toContainText("Projenizi otomatik olarak algılayamadık");
  await expect(page.getByTestId("startup-notes")).toContainText("scripts.start bulundu");
});

test("a missing start script is not a question: the panel says we will pick the command at build time", async ({ page, baseURL }) => {
  await setup(page, baseURL!, { inspection: { manifestFound: true, packageName: "x", startScript: null, suggestedStartCommand: null, warning: "missing_start" } });
  await toSettings(page);
  const note = page.getByTestId("startup-notes");
  await expect(note).toContainText("otomatik seçeceğiz");
  await expect(note.getByRole("button")).toHaveCount(0);
});

test("Back keeps what was entered and does not inspect the same repository twice", async ({ page, baseURL }) => {
  const { state } = await setup(page, baseURL!, { inspection: inspection(detection({ packageJson: true, recommended: "nixpacks" })) });
  await toSettings(page);
  await page.getByLabel("Uygulama adı").fill("benim-uygulamam");
  await page.getByLabel("Servis portu").fill("4000");
  await back(page).click();
  await expect(heading(page)).toHaveText("Projeniz nerede?");
  await expect(heading(page)).toBeFocused();
  await expect(page.locator("input[type=url]")).toHaveValue(REPO);
  await next(page).click();
  await expect(heading(page)).toHaveText("Ayarlar");
  await expect(page.getByLabel("Uygulama adı")).toHaveValue("benim-uygulamam");
  await expect(page.getByLabel("Servis portu")).toHaveValue("4000");
  expect(state.inspectCalls).toBe(1);
  await next(page).click();
  await page.getByRole("navigation", { name: "Dağıtım oluşturma adımları" }).getByRole("button", { name: /Ayarlar/ }).click();
  await expect(heading(page)).toHaveText("Ayarlar");
  await expect(page.getByLabel("Uygulama adı")).toHaveValue("benim-uygulamam");
});

test("Advanced settings start collapsed and their values still reach the payload without leaking env values in the review", async ({ page, baseURL }) => {
  const { bodies } = await setup(page, baseURL!, { inspection: inspection(detection({ packageJson: true, recommended: "nixpacks" })) });
  await toSettings(page);
  const advanced = page.getByTestId("advanced-settings");
  await expect(advanced).not.toHaveAttribute("open", "");
  await expect(page.getByLabel("Derleme dizini")).toBeHidden();
  await page.getByText("Gelişmiş ayarlar", { exact: true }).click();
  await expect(advanced).toHaveAttribute("open", "");
  await advanced.getByLabel("Node.js", { exact: true }).selectOption("22");
  await advanced.getByLabel("Kurulum komutu").fill("npm ci");
  await advanced.getByLabel("Başlatma komutu").fill("node server.js");
  await page.getByLabel("Derleme dizini").fill("apps/web");
  await advanced.locator("textarea").fill("API_KEY=super-secret-value\nMODE=prod");
  await next(page).click();
  const summary = page.locator("main");
  await expect(page.getByText("2 değişken (değerleri gösterilmez)")).toBeVisible();
  await expect(summary).toContainText("node server.js");
  await expect(summary).toContainText("apps/web");
  await expect(summary).not.toContainText("super-secret-value");
  await deploy(page).click();
  await expect.poll(() => bodies.length).toBe(1);
  expect(bodies[0]).toMatchObject({
    envVars: [{ key: "API_KEY", value: "super-secret-value" }, { key: "MODE", value: "prod" }],
    nodeVersion: "22", installCommand: "npm ci", startCommand: "node server.js", baseDirectory: "apps/web", buildPack: "railpack",
  });
});

test("an invalid .env line opens Advanced and blocks the review step", async ({ page, baseURL }) => {
  const { bodies } = await setup(page, baseURL!, { inspection: inspection(detection({ packageJson: true, recommended: "nixpacks" })) });
  await toSettings(page);
  await page.getByText("Gelişmiş ayarlar", { exact: true }).click();
  await page.getByTestId("advanced-settings").locator("textarea").fill("not a valid line");
  await page.getByText("Gelişmiş ayarlar", { exact: true }).click();
  await next(page).click();
  await expect(page.getByRole("alert")).toBeVisible();
  await expect(page.getByTestId("advanced-settings")).toHaveAttribute("open", "");
  await expect(heading(page)).toHaveText("Ayarlar");
  expect(bodies).toHaveLength(0);
});

test("changing the method lets the user override the detected one", async ({ page, baseURL }) => {
  const { bodies } = await setup(page, baseURL!, { inspection: inspection(detection({ dockerfile: true, recommended: "dockerfile" })) });
  await toSettings(page);
  await page.getByRole("button", { name: "Yöntemi değiştir" }).click();
  await page.getByRole("radio", { name: "Otomatik algıla (Railpack)" }).check();
  await expect(page.getByTestId("selected-method")).toHaveText("Otomatik algıla (Railpack)");
  await next(page).click();
  await deploy(page).click();
  await expect.poll(() => bodies.length).toBe(1);
  expect(bodies[0].buildPack).toBe("railpack");
  expect(bodies[0].dockerfileLocation).toBeUndefined();
});

test("all three steps fit a 375px viewport without horizontal scrolling", async ({ page, baseURL }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await setup(page, baseURL!, { inspection: inspection(detection({ dockerfile: true, dockerCompose: true, recommended: "dockerfile", composeIgnored: true })) });
  const noOverflow = () => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
  await page.goto("/clientarea/deployments/new");
  await page.locator("input[type=url]").fill(REPO);
  expect(await noOverflow()).toBe(true);
  await next(page).click();
  await expect(heading(page)).toHaveText("Ayarlar");
  await page.getByText("Gelişmiş ayarlar", { exact: true }).click();
  await page.getByRole("button", { name: "Yöntemi değiştir" }).click();
  expect(await noOverflow()).toBe(true);
  await next(page).click();
  await expect(heading(page)).toHaveText("Gözden geçirin ve dağıtın");
  expect(await noOverflow()).toBe(true);
  await expect(deploy(page)).toBeVisible();
});

test("the whole flow can be completed with the keyboard only", async ({ page, baseURL }) => {
  const { bodies } = await setup(page, baseURL!, { inspection: inspection(detection({ packageJson: true, recommended: "nixpacks" })) });
  await page.goto("/clientarea/deployments/new");
  await page.locator("input[type=url]").focus();
  await page.keyboard.type(REPO);
  await page.keyboard.press("Enter");
  await expect(heading(page)).toHaveText("Ayarlar");
  await expect(heading(page)).toBeFocused();
  await page.getByLabel("Uygulama adı").focus();
  await page.keyboard.press("Enter");
  await expect(heading(page)).toHaveText("Gözden geçirin ve dağıtın");
  await expect(heading(page)).toBeFocused();
  for (let i = 0; i < 25; i += 1) {
    if (await deploy(page).evaluate((node) => node === document.activeElement)) break;
    await page.keyboard.press("Tab");
  }
  await expect(deploy(page)).toBeFocused();
  await page.keyboard.press("Enter");
  await expect.poll(() => bodies.length).toBe(1);
  expect(bodies[0]).toMatchObject({ repoUrl: REPO, name: "my-shop", buildPack: "railpack" });
});

test("step indicator exposes the current step and finished steps are keyboard operable buttons", async ({ page, baseURL }) => {
  await setup(page, baseURL!, { inspection: inspection(detection({ packageJson: true, recommended: "nixpacks" })) });
  await toSettings(page);
  const steps = page.getByRole("navigation", { name: "Dağıtım oluşturma adımları" });
  await expect(steps.locator('[aria-current="step"]')).toHaveCount(1);
  await steps.getByRole("button", { name: /Depo/ }).focus();
  await page.keyboard.press("Enter");
  await expect(heading(page)).toHaveText("Projeniz nerede?");
});

test("while the repository is inspected an announced progress card is shown, then step 2 opens", async ({ page, baseURL }) => {
  await setup(page, baseURL!, { inspection: inspection(detection({ dockerfile: true, recommended: "dockerfile" })) });
  // Slow the inspection down so the progress card is observable.
  await page.route("**/deployments/inspect-repository", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 1200));
    await route.fallback();
  });
  await page.goto("/clientarea/deployments/new");
  await page.locator("input[type=url]").fill(REPO);
  await next(page).click();
  const progress = page.locator("[data-inspection-progress]");
  await expect(progress).toBeVisible();
  await expect(progress).toHaveAttribute("role", "status");
  await expect(progress).toContainText("Projeniz inceleniyor…");
  await expect(progress.locator("[data-inspection-step]")).not.toBeEmpty();
  await expect(heading(page)).toHaveText("Ayarlar");
  await expect(progress).toHaveCount(0);
});

// --- Port ve ortam değişkeni adı tespiti ---

const PORT_CASES: Array<[string, Record<string, unknown>, string]> = [
  ["dockerfile", { dockerfile: true, recommended: "dockerfile", portHint: 8080, portSource: "dockerfile" }, "Port 8080 — Dockerfile'daki EXPOSE satırından bulundu"],
  ["env", { packageJson: true, recommended: "nixpacks", portHint: 4100, portSource: "env", portFile: ".env.production" }, "Port 4100 — .env.production dosyasından bulundu"],
  ["package", { packageJson: true, recommended: "nixpacks", portHint: 4200, portSource: "package" }, "Port 4200 — package.json başlangıç komutundan bulundu"],
  ["framework", { packageJson: true, recommended: "nixpacks", portHint: 3000, portSource: "framework" }, "Port 3000 — Tahmin: framework varsayılanı, doğruysa değiştirmeyin"],
];

for (const [source, overrides, text] of PORT_CASES) {
  test(`port is prefilled and its ${source} source is shown in the card and as the field hint`, async ({ page, baseURL }) => {
    const { bodies } = await setup(page, baseURL!, { inspection: inspection(detection(overrides)) });
    await toSettings(page);
    const port = String(overrides.portHint);
    await expect(page.getByLabel("Servis portu")).toHaveValue(port);
    await expect(page.getByTestId("detected-port")).toHaveText(text);
    await expect(page.getByText(text, { exact: true })).toHaveCount(2);
    // Kullanıcı portu değiştirince kaynak notu yerini normal ipucuna bırakır.
    await page.getByLabel("Servis portu").fill("9999");
    await expect(page.getByText(text, { exact: true })).toHaveCount(1);
    await next(page).click();
    await deploy(page).click();
    await expect.poll(() => bodies.length).toBe(1);
    expect(bodies[0].port).toBe(9999);
  });
}

test("no port source line appears when detection has no provenance or the site is static", async ({ page, baseURL }) => {
  await setup(page, baseURL!, { inspection: inspection(detection({ packageJson: true, recommended: "nixpacks", portHint: 5000 })) });
  await toSettings(page);
  await expect(page.getByLabel("Servis portu")).toHaveValue("5000");
  await expect(page.getByTestId("detected-port")).toHaveCount(0);

  const second = await page.context().newPage();
  await setup(second, baseURL!, { inspection: inspection(detection({ staticIndex: true, staticSite: true, recommended: "static", portHint: null, portSource: null })) });
  await second.goto("/clientarea/deployments/new");
  await second.locator("input[type=url]").fill(REPO);
  await next(second).click();
  await expect(heading(second)).toHaveText("Ayarlar");
  await expect(second.getByTestId("detected-port")).toHaveCount(0);
  await expect(second.getByText("Statik siteler 80 numaralı portta yayınlanır")).toBeVisible();
});

const SECRET = "SENTINEL_SECRET_DO_NOT_SHOW";
const envDetection = (overrides: Record<string, unknown> = {}) =>
  detection({ packageJson: true, recommended: "nixpacks", envNames: ["PORT", "DATABASE_URL", "API_KEY", "NODE_ENV", "COOLIFY_FQDN"], envFile: ".env.example", ...overrides });
const addButton = (page: Page, count: number) => page.getByRole("button", { name: `.env.example dosyasındaki ${count} değişken adını ekle` });

test("env names: a hint on step 2, nothing added without a click, button appends only missing names and keeps typed text", async ({ page, baseURL }) => {
  const { bodies } = await setup(page, baseURL!, { inspection: inspection(envDetection()) });
  await toSettings(page);
  await expect(page.getByTestId("env-names-hint")).toHaveText("Projenizde 3 ortam değişkeni bulundu: Gelişmiş ayarlardan ekleyebilirsiniz");
  const advanced = page.getByTestId("advanced-settings");
  await page.getByText("Gelişmiş ayarlar", { exact: true }).click();
  const textarea = advanced.locator("textarea");
  await expect(textarea).toHaveValue("");

  // Kullanıcının yazdıkları korunur; yalnız eksik adlar eklenir (PORT ve platforma ayrılmış önekler atlanır).
  await textarea.fill(`API_KEY=${SECRET}\n# not`);
  await expect(addButton(page, 2)).toBeVisible();
  await expect(advanced).toContainText("Değerleri siz girin; gizli değerler depodan okunmaz.");
  await addButton(page, 2).click();
  await expect(textarea).toHaveValue(`API_KEY=${SECRET}\n# not\nDATABASE_URL=\nNODE_ENV=\n`);
  await expect(advanced.getByRole("status")).toHaveText("2 değişken adı eklendi. Değerlerini doldurun.");
  // İkinci tıklama için eklenecek bir şey kalmaz.
  await expect(page.getByRole("button", { name: /değişken adını ekle/ })).toHaveCount(0);
  await expect(page.getByTestId("env-names-hint")).toHaveCount(0);

  await next(page).click();
  const summary = page.locator("main");
  await expect(summary).toContainText("3 değişken (değerleri gösterilmez)");
  await expect(summary).not.toContainText(SECRET);
  // Boş değerli değişkenler adlarıyla listelenir; değer gösterilmez.
  await expect(page.getByTestId("review-empty-env")).toHaveText("DATABASE_URL, NODE_ENV — değer girilmedi, boş olarak kaydedilir");
  await deploy(page).click();
  await expect.poll(() => bodies.length).toBe(1);
  expect(bodies[0].envVars).toEqual([{ key: "API_KEY", value: SECRET }, { key: "DATABASE_URL", value: "" }, { key: "NODE_ENV", value: "" }]);
});

test("env names are never added without a click and never shown with values", async ({ page, baseURL }) => {
  const { bodies } = await setup(page, baseURL!, { inspection: inspection(envDetection()) });
  await toSettings(page);
  await next(page).click();
  await expect(heading(page)).toHaveText("Gözden geçirin ve dağıtın");
  await expect(page.getByText("Boş değerli değişkenler")).toHaveCount(0);
  await deploy(page).click();
  await expect.poll(() => bodies.length).toBe(1);
  expect(bodies[0].envVars).toEqual([]);
});

test("env names without a file name use the generic button label; hostile names from the API are ignored", async ({ page, baseURL }) => {
  await setup(page, baseURL!, { inspection: inspection(envDetection({ envNames: ["GOOD_ONE", "<img src=x onerror=alert(1)>", "a=b", "X".repeat(80)], envFile: "../../secret" })) });
  await toSettings(page);
  await page.getByText("Gelişmiş ayarlar", { exact: true }).click();
  await expect(page.getByRole("button", { name: "Depodaki 1 değişken adını ekle" })).toBeVisible();
  await page.getByRole("button", { name: "Depodaki 1 değişken adını ekle" }).click();
  await expect(page.getByTestId("advanced-settings").locator("textarea")).toHaveValue("GOOD_ONE=\n");
});

test("without env names nothing is offered", async ({ page, baseURL }) => {
  await setup(page, baseURL!, { inspection: inspection(detection({ packageJson: true, recommended: "nixpacks", envNames: [], envFile: null })) });
  await toSettings(page);
  await page.getByText("Gelişmiş ayarlar", { exact: true }).click();
  await expect(page.getByTestId("env-names-hint")).toHaveCount(0);
  await expect(page.getByTestId("env-names-action")).toHaveCount(0);
});

test("port source, env hint and env action fit a 375px viewport without horizontal scrolling", async ({ page, baseURL }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await setup(page, baseURL!, { inspection: inspection(envDetection({ portHint: 3000, portSource: "framework", envNames: ["A_VERY_LONG_VARIABLE_NAME_THAT_KEEPS_GOING_FOR_A_WHILE_ON_AND", "SECOND"] })) });
  const noOverflow = () => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
  await toSettings(page);
  expect(await noOverflow()).toBe(true);
  await page.getByText("Gelişmiş ayarlar", { exact: true }).click();
  await addButton(page, 2).click();
  expect(await noOverflow()).toBe(true);
  await next(page).click();
  await expect(page.getByTestId("review-empty-env")).toBeVisible();
  expect(await noOverflow()).toBe(true);
});

const giteaConnected = { connectorAllowed: true, configured: true, connected: true, autoDeployAvailable: true, username: "fixture", origin: "https://git.example.test" };

test("free service: preview password and Gitea auto-deploy are locked and never sent as true", async ({ page, baseURL }) => {
  const { bodies } = await setup(page, baseURL!, { service: { plan_id: "container-free" }, gitea: giteaConnected });
  await page.goto("/clientarea/deployments/new?gitea=connected&template=n8n");
  await page.getByRole("button", { name: "Gitea deposu", exact: true }).click();
  await page.getByRole("textbox", { name: "Depo adresi" }).fill("https://git.example.test/fixture/app");
  await expect(page.getByRole("textbox", { name: "Depo adresi" })).toHaveValue("https://git.example.test/fixture/app");
  await next(page).click();
  await expect(heading(page)).toHaveText("Ayarlar");
  const advanced = page.getByTestId("advanced-settings");
  if ((await advanced.getAttribute("open")) === null) await page.getByText("Gelişmiş ayarlar", { exact: true }).click();
  const autoDeploy = page.getByRole("checkbox", { name: /Push ile otomatik dağıtım/ });
  const preview = page.getByRole("checkbox", { name: "İlk yayından itibaren şifreyle koru", exact: true });
  for (const box of [autoDeploy, preview]) {
    await expect(box).toBeDisabled();
    await expect(box).not.toBeChecked();
  }
  await expect(advanced.getByText("Otomatik Git push dağıtımı için Studio veya üzeri bir pakete geçin.")).toBeVisible();
  await expect(advanced.getByText("Projeyi şifreyle korumak için Studio veya üzeri bir pakete geçin.")).toBeVisible();
  await expect(advanced.getByRole("link", { name: "Studio'ya geç" })).toHaveCount(2);
  await next(page).click();
  await deploy(page).click();
  await expect.poll(() => bodies.length).toBe(1);
  expect(bodies[0].autoDeploy).toBe(false);
  expect(bodies[0].previewAuth).toBeUndefined();
});

test("a service without a free app slot says so next to the service selection", async ({ page, baseURL }) => {
  await setup(page, baseURL!, { service: { plan_id: "container-free", app_quota: 1, deployment_count: 1 } });
  await page.goto("/clientarea/deployments/new");
  await expect(page.getByText("Bu hizmetin dağıtım kotası dolu.")).toBeVisible();
  await expect(page.locator("main").getByRole("link", { name: "Studio'ya geç" })).toHaveAttribute("href", /\/clientarea\/order\?.*plan=container-basic/);
});
