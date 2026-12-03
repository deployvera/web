import { internalBrandName, internalMode } from "../lib/internal-mode";
import { internalManifest } from "../lib/internal-manifest";

export function loader() {
  if (!internalMode) return new Response("Not found", { status: 404 });
  return new Response(JSON.stringify(internalManifest(internalBrandName)), {
    headers: { "Content-Type": "application/manifest+json; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}
