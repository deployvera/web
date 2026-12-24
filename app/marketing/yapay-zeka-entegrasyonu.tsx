import type { Route } from "./+types/yapay-zeka-entegrasyonu";
import { MigrationGuidePage } from "../company/migration-guide";
import { aiIntegrationCopy, AI_INTEGRATION_PATHS } from "../company/ai-integration-copy";
import { AI_INTEGRATION_ALTERNATES, alternateTags } from "../company/vercel-alternates";
import { canonicalTag, ogTags } from "../i18n/meta";

const path = AI_INTEGRATION_PATHS.tr;
const { title, description } = aiIntegrationCopy.tr;

export function meta(_: Route.MetaArgs) {
  return [
    { title },
    { name: "description", content: description },
    canonicalTag(path),
    ...alternateTags(AI_INTEGRATION_ALTERNATES),
    ...ogTags({ title, description, path, lang: "tr" }),
  ];
}

export default function Page() {
  return <MigrationGuidePage copies={aiIntegrationCopy} />;
}
