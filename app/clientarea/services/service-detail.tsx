import { Link, useNavigate, useParams } from "react-router";
import type { Route } from "./+types/service-detail";
import { langFromMatches, metaFor } from "../../i18n/meta";
import { apiMessage, type ApiMessage } from "../../api/errors";
import { usePreferences } from "../../i18n/context";
import { formatPrice } from "../../data/plans";
import { ServiceStatusBadge } from "./status";
import { DeployStatus } from "../deployments/status";
import { DatabaseReauthDialog } from "../databases/database-reauth";

  );
  const [error, setError] = useState<ApiMessage | null>(null);

    event.preventDefault();
    setError(null);
    try {
    } catch (caught) {
      setError(apiMessage(caught));
    } finally {
    }
  };

  return (
      )}
          </div>
      )}
  );
}

export default function ServiceDetail() {
  const { t, lang, pick } = usePreferences();
  const { id = "" } = useParams();
  const navigate = useNavigate();

  const state = useApi(() => api.service(id), [id]);
  const [mutationError, setMutationError] = useState<ApiMessage | null>(null);

    setMutation("cancel"); setMutationError(null);
    catch (error) { setMutationError(apiMessage(error)); }
    finally { setMutation(null); }
  };

  const remove = async () => {
    if (confirmation !== "DELETE") return;
    setMutation("delete"); setMutationError(null);
    try {
      // Kalıcı silme hizmeti TERMINATED durumuna geçirir ve detay uç noktası
      // artık bu kaydı döndürmez. Silinmiş detayı yeniden yüklemek 404 üretip
      // başarılı işlemi yanlışlıkla hata gibi gösteriyordu.
      navigate("/clientarea/services", { replace: true });
    }
    catch (error) { setMutationError(apiMessage(error)); }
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
