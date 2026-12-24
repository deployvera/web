import { useEffect, useState } from "react";
import { serviceTitle } from "../../lib/service-display";
import { ArrowRightLeft, ExternalLink, Save } from "lucide-react";
import { api, type ApiDeployment, type ApiService } from "../../api/client";
import { apiMessage } from "../../api/errors";
import { useApi } from "../../api/use-api";
import { usePreferences } from "../../i18n/context";
import { confirmAction } from "../../components/confirmation-dialog";
import { safeExternalUrl } from "../../lib/safe-external-url";
import { internalMode } from "../../lib/internal-mode";
import { Panel } from "../ui";
import { isTransitional } from "./status";
import type { DetailCtx, MoveProgress } from "./detail-context";

const actionClass =
  "inline-flex items-center gap-2 rounded-full border border-panel-border px-4 py-2 text-xs text-fg transition-colors hover:bg-panel-hover disabled:opacity-50";
const inputClass =
  "w-full rounded-xl border border-panel-border bg-panel-bg px-3.5 py-2 text-sm text-fg outline-none transition-colors placeholder:text-fg-subtle focus:border-accent/60";

const poolProblem = (service?: ApiService) =>
  service ? [service.resource_pool_state, service.disk_pool_state].find((state) => state === "ERROR" || state === "ATTACHING") : undefined;

/** Proje adı, depo/dal ve hizmet taşıma. Anchor: #deployment-settings. */
export function ProjectSettingsForm({
  ctx,
  services,
  servicesLoading,
  refreshServices,
  onMoveProgress,
  onMoveDialog,
  onBusy,
  onClearMessages,
}: {
  ctx: DetailCtx;
  services: ApiService[];
  servicesLoading: boolean;
  refreshServices: () => void;
  onMoveProgress: (update: (current: MoveProgress | null) => MoveProgress | null) => void;
  onMoveDialog: (open: boolean) => void;
  onBusy: (busy: boolean) => void;
  onClearMessages: () => void;
}) {
  const { t, pick } = usePreferences();
  const { item, access, busy, run, setDeployment } = ctx;
  const [projectName, setProjectName] = useState("");
  const [repoUrl, setRepoUrl] = useState("");
  const [repoBranch, setRepoBranch] = useState("main");
  const [targetServiceId, setTargetServiceId] = useState("");

  useEffect(() => {
    setProjectName(item.name ?? "");
    setRepoUrl(item.repo_url ?? "");
    setRepoBranch(item.branch ?? "main");
  }, [item.id, item.name, item.repo_url, item.branch]);
  useEffect(() => setTargetServiceId(item.service_id ?? ""), [item.id, item.service_id]);

  const branches = useApi(
    () => (item.commit_deploy_supported ? api.repositoryBranches(item.id).then((result) => result.branches) : Promise.resolve(item.branch ? [item.branch] : [])),
    [item.id, item.branch, item.commit_deploy_supported],
  );

  // ZIP projesinin kaynağı değişmez (API yalnız adı günceller): depo/dal alanları salt okunur gösterilir.
  const zipSource = item.source_provider === "ZIP";
  const repositoryUrl = zipSource ? null : safeExternalUrl(item.repo_url);
  const provider = (() => {
    try {
      const hostname = new URL(item.repo_url ?? "").hostname.toLowerCase();
      if (hostname === "github.com") return "GitHub";
      if (hostname === "gitlab.com") return "GitLab";
    } catch {
      // Eski veya özel bir depo adresinde API'den gelen sağlayıcıyı kullan.
    }
    if (item.source_provider === "GITHUB") return "GitHub";
    if (item.source_provider === "GITLAB") return "GitLab";
    if (item.source_provider === "GITEA") return "Gitea";
    if (zipSource) return "ZIP";
    return internalMode && item.repo_url ? "Gitea" : t("dp.publicRepository");
  })();
  const dirty = projectName.trim() !== item.name || repoUrl.trim() !== (item.repo_url ?? "") || repoBranch.trim() !== item.branch;
  const branchOptions = [...new Set([repoBranch, item.branch, ...(branches.data ?? [])].filter(Boolean))];
  const serviceOptions = services.filter((s) => s.id === item.service_id || (s.plan_kind === "CONTAINER" && s.status === "ACTIVE"));
  const selected = serviceOptions.find((s) => s.id === targetServiceId);
  const movePoolState = poolProblem(serviceOptions.find((s) => s.id === item.service_id)) || poolProblem(selected);
  const targetIsFull = selected ? Number(selected.deployment_count ?? 0) >= selected.app_quota && selected.id !== item.service_id : true;

  const move = async () => {
    if (!selected) return;
    const label = selected.label || pick(selected.plan_name);
    if (!(await confirmAction(t("dp.moveServiceConfirm", { service: label })))) return;
    onMoveProgress(() => ({ targetId: selected.id, targetLabel: label, requesting: true, error: null }));
    onMoveDialog(true);
    onBusy(true);
    onClearMessages();
    try {
      const result = await api.moveDeployment(item.id, selected.id);
      setDeployment(result.deployment);
      onMoveProgress((current) => current && { ...current, requesting: false });
    } catch (caught) {
      // Sağlayıcı yeniden başlatması istek zaman aşımından önce kabul edilmiş olabilir: kalıcı durumu oku, taşımayı asla otomatik yeniden deneme.
      let fresh: ApiDeployment | undefined;
      try { fresh = (await api.deployment(item.id)).deployment; setDeployment(fresh); } catch { /* son bilinen durum kalsın */ }
      onMoveProgress((current) => current && { ...current, requesting: false, error: fresh?.resource_move_source_service_id ? null : apiMessage(caught) });
    } finally {
      onBusy(false);
      refreshServices();
    }
  };

  return (
    <Panel id="deployment-settings" title={t("dp.projectSettings")} description={t("dp.projectSettingsLead")} className="scroll-mt-24">
      <form
        className="mt-5 grid gap-4"
        onSubmit={async (event) => {
          event.preventDefault();
          const name = projectName.trim();
          const repo = repoUrl.trim();
          const branch = repoBranch.trim();
          if (!name || !repo || !branch) return;
          if (repo !== item.repo_url && !(await confirmAction(t("dp.sourceChangeConfirm")))) return;
          void run(() => api.updateDeployment(item.id, { name, repoUrl: repo, branch }), t("dp.projectSettingsSaved"));
        }}
      >
        <label className="grid gap-1.5">
          <span className="text-xs text-panel-muted">{t("dp.projectDisplayName")}</span>
          <input type="text" maxLength={80} value={projectName} onChange={(e) => setProjectName(e.currentTarget.value)} disabled={busy} className={inputClass} />
          <span className="text-[11px] leading-relaxed text-fg-subtle">{t("dp.projectDisplayNameHint")}</span>
        </label>

        <label className="grid gap-1.5">
          <span className="flex items-center justify-between gap-3 text-xs text-panel-muted">
            {t("dp.repo")}
            <span className="rounded-full border border-panel-border bg-panel-bg px-2.5 py-1 text-[10px] font-medium text-fg">{t("dp.connectedVia", { provider })}</span>
          </span>
          <div className="flex gap-2">
            <input type="url" inputMode="url" autoCapitalize="none" autoCorrect="off" value={repoUrl} onChange={(e) => setRepoUrl(e.currentTarget.value)} disabled={busy || zipSource} className={inputClass} />
            {repositoryUrl && (
              <a href={repositoryUrl} target="_blank" rel="noreferrer" aria-label={t("dp.openRepository")} title={t("dp.openRepository")} className={`${actionClass} shrink-0`}>
                <ExternalLink size={14} />
              </a>
            )}
          </div>
        </label>

        <label className="grid gap-1.5 sm:max-w-md">
          <span className="text-xs text-panel-muted">{t("dp.branch")}</span>
          <select value={repoBranch} onChange={(e) => setRepoBranch(e.currentTarget.value)} disabled={busy || branches.loading || zipSource} className={`${inputClass} font-mono`}>
            {branchOptions.map((branch) => <option key={branch} value={branch}>{branch}</option>)}
          </select>
          {branches.loading && <span className="text-[11px] text-fg-subtle">{t("common.loading")}</span>}
        </label>

        {access.delete && (
          <div className="grid gap-3 rounded-xl border border-panel-border bg-panel-bg p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
            <label className="grid min-w-0 gap-1.5">
              <span className="text-xs text-panel-muted">{t("dp.moveService")}</span>
              <select
                value={targetServiceId}
                aria-describedby="deployment-move-hint"
                onChange={(e) => setTargetServiceId(e.currentTarget.value)}
                disabled={busy || servicesLoading || item.coolify_resource_kind === "SERVICE"}
                className={inputClass}
              >
                {serviceOptions.map((service) => {
                  const count = Number(service.deployment_count ?? 0);
                  const full = count >= service.app_quota && service.id !== item.service_id;
                  const pool = poolProblem(service);
                  const poolLabel = pool === "ATTACHING" ? t("dp.moveServicePoolAttaching") : pool === "ERROR" ? t("dp.moveServicePoolError") : "";
                  return (
                    <option key={service.id} value={service.id} disabled={full || (Boolean(pool) && service.id !== item.service_id)}>
                      {serviceTitle(service, service.plan_name ? pick(service.plan_name) : "")} · {count}/{service.app_quota} {t("dp.moveServiceApps")}{poolLabel ? ` · ${poolLabel}` : ""}
                    </option>
                  );
                })}
              </select>
            </label>
            <button
              type="button"
              disabled={busy || isTransitional(item.status) || !selected || targetIsFull || Boolean(movePoolState) || targetServiceId === item.service_id || item.coolify_resource_kind === "SERVICE"}
              onClick={() => void move()}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-accent/40 px-5 py-2 text-xs font-medium text-accent transition-colors hover:bg-accent/10 disabled:opacity-50"
            >
              <ArrowRightLeft size={13} />
              {t("dp.moveServiceAction")}
            </button>
            <p id="deployment-move-hint" className="text-xs leading-relaxed text-panel-muted sm:col-span-2">
              {item.coolify_resource_kind === "SERVICE"
                ? t("dp.moveServiceConnectorUnsupported")
                : movePoolState === "ATTACHING" ? t("dp.moveServicePoolAttachingHint")
                : movePoolState === "ERROR" ? t("dp.moveServicePoolErrorHint")
                : t("dp.moveServiceHint")}
            </p>
            {!internalMode && selected?.plan_id === "container-free" && item.plan_id !== "container-free" && (
              <p role="note" className="text-xs leading-relaxed text-warning sm:col-span-2">{t("dp.moveFreeNote")}</p>
            )}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-panel-border pt-4">
          <p className="text-xs text-fg-subtle">{t("dp.sourceChangeHint")}</p>
          <button type="submit" disabled={busy || !dirty || !projectName.trim() || !repoUrl.trim() || !repoBranch.trim()} className="nv-btn nv-btn-ghost panel-btn-sm inline-flex items-center gap-2 disabled:opacity-50">
            <Save size={13} />
            {t("dp.saveProjectSettings")}
          </button>
        </div>
      </form>
    </Panel>
  );
}
