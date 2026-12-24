import { expect, test } from "@playwright/test";

const head = (html: string) => html.replaceAll("&#x27;", "'");
const meta = (html: string, name: string) => new RegExp(`<meta name="${name}" content="([^"]*)"`).exec(head(html))?.[1];
const jsonLd = (html: string) =>
  [...html.matchAll(/<script type="application\/ld\+json">([^<]*)<\/script>/g)].flatMap((m) => {
    const parsed = JSON.parse(m[1].replaceAll("\\u003c", "<"));
    return parsed["@graph"] ?? [parsed];
  });
const types = (html: string) => jsonLd(html).map((node) => node["@type"]);

const pages = [
  { path: "/zeabur-alternative", lang: "en", h1: "Moving your Zeabur apps to DeployVera", hreflang: ["tr=https://deployvera.com/tr/zeabur-alternatifi", "en=https://deployvera.com/zeabur-alternative", "x-default=https://deployvera.com/zeabur-alternative"] },
  { path: "/tr/zeabur-alternatifi", lang: "tr", h1: "Zeabur uygulamalarını DeployVera’ya taşıyın", hreflang: ["tr=https://deployvera.com/tr/zeabur-alternatifi", "en=https://deployvera.com/zeabur-alternative", "x-default=https://deployvera.com/zeabur-alternative"] },
  { path: "/deno-deploy-alternative", lang: "en", h1: "Moving a Deno app from Deno Deploy to DeployVera", hreflang: ["en=https://deployvera.com/deno-deploy-alternative", "x-default=https://deployvera.com/deno-deploy-alternative"] },
  { path: "/for-agencies", lang: "en", h1: "Host your clients' bots and apps on one fixed bill", hreflang: ["tr=https://deployvera.com/tr/ajanslar-icin", "en=https://deployvera.com/for-agencies", "x-default=https://deployvera.com/for-agencies"] },
  { path: "/tr/ajanslar-icin", lang: "tr", h1: "Müşterilerinizin botlarını tek sabit faturada barındırın", hreflang: ["tr=https://deployvera.com/tr/ajanslar-icin", "en=https://deployvera.com/for-agencies", "x-default=https://deployvera.com/for-agencies"] },
  { path: "/n8n-hosting", lang: "en", h1: "Managed n8n hosting at a fixed monthly price", hreflang: ["tr=https://deployvera.com/tr/n8n-sunucu", "en=https://deployvera.com/n8n-hosting", "x-default=https://deployvera.com/n8n-hosting"] },
  { path: "/tr/n8n-sunucu", lang: "tr", h1: "Yönetilen n8n sunucusu, sabit aylık fiyat", hreflang: ["tr=https://deployvera.com/tr/n8n-sunucu", "en=https://deployvera.com/n8n-hosting", "x-default=https://deployvera.com/n8n-hosting"] },
  { path: "/mcp-server-hosting", lang: "en", h1: "Host your remote MCP server, always on", hreflang: ["en=https://deployvera.com/mcp-server-hosting", "x-default=https://deployvera.com/mcp-server-hosting"] },
] as const;

for (const page of pages) {
  test(`${page.path}: title, description, canonical, hreflang, H1 and JSON-LD are in the server-rendered HTML`, async ({ request }) => {
    const html = await (await request.get(page.path, { headers: { "Accept-Language": "" } })).text();
    const title = /<title>([^<]*)<\/title>/.exec(head(html))![1];
    expect(title.length).toBeLessThanOrEqual(65);
    expect(title.endsWith("DeployVera")).toBe(true);
    expect(meta(html, "description")!.length).toBeLessThanOrEqual(170);
    expect(html).toContain(`rel="canonical" href="https://deployvera.com${page.path}"`);
    expect([...html.matchAll(/<link rel="alternate" hrefLang="([^"]+)" href="([^"]+)"/gi)].map((m) => `${m[1]}=${m[2]}`)).toEqual(page.hreflang);
    expect(html).toContain(`<html lang="${page.lang}"`);
    expect(html).toContain(page.h1);
    expect(types(html)).toEqual(expect.arrayContaining(["TechArticle", "BreadcrumbList", "HowTo", "FAQPage"]));
    // The facts must not depend on JavaScript.
    expect(html).toContain("DeployVera");
    expect(html).toMatch(/Dockerfile/);
  });
}

test("the new pages hard-code no price and no trial length", async ({ request }) => {
  for (const { path } of pages) {
    const visible = (await (await request.get(path)).text()).replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, "");
    expect(visible, path).not.toMatch(/[$€₺]\s?\d|\d\s?(USD|TRY|TL)\b|\b14[- ]?(day|gün)/i);
    expect(visible, path).not.toMatch(/approved by|official partner|officially (supported|approved)|resmî (onay|ortak)/i);
  }
});

test("the home page ships Organization, SoftwareApplication and FAQPage JSON-LD", async ({ request }) => {
  const html = await (await request.get("/en")).text();
  const nodes = jsonLd(html);
  expect(nodes.map((node) => node["@type"])).toEqual(expect.arrayContaining(["Organization", "SoftwareApplication", "FAQPage", "WebSite"]));
  const org = nodes.find((node) => node["@type"] === "Organization");
  expect(org.sameAs).toEqual(expect.arrayContaining(["https://github.com/deployvera", "https://x.com/deployvera"]));
  expect(nodes.find((node) => node["@id"] === "https://deployvera.com/#product").name).toBe("DeployVera");
});

test("thin duplicate pages 301 to the pages they repeated", async ({ request }) => {
  const paas = await request.get("/deployvera-paas", { maxRedirects: 0, headers: { "Accept-Language": "" } });
  expect(paas.status()).toBe(301);
  expect(paas.headers()["location"]).toBe("/en/docker-hosting");
  const pricing = await request.get("/predictable-pricing-paas", { maxRedirects: 0 });
  expect(pricing.status()).toBe(301);
  expect(pricing.headers()["location"]).toBe("/docker");
});

test("the sitemap lists every URL once and includes the new pages", async ({ request }) => {
  const xml = await (await request.get("/sitemap.xml")).text();
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  expect(locs.filter((loc, i) => locs.indexOf(loc) !== i)).toEqual([]);
  for (const path of ["/n8n-hosting", "/tr/n8n-sunucu", "/mcp-server-hosting", "/for-agencies", "/tr/ajanslar-icin", "/zeabur-alternative", "/tr/zeabur-alternatifi", "/deno-deploy-alternative"]) expect(locs).toContain(`https://deployvera.com${path}`);
  expect(locs).not.toContain("https://deployvera.com/deployvera-paas");
});

test("llms.txt answers who, cost, limits and MCP hosting, and lists the new pages", async ({ request }) => {
  const text = await (await request.get("/llms.txt")).text();
  for (const needle of ["Who is it for?", "What does it cost?", "What are the limits?", "/n8n-hosting", "/mcp-server-hosting", "Studio, Agency and Private"]) expect(text, needle).toContain(needle);
});
