import type { Route } from "./+types/deno-deploy-alternative";
import { MigrationGuidePage } from "../company/migration-guide";
import { denoDeployCopy, DENO_DEPLOY_PATH } from "../company/platform-shutdown-copy";
import { DENO_DEPLOY_ALTERNATES, alternateTags } from "../company/vercel-alternates";
import { canonicalTag, ogTags } from "../i18n/meta";

const path = DENO_DEPLOY_PATH;
const { title, description } = denoDeployCopy.en;

export function meta(_: Route.MetaArgs) {
  return [
    { title },
    { name: "description", content: description },
    canonicalTag(path),
    ...alternateTags(DENO_DEPLOY_ALTERNATES),
    ...ogTags({ title, description, path, lang: "en" }),
  ];
}

export default function Page() {
  return <MigrationGuidePage copies={denoDeployCopy} />;
}
