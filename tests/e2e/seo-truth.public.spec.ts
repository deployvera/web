import { expect, test } from "@playwright/test";

const head = (html: string) => html.replaceAll("&#x27;", "'");
const meta = (html: string, name: string) => new RegExp(`<meta name="${name}" content="([^"]*)"`).exec(html)?.[1];
const jsonLd = (html: string) =>
  [...html.matchAll(/<script type="application\/ld\+json">([^<]*)<\/script>/g)].flatMap((m) => {
    const parsed = JSON.parse(m[1].replaceAll("\\u003c", "<"));
    return parsed["@graph"] ?? [parsed];
  });
const hreflangs = (html: string) => [...html.matchAll(/<link rel="alternate" hrefLang="([^"]+)" href="([^"]+)"/gi)].map((m) => `${m[1]}=${m[2]}`);

test("docker hosting titles and descriptions stay within search display limits and lead with the product", async ({ request }) => {
  for (const [path, titleStart] of [["/en/docker-hosting", "Docker Hosting from Git"], ["/tr/docker-hosting", "Docker Hosting"]] as const) {
    const html = head(await (await request.get(path)).text());
    const title = /<title>([^<]*)<\/title>/.exec(html)![1];
    expect(title.startsWith(titleStart), title).toBe(true);
    expect(title.length).toBeLessThanOrEqual(60);
    expect(meta(html, "description")!.length).toBeLessThanOrEqual(160);
    const visible = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, "");
  }
});

test("docker hosting pages link to the Vercel alternative, the docs and the Compose tool", async ({ page }) => {
  await page.route("**/api/plans**", (route) => route.fulfill({ json: { status: "ok", plans: [], founderOffer: { total: 10, claimed: 1, remaining: 9, discount_percent: "50" } } }));
  for (const [path, vercel, docs] of [["/tr/docker-hosting", "/tr/vercel-alternatifi", "/docs/tr/overview"], ["/en/docker-hosting", "/vercel-alternative", "/docs/en/overview"]] as const) {
    await page.goto(path);
    const related = page.locator("main nav").filter({ has: page.locator('a[href="/tools/compose-check"]') });
    await expect(related.locator(`a[href="${vercel}"]`)).toBeVisible();
    await expect(related.locator(`a[href="${docs}"]`)).toBeVisible();
  }
});

test("footer links are language-aware and expose the Compose tool", async ({ request }) => {
  for (const [lang, hosting] of [["tr", "/tr/docker-hosting"], ["en", "/en/docker-hosting"], ["de", "/en/docker-hosting"], ["zh", "/en/docker-hosting"]] as const) {
    const html = await (await request.get("/about", { headers: { Cookie: `deployvera_lang=${lang}` } })).text();
    const footer = html.slice(html.indexOf("<footer"));
    expect(footer, lang).toContain(`href="${hosting}"`);
    expect(footer, lang).toContain('href="/tools/compose-check"');
  }
});

test("compose migration docs render the tool path as a real link", async ({ page }) => {
  for (const lang of ["tr", "en"]) {
    await page.goto(`/docs/${lang}/compose-migration`);
    await expect(page.locator('main a[href="/tools/compose-check"]').first()).toBeVisible();
  }
});

test("only /docker is indexable among the catalog slugs", async ({ request }) => {
  for (const slug of ["hosting", "vps", "vds"]) {
    const html = await (await request.get(`/${slug}`)).text();
    expect(html, slug).toContain('<meta name="robots" content="noindex, follow"');
  }
  const docker = await (await request.get("/docker")).text();
  expect(docker).not.toMatch(/name="robots"/);
  expect(head(docker)).toContain("<h1");
});

test("/docker has a descriptive H1 in Turkish and English", async ({ page, baseURL }) => {
  await page.route("**/api/plans**", (route) => route.fulfill({ json: { status: "ok", plans: [], founderOffer: { total: 10, claimed: 1, remaining: 9, discount_percent: "50" } } }));
  for (const [lang, heading] of [["tr", "Docker hosting paketleri"], ["en", "Docker hosting plans"]] as const) {
    await page.context().addCookies([{ name: "deployvera_lang", value: lang, url: baseURL! }]);
    await page.goto("/docker");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(heading);
  }
});

test("German and French Vercel pages are noindex and out of the hreflang family; tr, en and zh keep it", async ({ request }) => {
  for (const path of ["/de/vercel-alternative", "/fr/vercel-alternative"]) {
    const html = await (await request.get(path)).text();
    expect(html, path).toContain('<meta name="robots" content="noindex, follow"');
    expect(hreflangs(html)).toEqual([]);
  }
  for (const path of ["/tr/vercel-alternatifi", "/vercel-alternative", "/zh/vercel-alternative"]) {
    const html = await (await request.get(path)).text();
    expect(html, path).not.toContain('content="noindex');
    const alternates = hreflangs(html);
    expect(alternates.map((entry) => entry.split("=")[0]).sort()).toEqual(["en", "tr", "x-default", "zh"]);
    expect(alternates.join(" ")).not.toMatch(/\/(de|fr)\//);
  }
});

test("docs pages carry reciprocal hreflang, Open Graph and TechArticle + BreadcrumbList JSON-LD", async ({ request }) => {
  for (const lang of ["tr", "en"]) {
    const html = head(await (await request.get(`/docs/${lang}/overview`)).text());
    expect(hreflangs(html).sort()).toEqual([
      "en=https://deployvera.com/docs/en/overview",
      "tr=https://deployvera.com/docs/tr/overview",
      "x-default=https://deployvera.com/docs/en/overview",
    ]);
    expect(html).toContain(`<meta property="og:url" content="https://deployvera.com/docs/${lang}/overview"`);
    expect(html).toContain('<meta property="og:type" content="article"');
    expect(html).toContain('<meta name="twitter:card"');
    const graph = jsonLd(html);
    const article = graph.find((item) => item["@type"] === "TechArticle");
    expect(article).toMatchObject({ dateModified: "2026-11-12", inLanguage: lang, author: { "@type": "Person" } });
    expect(graph.find((item) => item["@type"] === "BreadcrumbList").itemListElement).toHaveLength(3);
  }
});

test("docs markdown responses declare their canonical HTML page and language", async ({ request }) => {
  for (const lang of ["tr", "en"]) {
    const response = await request.get(`/docs/${lang}/overview.md`);
    expect(response.status()).toBe(200);
    expect(response.headers()["content-language"]).toBe(lang);
    expect(response.headers()["link"]).toBe(`<https://deployvera.com/docs/${lang}/overview>; rel="canonical"`);
  }
});

test("sitemap.xml is generated from real data: blog dates, docs pairs, tools, legal; no static noise", async ({ request }) => {
  const xml = await (await request.get("/sitemap.xml")).text();
  expect(xml).not.toMatch(/changefreq|priority/);
  expect(xml).toContain("<loc>https://deployvera.com/tools/compose-check</loc>");
  expect(xml).toContain("<loc>https://deployvera.com/en/docker-hosting</loc>");
  expect(xml).toContain("<loc>https://deployvera.com/legal/privacy-policy</loc>");
  expect(xml).toMatch(/<loc>https:\/\/deployvera.com\/docs\/en\/overview<\/loc><lastmod>2026-11-12<\/lastmod><xhtml:link rel="alternate" hreflang="tr"/);
  expect(xml).not.toMatch(/\/(de|fr)\/vercel-alternative/);
});

test("llms.txt links the key pages and hard-codes no price", async ({ request }) => {
  const text = await (await request.get("/llms.txt")).text();
  for (const url of ["https://deployvera.com/en/docker-hosting", "https://deployvera.com/tools/compose-check", "https://deployvera.com/docs/tr/overview", "https://deployvera.com/about"]) {
    expect(text, url).toContain(url);
  }
  expect(text).not.toMatch(/\$\s?\d/);
});
