import { BLOG_POSTS } from "../company/blog-posts";
import { blogEnSlug } from "../company/blog-paths";
import { CLAUDE_CODE_ALTERNATES, ZEABUR_ALTERNATES, DENO_DEPLOY_ALTERNATES, PLATFORM_SHUTDOWN_PAGES_MODIFIED, AGENCY_ALTERNATES, MCP_HOSTING_ALTERNATES, N8N_ALTERNATES, AI_INTEGRATION_ALTERNATES, FREE_HOSTING_ALTERNATES, HEROKU_ALTERNATES, GEO_PAGES_MODIFIED, MIGRATION_PAGES_MODIFIED, NETLIFY_ALTERNATES, SUPABASE_ALTERNATES, VERCEL_ALTERNATES, VERCEL_PAGE_MODIFIED } from "../company/vercel-alternates";
import { documentation, VERIFIED_AT } from "../docs/content";
import { LEGAL_DOCUMENTS } from "../legal/documents";
import { NOINDEX, publicationFor } from "./publication.server";
import { renderSitemap, sitemapEntries } from "./sitemap-data";

const liveSitemap = renderSitemap(
  sitemapEntries({
    blog: BLOG_POSTS.map((post) => ({ slug: post.slug, enSlug: blogEnSlug(post), updated: post.updated })),
    docs: documentation,
    verifiedAt: VERIFIED_AT,
    legal: LEGAL_DOCUMENTS,
    vercel: { modified: VERCEL_PAGE_MODIFIED, alternates: VERCEL_ALTERNATES },
    localizedDocs: [["zh", "mcp"], ["zh", "database-and-worker"], ["zh", "error-tracking"]],
    guides: [
      { modified: MIGRATION_PAGES_MODIFIED, alternates: NETLIFY_ALTERNATES },
      { modified: MIGRATION_PAGES_MODIFIED, alternates: SUPABASE_ALTERNATES },
      { modified: MIGRATION_PAGES_MODIFIED, alternates: CLAUDE_CODE_ALTERNATES },
      { modified: MIGRATION_PAGES_MODIFIED, alternates: FREE_HOSTING_ALTERNATES },
      { modified: MIGRATION_PAGES_MODIFIED, alternates: HEROKU_ALTERNATES },
      { modified: MIGRATION_PAGES_MODIFIED, alternates: AI_INTEGRATION_ALTERNATES },
      { modified: GEO_PAGES_MODIFIED, alternates: N8N_ALTERNATES },
      { modified: GEO_PAGES_MODIFIED, alternates: MCP_HOSTING_ALTERNATES },
      { modified: GEO_PAGES_MODIFIED, alternates: AGENCY_ALTERNATES },
      { modified: PLATFORM_SHUTDOWN_PAGES_MODIFIED, alternates: ZEABUR_ALTERNATES },
      { modified: PLATFORM_SHUTDOWN_PAGES_MODIFIED, alternates: DENO_DEPLOY_ALTERNATES },
    ],
  }),
);

export function loader({ request }: { request: Request }) {
  const hidden = publicationFor(new URL(request.url)).noindex;
  return new Response(hidden ? '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" />' : liveSitemap, {
    status: hidden ? 410 : 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": hidden ? "no-store" : "public, max-age=3600",
      ...(hidden ? { "X-Robots-Tag": NOINDEX } : {}),
    },
  });
}
