/**
 * hreflang family of the Vercel-alternative pages. German and French are left
 * out on purpose: those pages are noindex until a native speaker has reviewed
 * them, so they must not be advertised as alternates (see sitemap-data.ts).
 */
const ORIGIN = "https://deployvera.com";

/** Last substantive edit of the comparison pages (JSON-LD dateModified and sitemap lastmod). */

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
