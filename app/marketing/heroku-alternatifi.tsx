import type { Route } from "./+types/heroku-alternatifi";
import { MigrationGuidePage } from "../company/migration-guide";
import { herokuCopy, HEROKU_PATHS } from "../company/seo-pages-copy";
import { HEROKU_ALTERNATES, alternateTags } from "../company/vercel-alternates";
import { canonicalTag, ogTags } from "../i18n/meta";

const path = HEROKU_PATHS.tr;
const { title, description } = herokuCopy.tr;

export function meta(_: Route.MetaArgs) {
  return [
    { title },
    { name: "description", content: description },
    canonicalTag(path),
    ...alternateTags(HEROKU_ALTERNATES),
    ...ogTags({ title, description, path, lang: "tr" }),
  ];
}

export default function Page() {
  return <MigrationGuidePage copies={herokuCopy} />;
}
