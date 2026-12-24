import liveRobots from "./robots-live.txt?raw";
import { internalMode } from "../lib/internal-mode";
import { NOINDEX, publicationFor } from "./publication.server";

export function loader({ request }: { request: Request }) {
  const hidden = publicationFor(new URL(request.url)).noindex;
  // Crawlers must be allowed to fetch pages to see their noindex instruction.
  return new Response(internalMode ? "User-agent: *\nDisallow: /\n" : hidden ? "User-agent: *\nAllow: /\n" : liveRobots, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
      ...(hidden ? { "X-Robots-Tag": NOINDEX } : {}),
    },
  });
}
