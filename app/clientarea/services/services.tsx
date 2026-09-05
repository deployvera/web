import type { Route } from "./+types/services";
import { langFromMatches, metaFor } from "../../i18n/meta";
import { usePreferences } from "../../i18n/context";

export function meta({ matches }: Route.MetaArgs) {
  return metaFor("services", langFromMatches(matches));
}


export default function Services() {

  return (
    <div className="space-y-8">
      <PageHeader
        action={
        }
      />


                  </div>


                </div>
    </div>
  );
}
