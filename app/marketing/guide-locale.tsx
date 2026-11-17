/** de, fr and zh versions of the Netlify, Supabase and Claude Code guides (route per language and guide, see routes.ts). */
import { useLocation } from "react-router";
import type { Route } from "./+types/guide-locale";
import { MigrationGuidePage } from "../company/migration-guide";
import { netlifyCopy, supabaseCopy } from "../company/migration-guides-copy";
import { claudeCodeCopy } from "../company/agent-guide-copy";
import { guidesDe } from "../company/i18n-de";
import { guidesFr } from "../company/i18n-fr";
import { guidesZh } from "../company/i18n-zh";
import { CLAUDE_CODE_ALTERNATES, NETLIFY_ALTERNATES, SUPABASE_ALTERNATES, UNREVIEWED_PAGE_ROBOTS, alternateTags, isIndexedLocale } from "../company/vercel-alternates";
import { canonicalTag, ogTags } from "../i18n/meta";

const PACKS = { de: guidesDe, fr: guidesFr, zh: guidesZh } as const;
const GUIDES = {
  "netlify-alternative": { key: "netlify", base: netlifyCopy, alternates: NETLIFY_ALTERNATES },
  "supabase-migration": { key: "supabase", base: supabaseCopy, alternates: SUPABASE_ALTERNATES },
  "deploy-from-claude-code": { key: "claudeCode", base: claudeCodeCopy, alternates: CLAUDE_CODE_ALTERNATES },
} as const;

function resolve(pathname: string) {
  const match = /^\/(de|fr|zh)\/(netlify-alternative|supabase-migration|deploy-from-claude-code)$/.exec(pathname);
  if (!match) throw new Response("Not found", { status: 404 });
  const lang = match[1] as keyof typeof PACKS;
  const guide = GUIDES[match[2] as keyof typeof GUIDES];
  return { lang, guide, copy: PACKS[lang][guide.key], path: pathname };
}

export function loader({ request }: Route.LoaderArgs) {
  resolve(new URL(request.url).pathname);
  return null;
}

export function meta({ location }: Route.MetaArgs) {
  const { lang, guide, copy, path } = resolve(location.pathname);
  const { title, description } = copy;
  return [
    { title }, { name: "description", content: description }, canonicalTag(path),
    ...(isIndexedLocale(lang) ? alternateTags(guide.alternates) : [UNREVIEWED_PAGE_ROBOTS]),
    ...ogTags({ title, description, path, lang }),
  ];
}

export default function Page() {
  const { lang, guide, copy } = resolve(useLocation().pathname);
  return <MigrationGuidePage copies={{ tr: guide.base.tr, en: guide.base.en, [lang]: copy } as Parameters<typeof MigrationGuidePage>[0]["copies"]} />;
}
