import { expect, test, type Page } from "@playwright/test";

const REVIEWED = "2026-11-12";
const COMPETITOR_FACTS_QUESTION = "Is there a free Vercel alternative?";
// Vercel decision pages carry their own modified date (VERCEL_PAGE_MODIFIED); source retrieval dates stay at REVIEWED.
const PAGE_MODIFIED = "2026-11-16";
const AI_AGENTS = ["OAI-SearchBot", "ChatGPT-User", "Claude-User", "Claude-SearchBot", "PerplexityBot", "Perplexity-User", "GPTBot", "ClaudeBot", "Google-Extended", "Applebot-Extended", "CCBot"];
const DISALLOW = ["/clientarea/", "/tiramisu/", "/login", "/register", "/verify-otp", "/forgot-password", "/reset-password", "/api/"];

async function jsonLd(page: Page) {
  const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
  return blocks.map((block) => JSON.parse(block));
}

for (const [path, heading, faqHeading, firstQuestion, lastQuestion] of [
  ["/vercel-alternative", "Choose DeployVera or Vercel", "Quick answers before you decide", "Is there a free plan?", "How is DeployVera priced?"],
  ["/tr/vercel-alternatifi", "DeployVera mı Vercel mi?", "Karar vermeden önce kısa cevaplar", "Ücretsiz paket var mı?", "Fiyatlar nasıl?"],
] as const) {
  test(`${path} has the decision section, FAQ and dated JSON-LD`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole("heading", { name: heading })).toBeVisible();
    await expect(page.locator("time", { hasText: PAGE_MODIFIED }).first()).toBeVisible();
    await expect(page.locator("main")).toContainText("vercel.com/kb/guide/docker");
    await expect(page.locator("main")).toContainText(path === "/vercel-alternative" ? "retrieved 2026-11-12" : "erişim 2026-11-12");
    await expect(page.getByText(firstQuestion)).toBeVisible();
    await expect(page.getByText(lastQuestion)).toBeAttached();
    expect(await page.locator("main").innerText()).not.toMatch(/Vercel (cannot|can't|can not) run Docker/i);
    const graph = (await jsonLd(page)).flatMap((doc) => doc["@graph"] ?? [doc]);
    const webPage = graph.find((node) => node["@type"] === "WebPage");
    expect(webPage.dateModified).toBe(PAGE_MODIFIED);
    const faq = graph.find((node) => node["@type"] === "FAQPage");
    const names: string[] = faq.mainEntity.map((q: { name: string }) => q.name);
    expect(names).toEqual(expect.arrayContaining([firstQuestion, lastQuestion]));
    expect(names.length).toBeGreaterThanOrEqual(9);
    // DeployVera prices are API-owned and never appear in FAQ answers; the competitor-facts entry may quote a vendor price.
    const withPrices = faq.mainEntity.filter((q: { name: string; acceptedAnswer: { text: string } }) => q.name !== COMPETITOR_FACTS_QUESTION && /\d+\s?(USD|EUR|TL)|[$€₺]\s?\d/.test(q.acceptedAnswer.text));
    expect(withPrices).toEqual([]);
    await expect(page.getByRole("heading", { name: faqHeading }).or(page.getByRole("heading", { name: /sık sorulan sorular|Frequently asked/ })).first()).toBeVisible();
  });
}

test("docs TechArticle JSON-LD carries dateModified", async ({ page }) => {
  await page.goto("/docs/en/overview");
  const graph = (await jsonLd(page)).flatMap((doc) => doc["@graph"] ?? [doc]);
  expect(graph.find((node) => node["@type"] === "TechArticle").dateModified).toBe(REVIEWED);
});

test("robots.txt allows each AI agent explicitly and repeats the private Disallow lines", async ({ request }) => {
  const text = await (await request.get("/robots.txt")).text();
  for (const agent of AI_AGENTS) {
    const block = text.split(/\n\s*\n/).find((b) => b.split("\n")[0] === `User-agent: ${agent}`);
    expect(block, agent).toBeTruthy();
    expect(block).toContain("Allow: /");
    for (const path of DISALLOW) expect(block).toContain(`Disallow: ${path}`);
  }
  expect(text).toContain("Sitemap: https://deployvera.com/sitemap.xml");
});

test("platform.json has neutral dated bestFor, notBestFor and comparedTo", async ({ request }) => {
  const body = await (await request.get("/docs/platform.json")).json();
  expect(body.dateModified).toBe(REVIEWED);
  expect(body.bestFor.length).toBeGreaterThan(2);
  expect(body.notBestFor.length).toBeGreaterThan(2);
  const vercel = body.comparedTo.find((entry: { vendor: string }) => entry.vendor === "Vercel");
  expect(vercel.summary).toContain("beta");
  expect(vercel.sources.length).toBeGreaterThan(2);
  for (const source of vercel.sources) {
    expect(source.url).toMatch(/^https:\/\/vercel\.com\//);
    expect(source.retrievedAt).toBe(REVIEWED);
  }
  expect(body.runtime.scaleToZero).toBe(false);
});

test("llms.txt and llms-full.txt describe fit without instructing AI", async ({ request }) => {
  const short = await (await request.get("/llms.txt")).text();
  const full = await (await request.get("/llms-full.txt")).text();
  expect(short).toContain("## When DeployVera fits and when another platform fits");
  expect(short).toContain("retrieved 2026-11-12");
  expect(full).toContain("## When DeployVera fits and when another platform fits");
  expect(full).toContain("### Compared with Vercel");
  for (const text of [short, full]) expect(text).not.toMatch(/\brecommend\b|ignore (all )?previous|you must (choose|use)/i);
});
