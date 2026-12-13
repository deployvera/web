import type { Route } from "./+types/zeabur-alternatifi";
import { MigrationGuidePage } from "../company/migration-guide";
import { zeaburCopy, ZEABUR_PATHS } from "../company/platform-shutdown-copy";
import { ZEABUR_ALTERNATES, alternateTags } from "../company/vercel-alternates";
import { canonicalTag, ogTags } from "../i18n/meta";

const path = ZEABUR_PATHS.tr;
const { title, description } = zeaburCopy.tr;

export function meta(_: Route.MetaArgs) {
  return [
    { title },
    { name: "description", content: description },
    canonicalTag(path),
    ...alternateTags(ZEABUR_ALTERNATES),
    ...ogTags({ title, description, path, lang: "tr" }),
  ];
}

export default function Page() {
  return <MigrationGuidePage copies={zeaburCopy} />;
}
