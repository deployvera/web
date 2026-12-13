import type { Route } from "./+types/n8n-hosting";
import { MigrationGuidePage } from "../company/migration-guide";
import { n8nCopy, N8N_PATHS } from "../company/hosting-guides-copy";
import { N8N_ALTERNATES, alternateTags } from "../company/vercel-alternates";
import { canonicalTag, ogTags } from "../i18n/meta";

const path = N8N_PATHS.en;
const { title, description } = n8nCopy.en;

export function meta(_: Route.MetaArgs) {
  return [
    { title },
    { name: "description", content: description },
    canonicalTag(path),
    ...alternateTags(N8N_ALTERNATES),
    ...ogTags({ title, description, path, lang: "en" }),
  ];
}

export default function Page() {
  return <MigrationGuidePage copies={n8nCopy} />;
}
