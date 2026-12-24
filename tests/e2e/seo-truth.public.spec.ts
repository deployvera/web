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
    expect(visible).not.toMatch(/pilot|first three|ilk üç|permanent free|süresiz ücretsiz/i);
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
  expect(xml).toMatch(/<loc>https:\/\/deployvera.com\/tr\/blog\/vercel-alternatifi-serverless-docker<\/loc><lastmod>2026-12-22<\/lastmod>/);
  expect(xml).toMatch(/<loc>https:\/\/deployvera.com\/blog\/vercel-alternative-serverless-vs-docker<\/loc><lastmod>2026-12-22<\/lastmod>/);
  expect(xml).not.toContain("<loc>https://deployvera.com/blog/vercel-alternatifi-serverless-docker<");
  expect(xml).toMatch(/<loc>https:\/\/deployvera.com\/docs\/en\/overview<\/loc><lastmod>2026-11-12<\/lastmod><xhtml:link rel="alternate" hreflang="tr"/);
  expect(xml).not.toMatch(/\/(de|fr)\/vercel-alternative/);
});

test("llms.txt links the key pages and hard-codes no price", async ({ request }) => {
  const text = await (await request.get("/llms.txt")).text();
  for (const url of ["https://deployvera.com/en/docker-hosting", "https://deployvera.com/tools/compose-check", "https://deployvera.com/docs/tr/overview", "https://deployvera.com/about"]) {
    expect(text, url).toContain(url);
  }
  expect(text).not.toMatch(/\$\s?\d/);
  expect(text).toContain("You can start free, no card required. Studio is a paid plan from the first day");
  expect(text).not.toMatch(/permanent free|0\.5 vCPU|Starter, Standard/i);
});

const BLOG_PAIRS = [
  ["react-vite-portfolyo-yayinlama", "deploy-react-vite-portfolio"],
  ["docker-projesi-nasil-yayinlanir", "deploy-docker-project-from-github"],
  ["vercel-alternatifi-serverless-docker", "vercel-alternative-serverless-vs-docker"],
  ["nodejs-docker-ile-yayinlama", "deploy-nodejs-with-docker"],
  ["paas-fiyatlandirmasi-kaynak-planlama", "paas-pricing-resource-planning"],
] as const;

test("blog: Turkish and English posts have their own URLs, reciprocal hreflang and per-URL JSON-LD, for a crawler without Accept-Language", async ({ request }) => {
  for (const [trSlug, enSlug] of BLOG_PAIRS) {
    const tr = await (await request.get(`/tr/blog/${trSlug}`, { headers: { "Accept-Language": "" } })).text();
    const en = await (await request.get(`/blog/${enSlug}`, { headers: { "Accept-Language": "" } })).text();
    for (const html of [tr, en]) {
      expect(hreflangs(html)).toEqual([`tr=https://deployvera.com/tr/blog/${trSlug}`, `en=https://deployvera.com/blog/${enSlug}`, `x-default=https://deployvera.com/blog/${enSlug}`]);
      expect(html).toContain('"@type":"BreadcrumbList"');
      expect(html).toContain('"@type":"Person","name":"Yusuf Celal Çelik"');
    }
    expect(tr).toContain(`rel="canonical" href="https://deployvera.com/tr/blog/${trSlug}"`);
    expect(tr).toContain('"inLanguage":"tr"');
    expect(tr).toContain('<html lang="tr"');
    expect(en).toContain(`rel="canonical" href="https://deployvera.com/blog/${enSlug}"`);
    expect(en).toContain('"inLanguage":"en"');
    expect(en).toContain('<html lang="en"');
  }
});

test("blog: old cross-language slugs 301 to the right URL; /blog index pair is reciprocal", async ({ request }) => {
  for (const [trSlug, enSlug] of BLOG_PAIRS) {
    const legacy = await request.get(`/blog/${trSlug}`, { maxRedirects: 0, headers: { "Accept-Language": "" } });
    expect(legacy.status()).toBe(301);
    expect(legacy.headers()["location"]).toBe(`/blog/${enSlug}`);
    const wrongTr = await request.get(`/tr/blog/${enSlug}`, { maxRedirects: 0 });
    expect(wrongTr.status()).toBe(301);
    expect(wrongTr.headers()["location"]).toBe(`/tr/blog/${trSlug}`);
  }
  expect((await request.get("/blog/does-not-exist")).status()).toBe(404);
  for (const [path, lang] of [["/tr/blog", "tr"], ["/blog", "en"]] as const) {
    const html = await (await request.get(path, { headers: { "Accept-Language": "" } })).text();
    expect(hreflangs(html)).toEqual(["tr=https://deployvera.com/tr/blog", "en=https://deployvera.com/blog", "x-default=https://deployvera.com/blog"]);
    expect(html).toContain(`<html lang="${lang}"`);
  }
});

test("blog: a Turkish-language visitor on the English URL is sent to the Turkish one", async ({ request }) => {
  const response = await request.get("/blog/deploy-nodejs-with-docker", { maxRedirects: 0, headers: { "Accept-Language": "tr-TR,tr;q=0.9" } });
  expect(response.status()).toBe(302);
  expect(response.headers()["location"]).toBe("/tr/blog/nodejs-docker-ile-yayinlama");
});

const GUIDE_SLUGS = ["netlify-alternative", "supabase-migration", "deploy-from-claude-code"] as const;

test("de/fr guides and MCP article are noindex and out of hreflang; zh is indexed with the tr/en/zh family", async ({ request }) => {
  for (const lang of ["de", "fr"] as const) {
    for (const path of [...GUIDE_SLUGS.map((slug) => `/${lang}/${slug}`), `/docs/${lang}/mcp`]) {
      const html = await (await request.get(path)).text();
      expect(html, path).toMatch(/<meta name="robots" content="noindex, follow"/);
      expect(hreflangs(html), path).toEqual([]);
      expect(html, path).toContain(`<html lang="${lang}"`);
    }
  }
  for (const path of [...GUIDE_SLUGS.map((slug) => `/zh/${slug}`), "/docs/zh/mcp"]) {
    const html = await (await request.get(path)).text();
    expect(html, path).not.toMatch(/content="noindex/);
    expect(html, path).toContain(`rel="canonical" href="https://deployvera.com${path}"`);
    expect(hreflangs(html).some((entry) => entry.startsWith("zh=")), path).toBe(true);
    expect(html, path).toContain('<html lang="zh"');
  }
});

test("de Vercel page now carries the German decision and list sections", async ({ request }) => {
  const html = await (await request.get("/de/vercel-alternative")).text();
  expect(html).toContain("vercel-decision-heading");
  expect(html).toContain('href="/de/netlify-alternative"');
});

test("new SEO pages: free Docker hosting, Heroku alternative and Next.js docs have canonical, reciprocal hreflang and honest sources", async ({ request }) => {
  const pairs = [["/tr/ucretsiz-docker-hosting", "/en/free-docker-hosting"], ["/tr/heroku-alternatifi", "/heroku-alternative"], ["/tr/yapay-zeka-entegrasyonu", "/ai-integration"], ["/docs/tr/nextjs", "/docs/en/nextjs"]] as const;
  for (const [tr, en] of pairs) {
    for (const [path, lang] of [[tr, "tr"], [en, "en"]] as const) {
      const html = await (await request.get(path, { headers: { "Accept-Language": "" } })).text();
      expect(html, path).toContain(`rel="canonical" href="https://deployvera.com${path}"`);
      expect(hreflangs(html), path).toEqual([`tr=https://deployvera.com${tr}`, `en=https://deployvera.com${en}`, `x-default=https://deployvera.com${en}`]);
      expect(html, path).toContain(`<html lang="${lang}"`);
    }
  }
  const free = await (await request.get("/en/free-docker-hosting")).text();
  expect(free).toContain("no card");
  expect(free).not.toContain("0.5 vCPU, 512 MB RAM");
  expect(free).not.toMatch(/\$\s?\d+\s*\/\s*(mo|month)/i);
  const heroku = await (await request.get("/heroku-alternative")).text();
  expect(heroku).toContain("https://www.heroku.com/blog/an-update-on-heroku/");
  expect(heroku).toContain("February 6, 2026");
  const nextjs = await (await request.get("/docs/en/nextjs")).text();
  for (const needle of ["output: &#x27;standalone&#x27;", "HOSTNAME", "ISR", "next/image", "sharp"]) expect(nextjs, needle).toContain(needle.replace("&#x27;", "&#x27;"));
  const llms = await (await request.get("/llms.txt")).text();
  for (const url of ["/en/free-docker-hosting", "/tr/ucretsiz-docker-hosting", "/heroku-alternative", "/tr/heroku-alternatifi", "/docs/en/nextjs", "/docs/tr/nextjs", "/ai-integration", "/tr/yapay-zeka-entegrasyonu"]) expect(llms, url).toContain(`https://deployvera.com${url}`);
  const sitemap = await (await request.get("/sitemap.xml")).text();
  for (const url of ["/en/free-docker-hosting", "/tr/ucretsiz-docker-hosting", "/heroku-alternative", "/tr/heroku-alternatifi", "/docs/en/nextjs", "/docs/tr/nextjs", "/ai-integration", "/tr/yapay-zeka-entegrasyonu"]) expect(sitemap, url).toContain(`<loc>https://deployvera.com${url}</loc>`);
});

test("AI integration hub claims only what the MCP facts support", async ({ request }) => {
  const html = await (await request.get("/ai-integration")).text();
  for (const needle of ["https://mcp.deployvera.com/mcp", "https://claude.ai/directory/connectors/deployvera", "claude mcp add --transport http deployvera", "cursor.com/install-mcp", '"@type":"FAQPage"', '"@type":"HowTo"', 'href="/deploy-from-claude-code"', 'href="/docs/en/mcp"']) expect(html, needle).toContain(needle);
  expect(html).not.toMatch(/ChatGPT/i);
  const llms = await (await request.get("/llms.txt")).text();
  expect(llms).toContain("native, hosted MCP server");
});
