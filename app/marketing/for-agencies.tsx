import type { Route } from "./+types/for-agencies";
import { MigrationGuidePage } from "../company/migration-guide";
import { agencyCopy, AGENCY_PATHS } from "../company/hosting-guides-copy";
import { AGENCY_ALTERNATES, alternateTags } from "../company/vercel-alternates";
import { canonicalTag, ogTags } from "../i18n/meta";

const path = AGENCY_PATHS.en;
const { title, description } = agencyCopy.en;

export function meta(_: Route.MetaArgs) {
  return [
    { title },
    { name: "description", content: description },
    canonicalTag(path),
    ...alternateTags(AGENCY_ALTERNATES),
    ...ogTags({ title, description, path, lang: "en" }),
  ];
}

export default function Page() {
  return <MigrationGuidePage copies={agencyCopy} />;
}
