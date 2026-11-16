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

export const NETLIFY_ALTERNATES = [
  { hrefLang: "tr", path: "/tr/netlify-alternatifi" },
  { hrefLang: "en", path: "/netlify-alternative" },
  { hrefLang: "x-default", path: "/netlify-alternative" },
] as const;

export const SUPABASE_ALTERNATES = [
  { hrefLang: "tr", path: "/tr/supabase-gecis" },
  { hrefLang: "en", path: "/supabase-migration" },
  { hrefLang: "x-default", path: "/supabase-migration" },
] as const;

export const CLAUDE_CODE_ALTERNATES = [
  { hrefLang: "tr", path: "/tr/claude-code-ile-deploy" },
  { hrefLang: "en", path: "/deploy-from-claude-code" },
  { hrefLang: "x-default", path: "/deploy-from-claude-code" },
] as const;

export function alternateTags(alternates: ReadonlyArray<{ hrefLang: string; path: string }>) {
  return alternates.map(({ hrefLang, path }) => ({ tagName: "link", rel: "alternate", hrefLang, href: `${ORIGIN}${path}` }));
}
