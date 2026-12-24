import type { Route } from "./+types/supabase-migration";
import { MigrationGuidePage } from "../company/migration-guide";
import { supabaseCopy, SUPABASE_PATHS } from "../company/migration-guides-copy";
import { SUPABASE_ALTERNATES, alternateTags } from "../company/vercel-alternates";
import { canonicalTag, ogTags } from "../i18n/meta";

const path = SUPABASE_PATHS.en;
const { title, description } = supabaseCopy.en;

export function meta(_: Route.MetaArgs) {
  return [
    { title },
    { name: "description", content: description },
    canonicalTag(path),
    ...alternateTags(SUPABASE_ALTERNATES),
    ...ogTags({ title, description, path, lang: "en" }),
  ];
}

export default function Page() {
  return <MigrationGuidePage copies={supabaseCopy} />;
}
