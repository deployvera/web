import { expect, test, type Page } from "@playwright/test";

const CLEAN = `services:
  web:
    build: .
    ports:
      - "3000:3000"
    environment:
      DATABASE_URL: postgres://app:secret@db:5432/app
  db:
    image: postgres:16
`;

async function open(page: Page, lang: "tr" | "en", baseURL: string) {
  await page.context().addCookies([{ name: "deployvera_lang", value: lang, url: baseURL }]);
  const response = await page.goto("/tools/compose-check");
  expect(response?.status()).toBe(200);
  await page.waitForLoadState("networkidle"); // hydrate before filling the controlled textarea
}

test("page renders in Turkish with the privacy statement and docs link", async ({ page, baseURL }) => {
  await open(page, "tr", baseURL!);
  await expect(page.locator("html")).toHaveAttribute("lang", "tr");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("docker-compose.yml");
  await expect(page.locator("main")).toContainText("tarayıcınızda işlenir");
  await expect(page.getByRole("textbox", { name: "docker-compose.yml içeriği" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Taşıma rehberini oku" })).toHaveAttribute("href", "/docs/tr/compose-migration");
  await expect(page.getByRole("link", { name: "Ekiple iletişime geç" })).toHaveAttribute("href", "/contact");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://deployvera.com/tools/compose-check");
});

test("page renders in English and falls back to English for other languages", async ({ page, baseURL }) => {
  await open(page, "en", baseURL!);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Check your docker-compose.yml");
  await expect(page.locator("main")).toContainText("processed in your browser");
  await expect(page.getByRole("link", { name: "Read the migration guide" })).toHaveAttribute("href", "/docs/en/compose-migration");
  await page.context().addCookies([{ name: "deployvera_lang", value: "de", url: baseURL! }]);
  await page.goto("/tools/compose-check");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Check your docker-compose.yml");
});

test("the example shows blockers, the managed database and the application split", async ({ page, baseURL }) => {
  await open(page, "en", baseURL!);
  await page.getByRole("button", { name: "Load example" }).click();
  const results = page.getByTestId("compose-results");
  await expect(results.locator('[data-kind="application"]')).toHaveCount(2);
  await expect(results.locator('[data-kind="database"]')).toHaveCount(2);
  await expect(results.locator('[data-severity="blocker"]').first()).toBeVisible();
  await expect(results).toContainText("privileged: true");
  await expect(results).toContainText("host bind mount");
  await expect(results).toContainText("REDIS_URL");
  await expect(page.getByTestId("compose-verdict")).toContainText("cannot move as written");
});

test("a clean compose file shows no blockers", async ({ page, baseURL }) => {
  await open(page, "en", baseURL!);
  await page.getByRole("textbox", { name: "docker-compose.yml contents" }).fill(CLEAN);
  await page.getByRole("button", { name: "Analyse" }).click();
  const results = page.getByTestId("compose-results");
  await expect(results.locator('[data-kind="application"]')).toHaveCount(1);
  await expect(results.locator('[data-kind="database"]')).toHaveCount(1);
  await expect(results.locator('[data-severity="blocker"]')).toHaveCount(0);
  await expect(page.getByTestId("compose-verdict")).toContainText("No blockers found");
});

test("invalid input explains the problem instead of failing silently", async ({ page, baseURL }) => {
  await open(page, "tr", baseURL!);
  await page.getByRole("button", { name: "Analiz et" }).click();
  await expect(page.getByTestId("compose-results")).toContainText("Önce bir docker-compose.yml içeriği yapıştırın");
  await page.getByRole("textbox", { name: "docker-compose.yml içeriği" }).fill("services: [unclosed");
  await page.getByRole("button", { name: "Analiz et" }).click();
  await expect(page.getByTestId("compose-results")).toContainText("geçerli bir YAML değil");
});

test("analysing sends no request and the pasted text never reaches the network", async ({ page, baseURL }) => {
  await open(page, "en", baseURL!);
  await page.waitForLoadState("networkidle");
  const requests: Array<{ url: string; body: string | null }> = [];
  page.on("request", (request) => requests.push({ url: request.url(), body: request.postData() }));
  const marker = "SUPER-SECRET-MARKER-123";
  await page.getByRole("textbox", { name: "docker-compose.yml contents" }).fill(CLEAN.replace("secret", marker));
  await page.getByRole("button", { name: "Analyse" }).click();
  await page.getByRole("button", { name: "Load example" }).click();
  await expect(page.getByTestId("compose-results")).toContainText("Result");
  await page.waitForTimeout(500);
  expect(requests.filter((request) => new URL(request.url).pathname.startsWith("/api"))).toEqual([]);
  expect(requests).toEqual([]);
});

for (const width of [375, 1280]) {
  test(`has no horizontal overflow at ${width}px, with results shown`, async ({ page, baseURL }) => {
    await page.setViewportSize({ width, height: 900 });
    await open(page, "en", baseURL!);
    await page.getByRole("button", { name: "Load example" }).click();
    await expect(page.getByTestId("compose-results").locator('[data-kind="application"]').first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  });
}

test("the page is listed in sitemap.xml and llms.txt", async ({ request }) => {
  expect(await (await request.get("/sitemap.xml")).text()).toContain("https://deployvera.com/tools/compose-check");
  expect(await (await request.get("/llms.txt")).text()).toContain("https://deployvera.com/tools/compose-check");
});

test("the migration guide links to the tool in both languages", async ({ page }) => {
  await page.goto("/docs/tr/compose-migration");
  await expect(page.locator("main")).toContainText("/tools/compose-check");
  await page.goto("/docs/en/compose-migration");
  await expect(page.locator("main")).toContainText("/tools/compose-check");
});

test.describe("server-rendered explanation and structured data", () => {
  const get = async (request: import("@playwright/test").APIRequestContext, lang: "tr" | "en") =>
    (await request.get("/tools/compose-check", { headers: { Cookie: `deployvera_lang=${lang}` } })).text();

  test("English HTML carries the explanation, FAQ and JSON-LD without JavaScript", async ({ request }) => {
    const html = (await get(request, "en")).replaceAll("&#x27;", "'");
    for (const text of ["What the check looks at", "Example input and result", "Why Compose is not run as it is", "Frequently asked questions", "Is my docker-compose.yml uploaded anywhere?", "privileged: true"]) {
      expect(html, text).toContain(text);
    }
    for (const question of ["Will my docker-compose.yml run on DeployVera as written?", "Which databases become managed databases?", "What does a blocker mean?", "How many applications and databases can I run?"]) expect(html, question).toContain(question);
    const title = /<title>([^<]*)<\/title>/.exec(html)?.[1] ?? "";
    expect(title).toContain("Docker Compose compatibility check for DeployVera");
    const description = /<meta name="description" content="([^"]*)"/.exec(html)?.[1] ?? "";
    expect(description.length).toBeLessThanOrEqual(160);
    const ld = [...html.matchAll(/<script type="application\/ld\+json">([^<]*)<\/script>/g)].map((m) => JSON.parse(m[1].replaceAll("\\u003c", "<")));
    const graph = ld.flatMap((item) => item["@graph"] ?? [item]);
    const app = graph.find((item) => item["@type"] === "WebApplication");
    expect(app).toMatchObject({ applicationCategory: "DeveloperApplication", isAccessibleForFree: true, offers: { price: "0" } });
    expect(graph.find((item) => item["@type"] === "BreadcrumbList").itemListElement).toHaveLength(2);
  });

  test("Turkish HTML has the Turkish title, a description of at most 160 characters and Turkish sections", async ({ request }) => {
    const html = await get(request, "tr");
    expect(html).toContain("<title>docker-compose.yml uyumluluk kontrolü — ücretsiz, tarayıcıda</title>");
    const description = /<meta name="description" content="([^"]*)"/.exec(html)?.[1] ?? "";
    expect(description.length).toBeGreaterThan(60);
    expect(description.length).toBeLessThanOrEqual(160);
    for (const text of ["Denetim nelere bakar?", "Örnek girdi ve sonuç", "Compose neden olduğu gibi çalıştırılmıyor?", "Sık sorulan sorular"]) expect(html, text).toContain(text);
  });

  test("the explanation links to the migration guide and the Docker hosting page", async ({ page, baseURL }) => {
    await open(page, "en", baseURL!);
    const explainer = page.getByTestId("compose-explainer");
    await expect(explainer.getByRole("link", { name: "Compose migration guide" })).toHaveAttribute("href", "/docs/en/compose-migration");
    await expect(explainer.getByRole("link", { name: "See Docker hosting plans" })).toHaveAttribute("href", "/en/docker-hosting");
  });
});
