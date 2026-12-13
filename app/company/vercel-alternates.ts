/**
 * hreflang family of the Vercel-alternative pages. German and French are left
 * out on purpose: those pages are noindex until a native speaker has reviewed
 * them, so they must not be advertised as alternates (see sitemap-data.ts).
 */
const ORIGIN = "https://deployvera.com";

/** Last substantive edit of the comparison pages (JSON-LD dateModified and sitemap lastmod). */
export const VERCEL_PAGE_MODIFIED = "2026-11-16";

/** Netlify and Supabase pages were written on this date (their own sources are dated in docs/comparisons.ts). */
export const MIGRATION_PAGES_MODIFIED = "2026-11-16";

/** n8n and MCP-hosting guides, written 2026-11-25 (external sources read the same day). */
export const GEO_PAGES_MODIFIED = "2026-11-25";

export const VERCEL_ALTERNATES = [
  { hrefLang: "tr", path: "/tr/vercel-alternatifi" },
  { hrefLang: "en", path: "/vercel-alternative" },
  { hrefLang: "zh", path: "/zh/vercel-alternative" },
  { hrefLang: "x-default", path: "/vercel-alternative" },
] as const;

export function vercelAlternateTags() {
  return VERCEL_ALTERNATES.map(({ hrefLang, path }) => ({ tagName: "link", rel: "alternate", hrefLang, href: `${ORIGIN}${path}` }));
}

/** German and French pages stay reachable but out of the index. */
export const UNREVIEWED_PAGE_ROBOTS = { name: "robots", content: "noindex, follow" } as const;

/** tr, en and zh are indexed; de and fr exist at /de/... and /fr/... but are noindex and not listed (see INDEXED_LOCALES). */
export const NETLIFY_ALTERNATES = [
  { hrefLang: "tr", path: "/tr/netlify-alternatifi" },
  { hrefLang: "en", path: "/netlify-alternative" },
  { hrefLang: "zh", path: "/zh/netlify-alternative" },
  { hrefLang: "x-default", path: "/netlify-alternative" },
] as const;

export const SUPABASE_ALTERNATES = [
  { hrefLang: "tr", path: "/tr/supabase-gecis" },
  { hrefLang: "en", path: "/supabase-migration" },
  { hrefLang: "zh", path: "/zh/supabase-migration" },
  { hrefLang: "x-default", path: "/supabase-migration" },
] as const;

export const CLAUDE_CODE_ALTERNATES = [
  { hrefLang: "tr", path: "/tr/claude-code-ile-deploy" },
  { hrefLang: "en", path: "/deploy-from-claude-code" },
  { hrefLang: "zh", path: "/zh/deploy-from-claude-code" },
  { hrefLang: "x-default", path: "/deploy-from-claude-code" },
] as const;

/**
 * Locales whose new guide pages (Netlify, Supabase, Claude Code, MCP article) are indexed and
 * advertised in hreflang. German and French stay noindex until a native speaker has reviewed them,
 * the same rule as the Vercel page; add a code here to publish a locale.
 */
export const INDEXED_LOCALES = ["tr", "en", "zh"] as const;
export type GuideLocale = "de" | "fr" | "zh";
export const GUIDE_LOCALES: readonly GuideLocale[] = ["de", "fr", "zh"];
export const isIndexedLocale = (lang: string) => (INDEXED_LOCALES as readonly string[]).includes(lang);

/** tr + en only. */
export const FREE_HOSTING_ALTERNATES = [
  { hrefLang: "tr", path: "/tr/ucretsiz-docker-hosting" },
  { hrefLang: "en", path: "/en/free-docker-hosting" },
  { hrefLang: "x-default", path: "/en/free-docker-hosting" },
] as const;

export const AI_INTEGRATION_ALTERNATES = [
  { hrefLang: "tr", path: "/tr/yapay-zeka-entegrasyonu" },
  { hrefLang: "en", path: "/ai-integration" },
  { hrefLang: "x-default", path: "/ai-integration" },
] as const;

export const HEROKU_ALTERNATES = [
  { hrefLang: "tr", path: "/tr/heroku-alternatifi" },
  { hrefLang: "en", path: "/heroku-alternative" },
  { hrefLang: "x-default", path: "/heroku-alternative" },
] as const;

/** tr + en only. */
export const N8N_ALTERNATES = [
  { hrefLang: "tr", path: "/tr/n8n-sunucu" },
  { hrefLang: "en", path: "/n8n-hosting" },
  { hrefLang: "x-default", path: "/n8n-hosting" },
] as const;

/** tr + en only. */
export const AGENCY_ALTERNATES = [
  { hrefLang: "tr", path: "/tr/ajanslar-icin" },
  { hrefLang: "en", path: "/for-agencies" },
  { hrefLang: "x-default", path: "/for-agencies" },
] as const;

/** tr + en only. Written 2026-12-07 from the platforms' own announcements. */
export const ZEABUR_ALTERNATES = [
  { hrefLang: "tr", path: "/tr/zeabur-alternatifi" },
  { hrefLang: "en", path: "/zeabur-alternative" },
  { hrefLang: "x-default", path: "/zeabur-alternative" },
] as const;

/** English only: one self-canonical page. */
export const DENO_DEPLOY_ALTERNATES = [
  { hrefLang: "en", path: "/deno-deploy-alternative" },
  { hrefLang: "x-default", path: "/deno-deploy-alternative" },
] as const;

export const PLATFORM_SHUTDOWN_PAGES_MODIFIED = "2026-12-07";

/** English only: one self-canonical page, no translated counterpart. */
export const MCP_HOSTING_ALTERNATES = [
  { hrefLang: "en", path: "/mcp-server-hosting" },
  { hrefLang: "x-default", path: "/mcp-server-hosting" },
] as const;

export function alternateTags(alternates: ReadonlyArray<{ hrefLang: string; path: string }>) {
  return alternates.map(({ hrefLang, path }) => ({ tagName: "link", rel: "alternate", hrefLang, href: `${ORIGIN}${path}` }));
}

const GUIDE_SLUGS = [
  { tr: "/tr/netlify-alternatifi", en: "netlify-alternative" },
  { tr: "/tr/supabase-gecis", en: "supabase-migration" },
  { tr: "/tr/claude-code-ile-deploy", en: "deploy-from-claude-code" },
] as const;

const TR_EN_PAIRS = [
  { tr: "/tr/ucretsiz-docker-hosting", en: "/en/free-docker-hosting" },
  { tr: "/tr/heroku-alternatifi", en: "/heroku-alternative" },
  { tr: "/tr/yapay-zeka-entegrasyonu", en: "/ai-integration" },
  { tr: "/tr/n8n-sunucu", en: "/n8n-hosting" },
  { tr: "/tr/ajanslar-icin", en: "/for-agencies" },
  { tr: "/tr/zeabur-alternatifi", en: "/zeabur-alternative" },
] as const;

/** Language-switcher target for the Netlify, Supabase and Claude Code guides; null for any other path. */
export function guideCounterpartPath(pathname: string, target: string): string | null {
  for (const guide of GUIDE_SLUGS) {
    const own = [guide.tr, `/${guide.en}`, ...GUIDE_LOCALES.map((code) => `/${code}/${guide.en}`)];
    if (!own.includes(pathname)) continue;
    if (target === "tr") return guide.tr;
    return target === "de" || target === "fr" || target === "zh" ? `/${target}/${guide.en}` : `/${guide.en}`;
  }
  const pair = TR_EN_PAIRS.find((entry) => entry.tr === pathname || entry.en === pathname);
  if (pair) return target === "tr" ? pair.tr : pair.en;
  return null;
}
