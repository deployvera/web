import liveRobots from "./robots-live.txt?raw";
import { NOINDEX, publicationFor } from "./publication.server";

export function loader({ request }: { request: Request }) {
  const hidden = publicationFor(new URL(request.url)).noindex;
  // Crawlers must be allowed to fetch pages to see their noindex instruction.
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      ...(hidden ? { "X-Robots-Tag": NOINDEX } : {}),
    },
  });
}
