import assert from "node:assert/strict";
import test from "node:test";
import { isoFromTurkishDate, renderSitemap, sitemapEntries } from "../../app/publication/sitemap-data.ts";
import { documentation, VERIFIED_AT } from "../../app/docs/content.ts";
import { LEGAL_DOCUMENTS } from "../../app/legal/documents.ts";

const vercel = {
  modified: "2026-10-07",
  alternates: [
    { hrefLang: "tr", path: "/tr/vercel-alternatifi" },
    { hrefLang: "en", path: "/vercel-alternative" },
    { hrefLang: "zh", path: "/zh/vercel-alternative" },
    { hrefLang: "x-default", path: "/vercel-alternative" },
  ],
};
const sources = {
  blog: [{ slug: "yazi-a", enSlug: "post-a", updated: "2026-10-07" }, { slug: "yazi-b", enSlug: "post-b", updated: "not a date" }],
  docs: documentation,
  verifiedAt: VERIFIED_AT,
  legal: LEGAL_DOCUMENTS,
  vercel,
  guides: [
    { modified: "2026-11-16", alternates: [{ hrefLang: "tr", path: "/tr/netlify-alternatifi" }, { hrefLang: "en", path: "/netlify-alternative" }, { hrefLang: "x-default", path: "/netlify-alternative" }] },
    { modified: "2026-11-16", alternates: [{ hrefLang: "tr", path: "/tr/supabase-gecis" }, { hrefLang: "en", path: "/supabase-migration" }, { hrefLang: "x-default", path: "/supabase-migration" }] },
    { modified: "2026-11-16", alternates: [{ hrefLang: "tr", path: "/tr/claude-code-ile-deploy" }, { hrefLang: "en", path: "/deploy-from-claude-code" }, { hrefLang: "x-default", path: "/deploy-from-claude-code" }] },
  ],
};
const xml = renderSitemap(sitemapEntries(sources));
const urlBlock = (path) => xml.split("<url>").find((block) => block.includes(`<loc>https://deployvera.com${path}</loc>`));

test("Turkish legal dates become ISO dates; unknown formats get no lastmod", () => {
  assert.equal(isoFromTurkishDate("15 Eylül 2026"), "2026-09-15");
  assert.equal(isoFromTurkishDate("1 Ocak 2027"), "2027-01-01");
  assert.equal(isoFromTurkishDate("Eylül 2026"), undefined);
  assert.equal(isoFromTurkishDate("32 Eylül 2026"), undefined);
});

test("blog posts use their real updated date and never a guessed one", () => {
  assert.match(urlBlock("/blog/post-a"), /<lastmod>2026-10-07<\/lastmod>/);
  assert.match(urlBlock("/tr/blog/yazi-a"), /<lastmod>2026-10-07<\/lastmod>/);
  assert.doesNotMatch(urlBlock("/blog/post-b"), /lastmod/);
  assert.doesNotMatch(urlBlock("/tr/blog/yazi-b"), /lastmod/);
  assert.doesNotMatch(urlBlock("/about"), /lastmod/);
});

test("every docs page is listed in both languages with lastmod = VERIFIED_AT and reciprocal hreflang", () => {
  for (const { slug } of documentation.en) {
    for (const lang of ["tr", "en"]) {
      const block = urlBlock(`/docs/${lang}/${slug}`);
      assert.ok(block, `${lang}/${slug} missing`);
      assert.ok(block.includes(`<lastmod>${VERIFIED_AT}</lastmod>`));
      assert.ok(block.includes(`hreflang="tr" href="https://deployvera.com/docs/tr/${slug}"`));
      assert.ok(block.includes(`hreflang="en" href="https://deployvera.com/docs/en/${slug}"`));
      assert.ok(block.includes(`hreflang="x-default" href="https://deployvera.com/docs/en/${slug}"`));
    }
  }
});

test("compose tool, docker hosting pair, legal documents and home alternates are present", () => {
  assert.ok(urlBlock("/tools/compose-check"));
  assert.match(urlBlock("/en/docker-hosting"), /hreflang="tr" href="https:\/\/deployvera.com\/tr\/docker-hosting"/);
  assert.match(urlBlock("/tr/docker-hosting"), /hreflang="en" href="https:\/\/deployvera.com\/en\/docker-hosting"/);
  for (const doc of LEGAL_DOCUMENTS) assert.ok(urlBlock(`/legal/${doc.slug}`), doc.slug);
  assert.match(urlBlock("/tr"), /hreflang="x-default" href="https:\/\/deployvera.com\/"/);
});

test("unreviewed German and French Vercel pages are not listed or advertised; tr/en/zh are", () => {
  assert.doesNotMatch(xml, /\/de\/vercel-alternative|\/fr\/vercel-alternative|hreflang="(de|fr)"/);
  for (const path of ["/tr/vercel-alternatifi", "/vercel-alternative", "/zh/vercel-alternative"]) {
    assert.match(urlBlock(path), /<lastmod>2026-10-07<\/lastmod>/);
    assert.match(urlBlock(path), /hreflang="x-default"/);
  }
});

test("changefreq and priority are not emitted and the document is well formed", () => {
  assert.doesNotMatch(xml, /changefreq|priority/);
  assert.equal((xml.match(/<url>/g) ?? []).length, (xml.match(/<\/url>/g) ?? []).length);
  assert.ok(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>'));
});

test("Netlify, Supabase and Claude Code guides are listed as tr/en pairs with reciprocal hreflang and x-default", () => {
  for (const [tr, en] of [["/tr/netlify-alternatifi", "/netlify-alternative"], ["/tr/supabase-gecis", "/supabase-migration"], ["/tr/claude-code-ile-deploy", "/deploy-from-claude-code"]]) {
    for (const path of [tr, en]) {
      const block = urlBlock(path);
      assert.ok(block, `${path} missing`);
      assert.match(block, /<lastmod>2026-11-16<\/lastmod>/);
      assert.ok(block.includes(`hreflang="tr" href="https://deployvera.com${tr}"`));
      assert.ok(block.includes(`hreflang="en" href="https://deployvera.com${en}"`));
      assert.ok(block.includes(`hreflang="x-default" href="https://deployvera.com${en}"`));
      assert.doesNotMatch(block, /hreflang="(de|fr|zh)"/);
    }
  }
});

test("the MCP docs article is listed for both languages with reciprocal hreflang", () => {
  for (const lang of ["tr", "en"]) {
    const block = urlBlock(`/docs/${lang}/mcp`);
    assert.ok(block, `/docs/${lang}/mcp missing`);
    assert.ok(block.includes('hreflang="tr" href="https://deployvera.com/docs/tr/mcp"'));
    assert.ok(block.includes('hreflang="en" href="https://deployvera.com/docs/en/mcp"'));
  }
});

test("every blog post is listed under its tr and en URL with reciprocal tr/en/x-default hreflang; the old shared URL is gone", () => {
  for (const [trPath, enPath] of [["/tr/blog/yazi-a", "/blog/post-a"], ["/tr/blog/yazi-b", "/blog/post-b"]]) {
    for (const path of [trPath, enPath]) {
      const block = urlBlock(path);
      assert.ok(block, path);
      assert.ok(block.includes(`hreflang="tr" href="https://deployvera.com${trPath}"`), path);
      assert.ok(block.includes(`hreflang="en" href="https://deployvera.com${enPath}"`), path);
      assert.ok(block.includes(`hreflang="x-default" href="https://deployvera.com${enPath}"`), path);
    }
  }
  assert.equal(urlBlock("/blog/yazi-a"), undefined);
  for (const path of ["/tr/blog", "/blog"]) {
    assert.ok(urlBlock(path).includes('hreflang="tr" href="https://deployvera.com/tr/blog"'));
    assert.ok(urlBlock(path).includes('hreflang="en" href="https://deployvera.com/blog"'));
  }
});

test("zh guides and the zh MCP article are listed with reciprocal hreflang; de and fr never are", async () => {
  const { NETLIFY_ALTERNATES, SUPABASE_ALTERNATES, CLAUDE_CODE_ALTERNATES } = await import("../../app/company/vercel-alternates.ts");
  const real = renderSitemap(sitemapEntries({ ...sources, localizedDocs: [["zh", "mcp"]], guides: [NETLIFY_ALTERNATES, SUPABASE_ALTERNATES, CLAUDE_CODE_ALTERNATES].map((alternates) => ({ modified: "2026-11-16", alternates })) }));
  const block = (path) => real.split("<url>").find((b) => b.includes(`<loc>https://deployvera.com${path}</loc>`));
  for (const slug of ["netlify-alternative", "supabase-migration", "deploy-from-claude-code"]) {
    assert.ok(block(`/zh/${slug}`), slug);
    assert.ok(block(`/${slug}`).includes(`hreflang="zh" href="https://deployvera.com/zh/${slug}"`), slug);
  }
  assert.ok(block("/docs/zh/mcp").includes('hreflang="en" href="https://deployvera.com/docs/en/mcp"'));
  assert.ok(block("/docs/en/mcp").includes('hreflang="zh" href="https://deployvera.com/docs/zh/mcp"'));
  assert.doesNotMatch(real, /\/(de|fr)\/(netlify|supabase|deploy)|\/docs\/(de|fr)\//);
});

test("free hosting, Heroku and Next.js pages are listed as tr/en pairs with reciprocal hreflang", async () => {
  const { FREE_HOSTING_ALTERNATES, HEROKU_ALTERNATES, AI_INTEGRATION_ALTERNATES } = await import("../../app/company/vercel-alternates.ts");
  const real = renderSitemap(sitemapEntries({ ...sources, guides: [FREE_HOSTING_ALTERNATES, HEROKU_ALTERNATES, AI_INTEGRATION_ALTERNATES].map((alternates) => ({ modified: "2026-11-16", alternates })) }));
  const block = (path) => real.split("<url>").find((b) => b.includes(`<loc>https://deployvera.com${path}</loc>`));
  for (const [tr, en] of [["/tr/ucretsiz-docker-hosting", "/en/free-docker-hosting"], ["/tr/heroku-alternatifi", "/heroku-alternative"], ["/tr/yapay-zeka-entegrasyonu", "/ai-integration"], ["/docs/tr/nextjs", "/docs/en/nextjs"]]) {
    for (const path of [tr, en]) {
      assert.ok(block(path), path);
      assert.ok(block(path).includes(`hreflang="tr" href="https://deployvera.com${tr}"`), path);
      assert.ok(block(path).includes(`hreflang="en" href="https://deployvera.com${en}"`), path);
      assert.ok(block(path).includes(`hreflang="x-default" href="https://deployvera.com${en}"`), path);
    }
  }
});

test("every URL is listed once (the /blog hreflang self-reference does not duplicate it)", () => {
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  assert.deepEqual(locs.filter((loc, index) => locs.indexOf(loc) !== index), []);
  assert.equal(locs.filter((loc) => loc === "https://deployvera.com/blog").length, 1);
});

test("redirected thin pages are not listed", () => {
  assert.equal(urlBlock("/deployvera-paas"), undefined);
  assert.equal(urlBlock("/predictable-pricing-paas"), undefined);
});

test("n8n pair and the English-only MCP hosting page carry the right hreflang", async () => {
  const { N8N_ALTERNATES, MCP_HOSTING_ALTERNATES } = await import("../../app/company/vercel-alternates.ts");
  const real = renderSitemap(sitemapEntries({ ...sources, guides: [N8N_ALTERNATES, MCP_HOSTING_ALTERNATES].map((alternates) => ({ modified: "2026-11-25", alternates })) }));
  const block = (path) => real.split("<url>").find((b) => b.includes(`<loc>https://deployvera.com${path}</loc>`));
  for (const path of ["/tr/n8n-sunucu", "/n8n-hosting"]) {
    assert.ok(block(path), path);
    assert.ok(block(path).includes('hreflang="tr" href="https://deployvera.com/tr/n8n-sunucu"'), path);
    assert.ok(block(path).includes('hreflang="en" href="https://deployvera.com/n8n-hosting"'), path);
    assert.ok(block(path).includes('hreflang="x-default" href="https://deployvera.com/n8n-hosting"'), path);
  }
  assert.ok(block("/mcp-server-hosting").includes('hreflang="en" href="https://deployvera.com/mcp-server-hosting"'));
  assert.doesNotMatch(block("/mcp-server-hosting"), /hreflang="tr"/);
});
