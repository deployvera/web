import liveText from "./llms-live.txt?raw";
import { NOINDEX, publicationFor } from "./publication.server";

export function loader({ request }: { request: Request }) {
  const hidden = publicationFor(new URL(request.url)).noindex;
  return new Response(hidden ? "DeployVera — coming soon.\n" : liveText, {
    status: hidden ? 410 : 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      ...(hidden ? { "X-Robots-Tag": NOINDEX } : {}),
    },
  });
}
