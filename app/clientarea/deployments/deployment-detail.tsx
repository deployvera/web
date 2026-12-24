import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router";
import { RefreshCw } from "lucide-react";
import type { Route } from "./+types/deployment-detail";
import { langFromMatches, metaFor } from "../../i18n/meta";
import { api, databaseReauthIntent, type ApiDeployment } from "../../api/client";
import { useApi, usePolling } from "../../api/use-api";
import { apiMessage, type ApiMessage } from "../../api/errors";
import { onDeploymentUpdates } from "../../api/deployment-updates";
import { usePreferences } from "../../i18n/context";
import { safeExternalUrl } from "../../lib/safe-external-url";
import { AsyncSection, DetailLayout, StatusPill, type DetailTab } from "../ui";
import { refreshCommitFreshness } from "./commit-freshness-badge";
import { EnvSection } from "./env";
import { isTransitional } from "./status";
import { ReauthWindowNotice } from "../reauth-window-notice";
import { DatabaseReauthDialog } from "../databases/database-reauth";
import { OWNER_ACCESS } from "./share-roles";
import { MoveProgressDialog } from "./move-progress-dialog";
import { DetailSummary } from "./detail-summary";
import { OverviewTab } from "./detail-overview-tab";
import { ActivityTab } from "./detail-activity-tab";
import { AccessTab } from "./detail-access-tab";
import { SettingsTab } from "./detail-settings-tab";
import { DeleteDeploymentDialog } from "./detail-delete-dialog";
import { detailCopy } from "./detail-copy";
import type { DetailCtx, MoveProgress } from "./detail-context";

export function meta({ matches }: Route.MetaArgs) {
  return metaFor("deployments", langFromMatches(matches));
}

/** Eski çapalar (#technical-settings gibi) kapalı bir <details> içindeki öğeyi hedefliyorsa kapsayıcıları açar. */
function useOpenHashTarget() {
  useEffect(() => {
    const openTarget = () => {
      const target = document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
      for (let el: Element | null | undefined = target; el; el = el.parentElement) if (el instanceof HTMLDetailsElement) el.open = true;
      const inner = target?.querySelector("details");
      if (inner) inner.open = true;
    };
    openTarget();
    window.addEventListener("hashchange", openTarget);
    return () => window.removeEventListener("hashchange", openTarget);
  }, []);
}

export default function DeploymentDetail() {
  useOpenHashTarget();
  const { t, pick } = usePreferences();
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const state = useApi(() => api.deployment(id).then((r) => r.deployment), [id]);
  // Proje paylaşımı: rol bilinene kadar sahip varsayılır; sunucu her istekte rolü yine denetler.
  const accessState = useApi(() => api.deploymentAccess(id), [id]);
  // Beklenmeyen biçimde bir yanıt (rol yok) yüklenirken olduğu gibi sahip varsayılır; sunucu yine denetler.
  const access = accessState.data?.role ? accessState.data : OWNER_ACCESS;
  const servicesState = useApi(() => api.services().then((result) => result.services), []);
  const poolPreparationRunning = (servicesState.data ?? []).some(
    (service) => service.resource_pool_state === "ATTACHING" || service.disk_pool_state === "ATTACHING",
  );
  usePolling(() => void servicesState.refresh(), 15000, poolPreparationRunning);
  const [busy, setBusy] = useState(false);
  const [refreshVersion, setRefreshVersion] = useState(0);
  const [error, setError] = useState<ApiMessage | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [moveProgress, setMoveProgress] = useState<MoveProgress | null>(null);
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


  return (
    <div>
      <AsyncSection state={state}>
        {(item: ApiDeployment) => {
          // Ödeme gecikmesi (SUSPENDED) ya da deneme süresi bitimi: sunucu start/redeploy'u zaten
          // reddediyor, düğmeler burada önden kapanır. Backend yalnızca gerçek admin rolü için,
          // kendi eski ücretli hizmetinin ödeme kaynaklı SUSPENDED durumunu aşar; UI aynı koşulu kullanır.
          const adminSuspensionOverride = item.user_is_admin === true && item.service_status === "SUSPENDED" && item.service_is_trial !== true;
          const paymentBlocked = item.service_payment_overdue === true || (item.service_status !== "ACTIVE" && !adminSuspensionOverride);
          const projectUrl = item.exposure === "PRIVATE" ? null : item.custom_domain ? safeExternalUrl(item.custom_domain, true) : safeExternalUrl(item.domain);
          const ctx: DetailCtx = { item, access, busy, paymentBlocked, refreshVersion, run, refreshAll, setDeployment: state.setData };
          const openLogAccess = () => setLogReauthOpen(true);

          const tabs: DetailTab[] = [
            {
              id: "overview",
              label: pick(detailCopy.tabOverview),
              content: <OverviewTab ctx={ctx} />,
            },
            {
              id: "activity",
              label: pick(detailCopy.tabActivity),
              // Dar sekme çubuğunda yer açmak için kısa rozet; metin ekran okuyucuya kalır (ödeme uyarısı özette her sekmede görünür).
              badge: item.status === "FAILED" ? <StatusPill tone="danger">!<span className="sr-only">{t("dp.failed")}</span></StatusPill> : undefined,
              content: <ActivityTab ctx={ctx} logAccessToken={logAccessToken} pendingLogBuildId={pendingLogBuildId} onPendingLogBuild={setPendingLogBuildId} onRequestLogAccess={openLogAccess} />,
            },
            ...(access.manage
              ? [
                  {
                    id: "environment",
                    label: pick(detailCopy.tabEnv),
                    content: (
                      <div id="environment" className="scroll-mt-6">
                        <EnvSection deploymentId={item.id} refreshVersion={refreshVersion} onApplied={(fresh) => state.setData(fresh)} />
                      </div>
                    ),
                  },
                ]
              : []),
            { id: "access", label: pick(detailCopy.tabAccess), content: <AccessTab ctx={ctx} /> },
            ...(access.manage
              ? [
                  {
                    id: "settings",
                    label: pick(detailCopy.tabSettings),
                    content: (
                      <SettingsTab
                        ctx={ctx}
                        services={servicesState.data ?? []}
                        servicesLoading={servicesState.loading}
                        refreshServices={() => void servicesState.refresh().catch(() => {})}
                        onMoveProgress={setMoveProgress}
                        onMoveDialog={setMoveDialogOpen}
                        onBusy={setBusy}
                        onClearMessages={() => { setError(null); setNotice(null); }}
                        onDelete={remove}
                      />
                    ),
                  },
                ]
              : []),
          ];

          return (
            <DetailLayout
              label={pick(detailCopy.sections)}
              defaultTab="overview"
              summary={<DetailSummary ctx={ctx} projectUrl={projectUrl} error={error} notice={notice} lastLoadedAt={state.lastLoadedAt} />}
              tabs={tabs}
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
        <DeleteDeploymentDialog
          name={deployment.name}
          onCancel={() => setDeleteConfirmOpen(false)}
          onContinue={() => { setDeleteConfirmOpen(false); setDeleteReauthOpen(true); }}
        />
      )}
      {(deployment?.resource_move_source_service_id || moveProgress?.requesting) && !moveDialogOpen && (
        <button type="button" onClick={() => setMoveDialogOpen(true)} className="mt-6 inline-flex items-center gap-2 rounded-full border border-panel-border px-4 py-2 text-xs text-fg transition-colors hover:bg-panel-hover">
          <RefreshCw size={14} />
          {pick(detailCopy.trackMove)}
        </button>
      )}
      {moveDialogOpen && deployment && <MoveProgressDialog deployment={deployment} progress={moveProgress} onClose={() => setMoveDialogOpen(false)} />}
      <ReauthWindowNotice className="mt-4" />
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
