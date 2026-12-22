import { useState } from "react";
import { Eye, RefreshCw } from "lucide-react";
import { api } from "../../api/client";
import { useApi, usePolling } from "../../api/use-api";
import { usePreferences } from "../../i18n/context";
import { confirmAction } from "../../components/confirmation-dialog";
import { Card, Grid } from "../ui";
import { BuildsSection } from "./builds";
import { ContainerWorkspace } from "./container-workspace";
import { LogArchiveView } from "./log-archive-view";
import { LogOutput } from "./log-output";
import { SecurityCard } from "./security-card";
import { detailCopy } from "./detail-copy";
import type { DetailCtx } from "./detail-context";

const actionClass =
  "inline-flex items-center gap-2 rounded-full border border-panel-border px-4 py-2 text-xs text-fg transition-colors hover:bg-panel-hover disabled:opacity-50";

function LogSection({
  className = "",
  deploymentId,
  refreshVersion,
  sensitiveAccessToken,
  onRequestSensitiveAccess,
}: {
  className?: string;
  deploymentId: string;
  refreshVersion: number;
  sensitiveAccessToken: string | null;
  onRequestSensitiveAccess: () => void;
}) {
  const { t, pick } = usePreferences();
  const [archive, setArchive] = useState(false);
  const state = useApi(
    () =>
      sensitiveAccessToken
        ? api.deploymentLogs(deploymentId, 300, sensitiveAccessToken).then((r) => {
            const payload = r.logs;
            return typeof payload === "string" ? payload : (payload?.logs ?? "");
          })
        : Promise.resolve(""),
    [deploymentId, refreshVersion, sensitiveAccessToken],
  );
  usePolling(() => void state.refresh(), 10000, Boolean(sensitiveAccessToken) && !archive);

  return (
    <Card className={`min-w-0 p-5 sm:p-6 ${className}`} data-testid="container-logs">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-medium text-fg">{t("dp.logs")}</h2>
        {sensitiveAccessToken ? (
          !archive && <button type="button" onClick={() => void state.reload()} className={actionClass}>
            <RefreshCw size={13} />
            {t("dp.refresh")}
          </button>
        ) : (
          <button type="button" onClick={onRequestSensitiveAccess} className={actionClass}>
            <Eye size={13} />
            {pick(detailCopy.unlockLogs)}
          </button>
        )}
      </div>

      {/* Kayıt makine çıktısı: çevrilmez, tek aralıklı yazıyla ve kendi kaydırma alanında gösterilir. */}
      {sensitiveAccessToken && (
        <div role="group" aria-label={t("dp.logs")} className="mt-3 flex flex-wrap gap-2">
          {[false, true].map((older) => (
            <button key={String(older)} type="button" aria-pressed={archive === older} onClick={() => setArchive(older)} className={`${actionClass} aria-pressed:border-accent aria-pressed:bg-panel-hover`}>
              {pick(older ? detailCopy.olderLogs : detailCopy.liveLogs)}
            </button>
          ))}
        </div>
      )}
      {sensitiveAccessToken && archive ? (
        <LogArchiveView key={deploymentId} deploymentId={deploymentId} token={sensitiveAccessToken} onRequestAccess={onRequestSensitiveAccess} />
      ) : sensitiveAccessToken ? (
        <LogOutput className="mt-4 max-h-96 overflow-auto rounded-xl bg-panel-bg p-4 font-mono text-[11px] leading-relaxed text-panel-muted">
          {state.data?.trim() || t("dp.logsEmpty")}
        </LogOutput>
      ) : (
        <p className="mt-4 rounded-xl border border-panel-border bg-panel-bg p-4 text-xs leading-relaxed text-panel-muted">{pick(detailCopy.logsLocked)}</p>
      )}
    </Card>
  );
}

/** Derlemeler, günlükler ve terminal. Başarısız derleme ve güvenlik engeli bu sekmede ve özet durumunda görünür. */
export function ActivityTab({
  ctx,
  logAccessToken,
  pendingLogBuildId,
  onPendingLogBuild,
  onRequestLogAccess,
}: {
  ctx: DetailCtx;
  logAccessToken: string | null;
  pendingLogBuildId: string | null;
  onPendingLogBuild: (buildId: string | null) => void;
  onRequestLogAccess: () => void;
}) {
  const { t, pick } = usePreferences();
  const { item, access, busy, paymentBlocked, run, refreshVersion } = ctx;
  const showSecurity = item.coolify_resource_kind !== "SERVICE";
  const canCommitDeploy =
    access.deploy &&
    (item.commit_deploy_supported || item.source_provider === "GITHUB" || item.source_provider === "GITLAB" || item.source_provider === "GITEA");

  return (
    <div data-testid="deployment-main-column" className="min-w-0">
      <Grid cols={2}>
        <div data-testid="deployment-activity" className="dv-span-full min-w-0">
          <BuildsSection
            deploymentId={item.id}
            sourceProvider={item.source_provider}
            repoUrl={item.repo_url}
            refreshVersion={refreshVersion}
            rollbackDisabled={busy || paymentBlocked || !access.deploy}
            cancelDisabled={busy || !access.deploy}
            onCancel={(build) => run(() => api.cancelBuild(item.id, build.id), t("dp.buildCancelled"))}
            onRetry={() => run(() => api.redeploy(item.id), t("dp.deployStarted"))}
            pendingLogBuildId={pendingLogBuildId}
            onSensitiveAccessOpened={() => onPendingLogBuild(null)}
            onRollback={async (build) => {
              const commit = build.commit ?? "";
              if (!(await confirmAction(t("dp.rollbackConfirm", { commit })))) return;
              await run(() => api.rollbackBuild(item.id, build.id), t("dp.rollbackStarted", { commit }));
            }}
            onDeployCommit={
              canCommitDeploy
                ? async (commit) => {
                    if (!(await confirmAction(t("dp.commitDeployConfirm", { commit: commit.shortSha })))) return;
                    await run(() => api.deployRepositoryCommit(item.id, commit.sha), t("dp.commitDeployStarted", { commit: commit.shortSha }));
                  }
                : undefined
            }
            sensitiveAccessToken={logAccessToken}
            onRequestSensitiveAccess={(buildId) => {
              onPendingLogBuild(buildId);
              onRequestLogAccess();
            }}
          />
        </div>
        {showSecurity && <SecurityCard deploymentId={item.id} refreshKey={refreshVersion} />}
        <LogSection
          className={showSecurity ? "" : "dv-span-full"}
          deploymentId={item.id}
          refreshVersion={refreshVersion}
          sensitiveAccessToken={logAccessToken}
          onRequestSensitiveAccess={() => {
            onPendingLogBuild(null);
            onRequestLogAccess();
          }}
        />
        {access.manage && (
          <section id="container-workspace" aria-label={pick(detailCopy.workspace)} className="dv-span-full min-w-0 scroll-mt-24">
            <ContainerWorkspace deployment={item} />
          </section>
        )}
      </Grid>
    </div>
  );
}
