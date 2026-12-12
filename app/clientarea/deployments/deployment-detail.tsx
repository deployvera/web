import { useCallback, useEffect, useRef, useState } from "react";
import type { Route } from "./+types/deployment-detail";
import { langFromMatches, metaFor } from "../../i18n/meta";
import { useApi, usePolling } from "../../api/use-api";
import { apiMessage, type ApiMessage } from "../../api/errors";
import { onDeploymentUpdates } from "../../api/deployment-updates";
import { usePreferences } from "../../i18n/context";
import { EnvSection } from "./env";
import { DatabaseReauthDialog } from "../databases/database-reauth";
import { OWNER_ACCESS } from "./share-roles";

export function meta({ matches }: Route.MetaArgs) {
  return metaFor("deployments", langFromMatches(matches));
}

  useEffect(() => {
    const openTarget = () => {
      for (let el: Element | null | undefined = target; el; el = el.parentElement) if (el instanceof HTMLDetailsElement) el.open = true;
      const inner = target?.querySelector("details");
      if (inner) inner.open = true;
    };
    openTarget();
    window.addEventListener("hashchange", openTarget);
    return () => window.removeEventListener("hashchange", openTarget);
  }, []);
  const { t, pick } = usePreferences();
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const state = useApi(() => api.deployment(id).then((r) => r.deployment), [id]);
  // Proje paylaşımı: rol bilinene kadar sahip varsayılır; sunucu her istekte rolü yine denetler.
  const accessState = useApi(() => api.deploymentAccess(id), [id]);
  const servicesState = useApi(() => api.services().then((result) => result.services), []);
  const poolPreparationRunning = (servicesState.data ?? []).some(
    (service) => service.resource_pool_state === "ATTACHING" || service.disk_pool_state === "ATTACHING",
  );
  usePolling(() => void servicesState.refresh(), 15000, poolPreparationRunning);
  const [busy, setBusy] = useState(false);
  const [refreshVersion, setRefreshVersion] = useState(0);
  const [error, setError] = useState<ApiMessage | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [moveDialogOpen, setMoveDialogOpen] = useState(false);
  const [deleteReauthOpen, setDeleteReauthOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [logReauthOpen, setLogReauthOpen] = useState(false);
  const [logAccessToken, setLogAccessToken] = useState<string | null>(null);
  const [pendingLogBuildId, setPendingLogBuildId] = useState<string | null>(null);
  const logAccessTimerRef = useRef<number | null>(null);

  useEffect(() => { setMoveProgress(null); setMoveDialogOpen(false); }, [id]);

  const deployment = state.data;
  useEffect(() => onDeploymentUpdates((updates) => {
    const fresh = updates.find((item) => item.id === id);
    if (fresh && state.data) state.setData({ ...state.data, ...fresh });
  }), [id, state.data, state.setData]);
  useEffect(() => {
    // A short-lived grant is bound to exactly one deployment. Never carry it
    // across client-side navigation to another project's detail page.
    if (logAccessTimerRef.current !== null) window.clearTimeout(logAccessTimerRef.current);
    setLogAccessToken(null);
    setLogReauthOpen(false);
    return () => {
      if (logAccessTimerRef.current !== null) window.clearTimeout(logAccessTimerRef.current);
    };
  }, [id]);

  // Yeni oluşturulan dağıtımın ilk derlemesi bir kez tetiklenir.
  const triggered = useRef(false);
  useEffect(() => {
    if (triggered.current || !deployment || searchParams.get("deploy") !== "1") return;
    triggered.current = true;

    void (async () => {
      try {
        await api.redeploy(deployment.id);
        setNotice(t("dp.deployStarted"));
        await state.reload();
      } catch (caught) {
        setError(apiMessage(caught));
      } finally {
        // Sayfa yenilenince derleme tekrar tetiklenmesin.
        searchParams.delete("deploy");
        setSearchParams(searchParams, { replace: true });
      }
    })();
  }, [deployment, searchParams, setSearchParams, state, t]);

  /**
   * Coolify'daki gerçek durumu okuyup ekranı tazeler.
   *
   * Kaydımızdaki durum eskimiş olabilir: konteyner biz bakmıyorken çökmüş
   * olabilir ve veritabanı hâlâ "yayında" der. Bu yüzden sayfa açılışında
   * bir kez koşuluyor, sonra yalnızca hareket varken yoklanıyor.
   */
  const sync = useCallback(async () => {
    const { deployment: fresh } = await api.syncDeployment(id);
    state.setData(fresh);
  }, [id, state]);

  const refreshAll = async () => {
    // Alt bölümleri yeniden bağlamadan yenile: açık loglar ve form girdileri korunur.
    setRefreshVersion((version) => version + 1);
    await sync();
    refreshCommitFreshness();
  };

  // Otomatik yoklama kullanıcı arayüzünü hata durumuna geçirmesin; elle
  // yenilemede ise hata RefreshButton'a ulaşsın ki düğme her zaman açılsın.
  const syncQuietly = useCallback(() => {
    void sync().catch((error) => {
      const message = apiMessage(error);
      if (message.key === "err.adminUnlockRequired") setError(message);
      else console.warn("[deployment] senkronizasyon başarısız", message.code);
    });
  }, [sync]);

  // Sayfa açılışında bir kez: kayıttaki durum eskimişse hemen düzelsin.
  const syncedOnMount = useRef(false);
  useEffect(() => {
    if (syncedOnMount.current || !deployment) return;
    syncedOnMount.current = true;
    syncQuietly();
  }, [deployment, syncQuietly]);

  /**
   * Derleme sürerken 6 saniyede bir, durum durulduğunda 30 saniyede bir.
   * Seyrek de olsa sürdürmek gerekiyor: konteyner çökerse ya da dışarıdan
   * bir dağıtım başlarsa ekran sessizce yanlış kalmasın.
   */
  const transitional = deployment ? isTransitional(deployment.status) : false;
  usePolling(syncQuietly, transitional || deployment?.resource_move_source_service_id ? 6000 : 30000);

  const run = async (task: () => Promise<{ deployment: ApiDeployment }>, message?: string) => {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const { deployment: updated } = await task();
      state.setData(updated);
      setRefreshVersion((version) => version + 1);
      if (message) setNotice(message);
    } catch (caught) {
      setError(apiMessage(caught));
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    setDeleteConfirmOpen(true);
  };

  const removeAuthorized = async (token: string) => {
    setBusy(true);
    try {
      await api.removeDeployment(id, token);
      navigate("/clientarea/deployments");
    } catch (caught) {
      setError(apiMessage(caught));
      setBusy(false);
    }
  };


      <AsyncSection state={state}>
        {(item: ApiDeployment) => {
          const paymentBlocked = item.service_payment_overdue === true || (item.service_status !== "ACTIVE" && !adminSuspensionOverride);


            />
          );
        }}
      </AsyncSection>
      {deleteReauthOpen && (
        <DatabaseReauthDialog
          purpose="security"
          intent={databaseReauthIntent.deploymentDelete(id)}
          onClose={() => setDeleteReauthOpen(false)}
          onAuthorized={async (token) => {
            await removeAuthorized(token);
            setDeleteReauthOpen(false);
          }}
        />
      )}
      {deleteConfirmOpen && deployment && (
      )}
      {(deployment?.resource_move_source_service_id || moveProgress?.requesting) && !moveDialogOpen && (
        </button>
      )}
      {moveDialogOpen && deployment && <MoveProgressDialog deployment={deployment} progress={moveProgress} onClose={() => setMoveDialogOpen(false)} />}
      {logReauthOpen && (
        <DatabaseReauthDialog
          purpose="secrets"
          intent={databaseReauthIntent.deploymentLogs(id)}
          onClose={() => {
            setLogReauthOpen(false);
            setPendingLogBuildId(null);
          }}
          onAuthorized={async (token) => {
            setLogAccessToken(token);
            if (logAccessTimerRef.current !== null) window.clearTimeout(logAccessTimerRef.current);
            logAccessTimerRef.current = window.setTimeout(() => {
              setLogAccessToken(null);
              logAccessTimerRef.current = null;
            }, 4 * 60 * 1000 + 45 * 1000);
            setLogReauthOpen(false);
          }}
        />
      )}
    </div>
  );
}
