import { confirmAction, promptAction } from "../../components/confirmation-dialog";
import { FREE_PLAN_ID, freePlanCopy } from "../../data/free-plan";
import { Link, useNavigate, useParams } from "react-router";
import type { Route } from "./+types/service-detail";
import { langFromMatches, metaFor } from "../../i18n/meta";
import { api, databaseReauthIntent, type ApiDeployment, type ApiService } from "../../api/client";
import { apiMessage, type ApiMessage } from "../../api/errors";
import { usePreferences } from "../../i18n/context";
import { AdminUnlockHint } from "../admin-unlock-context";
import { formatPlanCpu, formatPlanMemory } from "../../i18n/config";
import { formatPrice } from "../../data/plans";
import { internalMode } from "../../lib/internal-mode";
import { ServiceStatusBadge } from "./status";
import { DeployStatus } from "../deployments/status";
import { DatabaseReauthDialog } from "../databases/database-reauth";


export function meta({ matches }: Route.MetaArgs) {
  return metaFor("services", langFromMatches(matches));
}

  return (
  );
}

  const { t, pick } = usePreferences();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ApiMessage | null>(null);

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await api.renameService(service.id, draft.trim());
      await onSaved();
      setEditing(false);
    } catch (caught) {
      setError(apiMessage(caught));
    } finally {
      setBusy(false);
    }
  };

  return (
      {editing && (
          <div className="flex gap-2">
          </div>
        </form>
      )}
  );
}

export default function ServiceDetail() {
  const { t, lang, pick } = usePreferences();
  const { id = "" } = useParams();
  const navigate = useNavigate();

  const state = useApi(() => api.service(id), [id]);
  const [mutationError, setMutationError] = useState<ApiMessage | null>(null);
  const [dangerReauth, setDangerReauth] = useState<"cancel" | "delete" | null>(null);

  const openPortal = async () => {
    setMutation("portal"); setMutationError(null);
    try {
      const { url } = await api.paddlePortal();
      window.location.assign(url);
    } catch (error) {
      setMutationError(apiMessage(error));
      setMutation(null);
    }
  };

    if (!(await confirmAction(t("svc.cancelConfirm")))) return;
    setDangerReauth("cancel");
  };

  const cancelAuthorized = async (token: string) => {
    setMutation("cancel"); setMutationError(null);
    try { await api.cancelService(id, token); await state.reload(); }
    catch (error) { setMutationError(apiMessage(error)); }
    finally { setMutation(null); }
  };

  const remove = async () => {
    const confirmation = (await promptAction(t("svc.deleteConfirm")));
    if (confirmation !== "DELETE") return;
    setDangerReauth("delete");
  };

  const removeAuthorized = async (token: string) => {
    setMutation("delete"); setMutationError(null);
    try {
      await api.deleteServiceResources(id, token);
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

                  {!internalMode && service.period_ends_at && (
                  )}



                    </div>
                  )}
                  )}
              )}

          );
        }}
      </AsyncSection>
      {dangerReauth && (
        <DatabaseReauthDialog
          purpose="security"
          intent={dangerReauth === "cancel"
            ? databaseReauthIntent.serviceCancel(id)
            : databaseReauthIntent.serviceDelete(id)}
          onClose={() => setDangerReauth(null)}
          onAuthorized={async (token) => {
            if (dangerReauth === "cancel") await cancelAuthorized(token);
            else await removeAuthorized(token);
            setDangerReauth(null);
          }}
        />
      )}
  );
}
