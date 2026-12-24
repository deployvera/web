import type { Route } from "./+types/ajanslar-icin";
import { MigrationGuidePage } from "../company/migration-guide";
import { agencyCopy, AGENCY_PATHS } from "../company/hosting-guides-copy";
import { AGENCY_ALTERNATES, alternateTags } from "../company/vercel-alternates";
import { canonicalTag, ogTags } from "../i18n/meta";

const path = AGENCY_PATHS.tr;
const { title, description } = agencyCopy.tr;

export function meta(_: Route.MetaArgs) {
  return [
    { title },
    { name: "description", content: description },
    canonicalTag(path),
    ...alternateTags(AGENCY_ALTERNATES),
    ...ogTags({ title, description, path, lang: "tr" }),
  ];
}

export default function Page() {
  return <MigrationGuidePage copies={agencyCopy} />;
}
