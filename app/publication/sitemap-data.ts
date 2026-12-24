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
  /** `slug` is the Turkish slug (/tr/blog/<slug>); `enSlug` the English one (/blog/<enSlug>). */
  blog: ReadonlyArray<{ slug: string; enSlug: string; updated: string }>;
  docs: Record<"tr" | "en", ReadonlyArray<{ slug: string }>>;
  verifiedAt: string;
  legal: ReadonlyArray<{ slug: string; updated: string }>;
  vercel: { modified: string; alternates: ReadonlyArray<Alternate> };
  /** Netlify and Supabase guides (tr + en pairs). */
  /** Indexed de/fr/zh docs articles beyond tr/en (today: the zh MCP article): [language, slug]. */
  localizedDocs?: ReadonlyArray<readonly [string, string]>;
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
    { hrefLang: "en", path: "/" },
    { hrefLang: "zh", path: "/zh" },
    { hrefLang: "x-default", path: "/" },
  ];
  const dockerHosting: Alternate[] = [
    { hrefLang: "tr", path: "/tr/docker-hosting" },
    { hrefLang: "en", path: "/en/docker-hosting" },
  ];
  const blogIndex: Alternate[] = [
    { hrefLang: "tr", path: "/tr/blog" },
    { hrefLang: "en", path: "/blog" },
    { hrefLang: "x-default", path: "/blog" },
  ];
  // Trust page: tr, en and zh are indexed; de/fr are noindex and therefore not listed.
  const trust: Alternate[] = [
    { hrefLang: "tr", path: "/tr/guven" },
    { hrefLang: "en", path: "/en/trust" },
    { hrefLang: "zh", path: "/zh/trust" },
    { hrefLang: "x-default", path: "/en/trust" },
  ];
  // Open-source programme: same indexing rule as the trust page.
  const openSource: Alternate[] = [
    { hrefLang: "tr", path: "/tr/acik-kaynak" },
    { hrefLang: "en", path: "/en/open-source" },
    { hrefLang: "zh", path: "/zh/open-source" },
    { hrefLang: "x-default", path: "/en/open-source" },
  ];
  const entries: SitemapEntry[] = [
    ...["/", "/tr", "/zh"].map((path) => ({ path, alternates: home })),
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
    // x-default points at /blog, which is also the en entry: list each URL once.
    ...blogIndex.filter((alternate) => alternate.hrefLang !== "x-default").map(({ path }) => ({ path, alternates: blogIndex })),
    ...sources.blog.flatMap((post) => {
      const alternates: Alternate[] = [
        { hrefLang: "tr", path: `/tr/blog/${post.slug}` },
        { hrefLang: "en", path: `/blog/${post.enSlug}` },
        { hrefLang: "x-default", path: `/blog/${post.enSlug}` },
      ];
      const lastmod = ISO_DATE.test(post.updated) ? post.updated : undefined;
      return [`/tr/blog/${post.slug}`, `/blog/${post.enSlug}`].map((path) => ({ path, lastmod, alternates }));
    }),
    { path: "/about" },
    { path: "/contact" },
    { path: "/help" },
    { path: "/security" },
    ...trust.filter((alternate) => alternate.hrefLang !== "x-default").map(({ path }) => ({ path, alternates: trust })),
    ...openSource.filter((alternate) => alternate.hrefLang !== "x-default").map(({ path }) => ({ path, alternates: openSource })),
    { path: "/status" },
    { path: "/tools/compose-check" },
    { path: "/legal" },
    ...sources.legal.map((doc) => ({ path: `/legal/${doc.slug}`, lastmod: isoFromTurkishDate(doc.updated) })),
  ];
  const localized = sources.localizedDocs ?? [];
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
              ...localized.filter(([, localizedSlug]) => localizedSlug === slug).map(([code]) => ({ hrefLang: code, path: `/docs/${code}/${slug}` })),
              { hrefLang: "x-default", path: `/docs/en/${slug}` },
            ]
          : undefined,
      });
    }
  }
  for (const [code, slug] of localized) {
    entries.push({
      path: `/docs/${code}/${slug}`,
      lastmod: sources.verifiedAt,
      alternates: [
        { hrefLang: "tr", path: `/docs/tr/${slug}` },
        { hrefLang: "en", path: `/docs/en/${slug}` },
        ...localized.filter(([, localizedSlug]) => localizedSlug === slug).map(([otherCode]) => ({ hrefLang: otherCode, path: `/docs/${otherCode}/${slug}` })),
        { hrefLang: "x-default", path: `/docs/en/${slug}` },
      ],
    });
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
