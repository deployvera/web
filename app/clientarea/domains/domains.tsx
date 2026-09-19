import type { Route } from "./+types/domains";
import { langFromMatches, metaFor } from "../../i18n/meta";
import { usePreferences } from "../../i18n/context";

export function meta({ matches }: Route.MetaArgs) {
  return metaFor("domains", langFromMatches(matches));
}

export default function Domains() {
  const { t } = usePreferences();

  return (
    <div className="space-y-8">
      </div>
    </div>
  );
}
