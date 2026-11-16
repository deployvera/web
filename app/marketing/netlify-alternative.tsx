import type { Route } from "./+types/netlify-alternative";
import { MigrationGuidePage } from "../company/migration-guide";
import { netlifyCopy, NETLIFY_PATHS } from "../company/migration-guides-copy";
import { NETLIFY_ALTERNATES, alternateTags } from "../company/vercel-alternates";
import { canonicalTag, ogTags } from "../i18n/meta";

const path = NETLIFY_PATHS.en;
const { title, description } = netlifyCopy.en;

export function meta(_: Route.MetaArgs) {
  return [
    { title },
    { name: "description", content: description },
    canonicalTag(path),
    ...alternateTags(NETLIFY_ALTERNATES),
    ...ogTags({ title, description, path, lang: "en" }),
  ];
}

export default function Page() {
  return <MigrationGuidePage copies={netlifyCopy} />;
}
