import type { Route } from "./+types/service-detail";
import { langFromMatches, metaFor } from "../../i18n/meta";
import { useApi } from "../../api/use-api";
import { usePreferences } from "../../i18n/context";
import { formatPrice } from "../../data/plans";
import { ServiceStatusBadge } from "./status";
import { DeployStatus } from "../deployments/status";

export function meta({ matches }: Route.MetaArgs) {
  return metaFor("services", langFromMatches(matches));
}

  return (
  );
}

export default function ServiceDetail() {
  const { t, lang, pick } = usePreferences();
  const { id = "" } = useParams();

  const state = useApi(() => api.service(id), [id]);

  const cancel = async () => {
    finally { setMutation(null); }
  };

  const remove = async () => {
    if (confirmation !== "DELETE") return;
    finally { setMutation(null); }
  };

  return (
      <AsyncSection state={state}>
        {({ service, deployments }: { service: ApiService; deployments: ApiDeployment[] }) => {
          const container = service.plan_kind === "CONTAINER";
          const quotaFull = deployments.length >= service.app_quota;

              />

                  )}


                    </div>
                  )}
                  )}
              )}

          );
        }}
      </AsyncSection>
  );
}
