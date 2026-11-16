/**
 * sitemap.xml is generated from the same data the pages render from, so dates
 * and hreflang pairs cannot drift from the content. Sources are injected so the
 * builder stays a pure function (see tests/unit/sitemap.test.mjs).
 *
 * Only dates that are real are emitted: blog `updated`, docs VERIFIED_AT, the
 * legal document date. Static pages carry no lastmod rather than a guessed one.
 * changefreq/priority are ignored by Google and intentionally omitted.
 *
 * German and French Vercel-alternative pages are NOT listed: they are noindex
 * until a native speaker reviews them (see company/vercel-alternates.ts).
 */
export const SITEMAP_ORIGIN = "https://deployvera.com";

type Alternate = { hrefLang: string; path: string };
export type SitemapEntry = { path: string; lastmod?: string; alternates?: ReadonlyArray<Alternate> };

export type SitemapSources = {
  docs: Record<"tr" | "en", ReadonlyArray<{ slug: string }>>;
  verifiedAt: string;
  legal: ReadonlyArray<{ slug: string; updated: string }>;
  vercel: { modified: string; alternates: ReadonlyArray<Alternate> };
  /** Netlify and Supabase guides (tr + en pairs). */
  guides?: ReadonlyArray<{ modified: string; alternates: ReadonlyArray<Alternate> }>;
};

const TURKISH_MONTHS = ["ocak", "şubat", "mart", "nisan", "mayıs", "haziran", "temmuz", "ağustos", "eylül", "ekim", "kasım", "aralık"];

/** "15 Eylül 2026" -> "2026-09-15"; anything else -> undefined (no lastmod). */
export function isoFromTurkishDate(value: string): string | undefined {
  const match = /^(\d{1,2}) (\p{L}+) (\d{4})$/u.exec(value.trim());
  if (!match) return undefined;
  const month = TURKISH_MONTHS.indexOf(match[2].toLocaleLowerCase("tr-TR"));
  const day = Number(match[1]);
  if (month < 0 || day < 1 || day > 31) return undefined;
  return `${match[3]}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export function sitemapEntries(sources: SitemapSources): SitemapEntry[] {
  const home: Alternate[] = [
    { hrefLang: "tr", path: "/tr" },
    { hrefLang: "zh", path: "/zh" },
    { hrefLang: "x-default", path: "/" },
  ];
  const dockerHosting: Alternate[] = [
    { hrefLang: "tr", path: "/tr/docker-hosting" },
    { hrefLang: "en", path: "/en/docker-hosting" },
  ];
  const entries: SitemapEntry[] = [
    ...dockerHosting.map(({ path }) => ({ path, alternates: dockerHosting })),
    ...sources.vercel.alternates
      .filter((alternate) => alternate.hrefLang !== "x-default")
      .map(({ path }) => ({ path, lastmod: sources.vercel.modified, alternates: sources.vercel.alternates })),
    ...(sources.guides ?? []).flatMap((guide) =>
      guide.alternates
        .filter((alternate) => alternate.hrefLang !== "x-default")
        .map(({ path }) => ({ path, lastmod: guide.modified, alternates: guide.alternates })),
    ),
    { path: "/docker" },
    { path: "/about" },
    { path: "/contact" },
    { path: "/help" },
    { path: "/security" },
    { path: "/status" },
    { path: "/tools/compose-check" },
    { path: "/legal" },
    ...sources.legal.map((doc) => ({ path: `/legal/${doc.slug}`, lastmod: isoFromTurkishDate(doc.updated) })),
  ];
  // Docs exist as tr/en pairs with identical slugs; English is the x-default.
  for (const lang of ["tr", "en"] as const) {
    for (const { slug } of sources.docs[lang]) {
      const hasPair = sources.docs.tr.some((page) => page.slug === slug) && sources.docs.en.some((page) => page.slug === slug);
      entries.push({
        path: `/docs/${lang}/${slug}`,
        lastmod: sources.verifiedAt,
        alternates: hasPair
          ? [
              { hrefLang: "tr", path: `/docs/tr/${slug}` },
              { hrefLang: "en", path: `/docs/en/${slug}` },
              { hrefLang: "x-default", path: `/docs/en/${slug}` },
            ]
          : undefined,
      });
    }
  }
  return entries;
}

const escapeXml = (value: string) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function renderSitemap(entries: ReadonlyArray<SitemapEntry>): string {
  const body = entries.map(({ path, lastmod, alternates }) => {
    const parts = [`<loc>${escapeXml(SITEMAP_ORIGIN + path)}</loc>`];
    if (lastmod) parts.push(`<lastmod>${lastmod}</lastmod>`);
    for (const alternate of alternates ?? []) {
      parts.push(`<xhtml:link rel="alternate" hreflang="${alternate.hrefLang}" href="${escapeXml(SITEMAP_ORIGIN + alternate.path)}"/>`);
    }
    return `  <url>${parts.join("")}</url>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${body.join("\n")}\n</urlset>\n`;
}
