import type { Route } from "./+types/deployment-new";
import { langFromMatches, metaFor } from "../../i18n/meta";
import { usePreferences } from "../../i18n/context";
import { DatabaseReauthDialog } from "../databases/database-reauth";

export function meta({ matches }: Route.MetaArgs) {
  return metaFor("deployments", langFromMatches(matches));
}



  return (

                  {t("sv.orderTitle")}
                </Link>
              }
            />
          ),
        }}
      >
      </AsyncSection>
      {disconnectReauth && (
        <DatabaseReauthDialog
          purpose="security"
          onAuthorized={async (token) => {
          }}
        />
      )}
    </div>
  );
}
