import { useState } from "react";
import { ExternalLink, RefreshCw } from "lucide-react";
import { api } from "../../api/client";
import { usePreferences } from "../../i18n/context";
import { DateText, TimeAgo } from "../../components/datetime";
import { internalMode } from "../../lib/internal-mode";
import { safeExternalUrl } from "../../lib/safe-external-url";
import { DataList, DataRow, Grid, Panel } from "../ui";
import { ResourceSummary } from "../resource-summary";
import { UpgradeLink } from "../upgrade-link";
import { DeploymentQueue } from "./deployment-queue";
import { isTransitional } from "./status";
import { detailCopy } from "./detail-copy";
import type { DetailCtx } from "./detail-context";

/** Genel bakış: temel bilgiler, otomatik dağıtım, kaynak kullanımı ve dağıtım kuyruğu. */
export function OverviewTab({ ctx }: { ctx: DetailCtx }) {
  const { t, pick } = usePreferences();
  const { item, access, busy, run } = ctx;
  const [saving, setSaving] = useState(false);
  const domainUrl = item.exposure === "PRIVATE" ? null : safeExternalUrl(item.domain);
  const publicSource = item.source_provider === "PUBLIC" && item.coolify_resource_kind !== "SERVICE";
  const freeLocked = !internalMode && item.plan_id === "container-free" && !item.auto_deploy;

  return (
    <Grid cols={2}>
      <div data-testid="deployment-overview" className="min-w-0">
        <Panel title={pick(detailCopy.details)}>
          <DataList>
            <DataRow
              label={t("dp.domainLabel")}
              value={
                domainUrl ? (
                  <a href={domainUrl} target="_blank" rel="noreferrer" className="inline-flex min-w-0 items-center gap-1.5 hover:text-accent">
                    <span className="[overflow-wrap:anywhere]">{domainUrl.replace(/^https?:\/\//, "").replace(/\/$/, "").split(".").flatMap((part, index) => index ? [<wbr key={index} />, `.${part}`] : [part])}</span>
                    <ExternalLink size={12} aria-hidden="true" />
                  </a>
                ) : "—"
              }
            />
            <DataRow label={t("dp.repo")} value={item.source_provider === "ZIP" ? "ZIP" : item.repo_url ?? "—"} mono />
            <DataRow label={t("dp.branch")} value={item.branch} mono />
            <DataRow label={t("dp.port")} value={item.port} mono />
            <DataRow label={t("dp.lastDeploy")} value={!isTransitional(item.status) && item.last_deployed_at ? <TimeAgo value={item.last_deployed_at} /> : "—"} />
            <DataRow label={t("dp.created")} value={<DateText value={item.created_at} withTime />} />
          </DataList>

          {/* Herkese açık depoda webhook kurulamaz; push hiçbir zaman derleme tetiklemez. */}
          <label className="mt-5 flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-panel-border bg-panel-bg px-4 py-3">
            <span>
              <span className="block text-sm text-fg">{t("dp.autoDeploy")}</span>
              <span className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-panel-muted" role={saving ? "status" : undefined}>
                {saving ? (
                  <>
                    <RefreshCw size={12} className="animate-spin motion-reduce:animate-none" aria-hidden="true" />
                    {pick(detailCopy.savingAutoDeploy)}
                  </>
                ) : freeLocked ? (
                  <>
                    <span>{pick({ tr: "Otomatik Git push dağıtımı Studio ve üzeri paketlerde açılır.", en: "Automatic Git push deploys unlock on Studio and higher plans.", de: "Automatisches Git-Push-Deploy ist ab Studio verfügbar.", fr: "Le déploiement auto Git push est disponible dès Studio.", zh: "自动 Git 推送部署需升级至 Studio 或更高套餐。" })}</span>
                    <UpgradeLink className="font-medium text-brand hover:underline">{t("dp.domainCard.upgrade")} →</UpgradeLink>
                  </>
                ) : (
                  t(publicSource ? (internalMode ? "dp.autoDeployPublicGitea" : "dp.autoDeployPublic") : item.auto_deploy ? "dp.autoDeployOn" : "dp.autoDeployOff")
                )}
              </span>
            </span>
            <input
              type="checkbox"
              checked={item.auto_deploy && !publicSource}
              disabled={busy || publicSource || !access.manage || (item.plan_id === "container-free" && !item.auto_deploy)}
              onChange={(event) => {
                const enabled = event.currentTarget.checked;
                setSaving(true);
                void run(() => api.setAutoDeploy(item.id, enabled), t(enabled ? "dp.autoDeployOn" : "dp.autoDeployOff")).finally(() => setSaving(false));
              }}
              className="h-5 w-5 accent-brand disabled:cursor-not-allowed"
              aria-label={t("dp.autoDeploy")}
            />
          </label>
        </Panel>
      </div>
      <aside className="min-w-0" data-testid="deployment-resource-column">
        <ResourceSummary resourceId={item.id} collapsibleHistory />
      </aside>
      <div className="dv-span-full min-w-0">
        <DeploymentQueue compact />
      </div>
    </Grid>
  );
}
