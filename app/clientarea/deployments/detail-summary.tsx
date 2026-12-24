import { useState } from "react";
import { Link } from "react-router";
import { Check, Copy, ExternalLink, Play, RotateCw } from "lucide-react";
import { ApiErrorText } from "../../api/error-text";
import type { ApiMessage } from "../../api/errors";
import { api } from "../../api/client";
import { usePreferences } from "../../i18n/context";
import { DateText, TimeAgo } from "../../components/datetime";
import { internalMode } from "../../lib/internal-mode";
import { EXISTING_RESOURCE_HINT, EXISTING_RESOURCE_LABEL } from "../../shared/existing-resource";
import { OverflowMenu, RefreshButton, SummaryCard, type MenuItem } from "../ui";
import { CommitFreshnessBadge } from "./commit-freshness-badge";
import { DeployStatus, RuntimeNotice, isTransitional } from "./status";
import { BlockNotice } from "./block-notice";
import { isLocked } from "./block-reason";
import { PreflightNotice } from "./preflight-notice";
import { detailCopy } from "./detail-copy";
import type { DetailCtx } from "./detail-context";

/**
 * Sol yapışkan özet: ad, durum, adres, tek lime ana eylem, kilit sayılar.
 * Uyarılar (çalışma hatası, ön kontrol, ödeme, eylem hatası) her sekmede görünsün diye burada durur.
 */
export function DetailSummary({
  ctx,
  projectUrl,
  error,
  notice,
  lastLoadedAt,
}: {
  ctx: DetailCtx;
  projectUrl: string | null;
  error: ApiMessage | null;
  notice: string | null;
  lastLoadedAt?: number | null;
}) {
  const { t, pick } = usePreferences();
  const { item, access, busy, paymentBlocked, run } = ctx;
  const [copied, setCopied] = useState(false);
  const live = item.status === "LIVE";
  const actionable = access.deploy;

  const redeploy = () => run(() => api.redeploy(item.id), t("dp.deployStarted"));
  const startStop = () => run(() => api.deploymentAction(item.id, item.status === "STOPPED" ? "start" : "stop"));

  const stopped = item.status === "STOPPED";
  const startBlocked = busy || paymentBlocked || isLocked(item);
  const kind = live && projectUrl ? "open" : actionable ? (stopped ? "start" : "redeploy") : null;
  const primary =
    kind === "open" && projectUrl ? (
      <a href={projectUrl} target="_blank" rel="noreferrer" className="nv-btn nv-btn-primary">
        <ExternalLink size={14} aria-hidden="true" />
        {t("dp.openProject")}
      </a>
    ) : kind ? (
      <button type="button" disabled={startBlocked} onClick={kind === "start" ? startStop : redeploy} className="nv-btn nv-btn-primary">
        {kind === "start" ? <Play size={14} aria-hidden="true" /> : <RotateCw size={14} aria-hidden="true" />}
        {t(kind === "start" ? "dp.start" : "dp.redeploy")}
      </button>
    ) : null;

  // Ana düğmede olmayan eylemler menüde; tek lime düğme kuralı.
  const menu: MenuItem[] = actionable
    ? [
        ...(kind !== "redeploy" ? [{ label: t("dp.redeploy"), onSelect: () => void redeploy(), disabled: startBlocked }] : []),
        ...(stopped
          ? kind !== "start" ? [{ label: t("dp.start"), onSelect: () => void startStop(), disabled: startBlocked }] : []
          : [{ label: t("dp.stop"), onSelect: () => void startStop(), disabled: busy }]),
        { label: t("dp.restart"), onSelect: () => void run(() => api.deploymentAction(item.id, "restart")), disabled: startBlocked },
      ]
    : [];
  const secondary = (
    <div className="flex items-center gap-2">
      <RefreshButton onRefresh={ctx.refreshAll} lastLoadedAt={lastLoadedAt ?? undefined} />
      {menu.length > 0 && <OverflowMenu items={menu} label={pick(detailCopy.moreActions)} />}
    </div>
  );

  return (
    <SummaryCard
      eyebrow={item.adopted ? <span title={pick(EXISTING_RESOURCE_HINT)}>{pick(EXISTING_RESOURCE_LABEL)}</span> : pick(detailCopy.project)}
      title={item.name}
      status={
        <div className="flex min-w-0 max-w-full flex-col items-start gap-1">
          <DeployStatus status={item.status} lastError={item.last_error} blocked={item.quarantined_at ? "quarantine" : null} pendingCommitAt={item.pending_commit_at} />
          <CommitFreshnessBadge deployment={item} />
        </div>
      }
      subtitle={
        projectUrl ? (
          <span className="flex min-w-0 items-start gap-1">
            <a href={projectUrl} target="_blank" rel="noreferrer" className="min-w-0 break-all font-medium text-accent hover:underline">
              {projectUrl.replace(/^https?:\/\//, "").replace(/\/$/, "")}
            </a>
            <button
              type="button"
              aria-label={t("network.copy")}
              className="rounded-lg p-1.5 text-panel-muted hover:bg-panel-hover hover:text-fg"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(projectUrl);
                  setCopied(true);
                  window.setTimeout(() => setCopied(false), 1500);
                } catch {
                  setCopied(false);
                }
              }}
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
            </button>
          </span>
        ) : undefined
      }
      primaryAction={primary}
      secondaryActions={secondary}
      stats={[
        { label: t("dp.branch"), value: <span className="font-mono">{item.branch}</span> },
        { label: t("dp.port"), value: <span className="font-mono">{item.port}</span> },
        { label: t("dp.lastDeploy"), value: !isTransitional(item.status) && item.last_deployed_at ? <TimeAgo value={item.last_deployed_at} /> : "—" },
        { label: t("dp.created"), value: <DateText value={item.created_at} /> },
      ]}
    >
      <div className="mt-4 grid gap-3">
        <BlockNotice item={item} />
        <RuntimeNotice lastError={item.last_error} deploymentId={item.id} />
        {item.coolify_resource_kind !== "SERVICE" && <PreflightNotice deploymentId={item.id} />}
        {paymentBlocked && (
          <div role="alert" className="grid gap-2 rounded-xl border border-warning/30 bg-warning/10 px-4 py-3 text-xs text-warning">
            <span>{t(internalMode ? "dp.suspendedBanner" : item.service_is_trial ? "dp.trialEndedBanner" : "dp.suspendedBanner")}</span>
            {!internalMode && (
              <Link to="/clientarea/invoices" className="w-fit font-medium underline underline-offset-2">
                {t("dp.payNow")}
              </Link>
            )}
          </div>
        )}
        {error && <p role="alert" className="text-xs text-danger"><ApiErrorText error={error} /></p>}
        {!error && notice && <p role="status" className="text-xs text-accent">{notice}</p>}
      </div>
    </SummaryCard>
  );
}
