import type { Route } from "./+types/domains";
import { langFromMatches, metaFor } from "../../i18n/meta";
import { usePreferences } from "../../i18n/context";

export function meta({ matches }: Route.MetaArgs) {
  return metaFor("domains", langFromMatches(matches));
}


  const { t } = usePreferences();

  return (

              ))}
        </div>
    </div>
  );
}
