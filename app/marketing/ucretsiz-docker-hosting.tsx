import type { Route } from "./+types/ucretsiz-docker-hosting";
import { MigrationGuidePage } from "../company/migration-guide";
import { freeHostingCopy, FREE_HOSTING_PATHS } from "../company/seo-pages-copy";
import { FREE_HOSTING_ALTERNATES, alternateTags } from "../company/vercel-alternates";
import { canonicalTag, ogTags } from "../i18n/meta";

const path = FREE_HOSTING_PATHS.tr;
const { title, description } = freeHostingCopy.tr;

export function meta(_: Route.MetaArgs) {
  return [
    { title },
    { name: "description", content: description },
    canonicalTag(path),
    ...alternateTags(FREE_HOSTING_ALTERNATES),
    ...ogTags({ title, description, path, lang: "tr" }),
  ];
}

export default function Page() {
  return <MigrationGuidePage copies={freeHostingCopy} />;
}
