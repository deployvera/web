import { NOINDEX, publicationFor } from "./publication.server";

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
