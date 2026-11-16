import { BLOG_POSTS } from "../company/blog-posts";
import { documentation, VERIFIED_AT } from "../docs/content";
import { LEGAL_DOCUMENTS } from "../legal/documents";
import { NOINDEX, publicationFor } from "./publication.server";
import { renderSitemap, sitemapEntries } from "./sitemap-data";

const liveSitemap = renderSitemap(
  sitemapEntries({
    docs: documentation,
    verifiedAt: VERIFIED_AT,
    legal: LEGAL_DOCUMENTS,
    vercel: { modified: VERCEL_PAGE_MODIFIED, alternates: VERCEL_ALTERNATES },
    guides: [
      { modified: MIGRATION_PAGES_MODIFIED, alternates: NETLIFY_ALTERNATES },
      { modified: MIGRATION_PAGES_MODIFIED, alternates: SUPABASE_ALTERNATES },
      { modified: MIGRATION_PAGES_MODIFIED, alternates: CLAUDE_CODE_ALTERNATES },
    ],
  }),
);

export function loader({ request }: { request: Request }) {
  const hidden = publicationFor(new URL(request.url)).noindex;
  return new Response(hidden ? '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" />' : liveSitemap, {
    status: hidden ? 410 : 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      ...(hidden ? { "X-Robots-Tag": NOINDEX } : {}),
    },
  });
}
