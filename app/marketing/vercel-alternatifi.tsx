import type { Route } from "./+types/vercel-alternatifi";
import { VercelAlternativePage } from "../company/vercel-alternative";
import { canonicalTag, ogTags } from "../i18n/meta";

const path = "/tr/vercel-alternatifi";

export function meta(_: Route.MetaArgs) {
  return [
    { title },
    { name: "description", content: description },
    canonicalTag(path),
    ...ogTags({ title, description, path, lang: "tr" }),
  ];
}

export default VercelAlternativePage;
