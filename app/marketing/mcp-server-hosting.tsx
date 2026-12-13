import type { Route } from "./+types/mcp-server-hosting";
import { MigrationGuidePage } from "../company/migration-guide";
import { mcpHostingCopy, MCP_HOSTING_PATH } from "../company/hosting-guides-copy";
import { MCP_HOSTING_ALTERNATES, alternateTags } from "../company/vercel-alternates";
import { canonicalTag, ogTags } from "../i18n/meta";

const path = MCP_HOSTING_PATH;
const { title, description } = mcpHostingCopy.en;

export function meta(_: Route.MetaArgs) {
  return [
    { title },
    { name: "description", content: description },
    canonicalTag(path),
    ...alternateTags(MCP_HOSTING_ALTERNATES),
    ...ogTags({ title, description, path, lang: "en" }),
  ];
}

export default function Page() {
  return <MigrationGuidePage copies={mcpHostingCopy} />;
}
