import type { Route } from "./+types/deployments";
import { langFromMatches, metaFor } from "../../i18n/meta";
import { usePreferences } from "../../i18n/context";

export function meta({ matches }: Route.MetaArgs) {
  return metaFor("deployments", langFromMatches(matches));
}

export default function Deployments() {

  return (
    <div className="space-y-8">
      <PageHeader
        title={t("dp.title")}
        description={t("dp.lead")}
      />




                >
            </div>
    </div>
  );
}
