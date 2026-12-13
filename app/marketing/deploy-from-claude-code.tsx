import type { Route } from "./+types/deploy-from-claude-code";
import { MigrationGuidePage } from "../company/migration-guide";
import { claudeCodeCopy, CLAUDE_CODE_PATHS } from "../company/agent-guide-copy";
import { CLAUDE_CODE_ALTERNATES, alternateTags } from "../company/vercel-alternates";
import { canonicalTag, ogTags } from "../i18n/meta";

const path = CLAUDE_CODE_PATHS.en;
const { title, description } = claudeCodeCopy.en;

export function meta(_: Route.MetaArgs) {
  return [
    { title },
    { name: "description", content: description },
    canonicalTag(path),
    ...alternateTags(CLAUDE_CODE_ALTERNATES),
    ...ogTags({ title, description, path, lang: "en" }),
  ];
}

export default function Page() {
  return <MigrationGuidePage copies={claudeCodeCopy} />;
}
