import type { Route } from "./+types/vercel-alternatifi";
import { VercelAlternativePage } from "../company/vercel-alternative";
import { canonicalTag, ogTags } from "../i18n/meta";
import { vercelAlternateTags } from "../company/vercel-alternates";

const path = "/tr/vercel-alternatifi";

export function meta(_: Route.MetaArgs) {
  return [
    { title },
    { name: "description", content: description },
    canonicalTag(path),
    ...vercelAlternateTags(),
    ...ogTags({ title, description, path, lang: "tr" }),
  ];
}

export default VercelAlternativePage;
