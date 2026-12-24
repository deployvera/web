import type { Route } from "./+types/supabase-gecis";
import { MigrationGuidePage } from "../company/migration-guide";
import { supabaseCopy, SUPABASE_PATHS } from "../company/migration-guides-copy";
import { SUPABASE_ALTERNATES, alternateTags } from "../company/vercel-alternates";
import { canonicalTag, ogTags } from "../i18n/meta";

const path = SUPABASE_PATHS.tr;
const { title, description } = supabaseCopy.tr;

export function meta(_: Route.MetaArgs) {
  return [
    { title },
    { name: "description", content: description },
    canonicalTag(path),
    ...alternateTags(SUPABASE_ALTERNATES),
    ...ogTags({ title, description, path, lang: "tr" }),
  ];
}

export default function Page() {
  return <MigrationGuidePage copies={supabaseCopy} />;
}
