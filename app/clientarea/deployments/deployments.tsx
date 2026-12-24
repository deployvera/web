import { CommitFreshnessBadge, refreshCommitFreshness } from "./commit-freshness-badge";
import { ServiceGroupTitle } from "./service-group-title";
import { SharedWithMe } from "./shared-with-me";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router";
import {
  AlertTriangle, ArrowRight, CheckCircle2, ExternalLink, GitBranch,
  Layers3, LoaderCircle, Plus, Rocket, Search,
} from "lucide-react";
import type { Route } from "./+types/deployments";
import { langFromMatches, metaFor } from "../../i18n/meta";
import { api, type ApiDeployment, type ApiService } from "../../api/client";
import { useApi, usePolling } from "../../api/use-api";
import { onDeploymentUpdates } from "../../api/deployment-updates";
import { usePreferences } from "../../i18n/context";
import { TimeAgo } from "../../components/datetime";
import {
  Card, PageHeader, AsyncSection, EmptyState, MetricCard, RefreshButton,
  type MetricTone,
} from "../ui";
import { DeployStatus, RuntimeNotice, isTransitional } from "./status";
import { safeExternalUrl } from "../../lib/safe-external-url";
import { internalMode } from "../../lib/internal-mode";
import { HostServiceCards } from "../host-services/host-service-cards";

type DeploymentFilter = "all" | "live" | "progress" | "failed";

const DEPLOYMENT_FILTERS = new Set<DeploymentFilter>(["all", "live", "progress", "failed"]);

function deploymentFilterFrom(value: string | null): DeploymentFilter {
  return value && DEPLOYMENT_FILTERS.has(value as DeploymentFilter)
    ? value as DeploymentFilter
    : "all";
}

function matchesFilter(deployment: ApiDeployment, filter: DeploymentFilter) {
  if (filter === "all") return true;
  if (filter === "live") return deployment.status === "LIVE";
  if (filter === "progress") return isTransitional(deployment.status);
  return deployment.status === "FAILED";
}

export function meta({ matches }: Route.MetaArgs) {
  return metaFor("deployments", langFromMatches(matches));
}

export default function Deployments() {
  const { t, pick } = usePreferences();
  const [query, setQuery] = useState("");
  const [searchParams, setSearchParams] = useSearchParams();
  const filter = deploymentFilterFrom(searchParams.get("status"));
  const state = useApi(async () => {
    const [{ deployments }, { services }] = await Promise.all([api.deployments(), api.services()]);
    return { deployments, services };
  }, []);
  useEffect(() => onDeploymentUpdates((updates) => {
    if (state.data) state.setData({ ...state.data, deployments: state.data.deployments.map((item) => ({ ...item, ...updates.find((update) => update.id === item.id) })) });
  }), [state.data, state.setData]);

  const setFilter = (next: DeploymentFilter) => {
    const params = new URLSearchParams(searchParams);
    if (next === "all") params.delete("status");
    else params.set("status", next);
    setSearchParams(params, { preventScrollReset: true });
  };

  const refresh = useCallback(async () => {
    try {
      const [{ deployments }, { services }] = await Promise.all([api.deployments(true), api.services()]);
      state.setData({ deployments, services });
    } catch (error) {
      console.warn("[deployments] tazeleme başarısız", error);
      throw error;
    }
  }, [state]);

  const refreshQuietly = useCallback(() => void refresh().catch(() => {}), [refresh]);
  const busy = (state.data?.deployments ?? []).some((deployment) => isTransitional(deployment.status));
  usePolling(refreshQuietly, busy ? 8000 : 30000);

  const filtered = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase();
    return (state.data?.deployments ?? []).filter((deployment) => {
      if (!matchesFilter(deployment, filter)) return false;
      if (!needle) return true;
      return [deployment.name, deployment.repo_url, deployment.branch, deployment.domain, deployment.custom_domain]
        .some((value) => String(value ?? "").toLocaleLowerCase().includes(needle));
    });
  }, [filter, query, state.data?.deployments]);

  return (
    <div className="space-y-8">
      <PageHeader
        title={t("dp.title")}
        description={t("dp.lead")}
        action={<div className="flex flex-wrap items-center gap-2">
          <RefreshButton onRefresh={async () => { await refresh(); refreshCommitFreshness(); }} lastLoadedAt={state.lastLoadedAt} />
          <Link to="/clientarea/deployments/new" className="nv-btn nv-btn-primary inline-flex items-center justify-center gap-2">
            <Plus size={15} /> {t("dp.newApp")}
          </Link>
        </div>}
      />

      <AsyncSection
        state={state}
        empty={{ when: (data) => data.deployments.length === 0, render: (
          <EmptyState icon={<Rocket size={26} />} title={t("dp.empty")} description={t("dp.emptyLead")} action={
            <Link to="/clientarea/deployments/new" className="nv-btn nv-btn-ghost inline-flex items-center gap-2">
              <Plus size={15} /> {t("dp.newApp")}
            </Link>
          } />
        ) }}
      >
        {({ deployments: list, services }: { deployments: ApiDeployment[]; services: ApiService[] }) => {
          const live = list.filter((deployment) => deployment.status === "LIVE").length;
          const progress = list.filter((deployment) => isTransitional(deployment.status)).length;
          const failed = list.filter((deployment) => deployment.status === "FAILED").length;
          const metrics: Array<{ id: DeploymentFilter; label: string; value: number; icon: typeof Layers3; tone: MetricTone }> = [
            { id: "all", label: t("dp.metricTotal"), value: list.length, icon: Layers3, tone: "blue" },
            { id: "live", label: t("dp.metricLive"), value: live, icon: CheckCircle2, tone: "emerald" },
            { id: "progress", label: t("dp.metricInProgress"), value: progress, icon: LoaderCircle, tone: "cyan" },
            { id: "failed", label: t("dp.metricFailed"), value: failed, icon: AlertTriangle, tone: "red" },
          ];
          const serviceById = new Map(services.map((service) => [service.id, service]));
          const deploymentsByService = new Map<string, ApiDeployment[]>();
          const unlinkedDeployments: ApiDeployment[] = [];

          for (const deployment of filtered) {
            if (!serviceById.has(deployment.service_id)) {
              unlinkedDeployments.push(deployment);
              continue;
            }
            const group = deploymentsByService.get(deployment.service_id) ?? [];
            group.push(deployment);
            deploymentsByService.set(deployment.service_id, group);
          }

          const deploymentGroups = services.flatMap((service) => {
            const groupedDeployments = deploymentsByService.get(service.id);
            return groupedDeployments?.length ? [{ id: service.id, service, deployments: groupedDeployments }] : [];
          });

          return <div className="space-y-6">
            <div data-tour="deployments-summary" className="grid grid-cols-2 gap-3 lg:grid-cols-4" aria-label={t("dp.filterLabel")}>
              {metrics.map((metric) => (
                <button
                  key={metric.id}
                  type="button"
                  onClick={() => setFilter(metric.id)}
                  aria-pressed={filter === metric.id}
                  className={`rounded-2xl text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${filter === metric.id ? "ring-1 ring-accent" : "hover:-translate-y-0.5"}`}
                >
                  <MetricCard icon={metric.icon} label={metric.label} value={metric.value} tone={metric.tone} />
                </button>
              ))}
            </div>

            <label className="relative block max-w-xl">
              <Search size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-panel-muted" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.currentTarget.value)}
                placeholder={t("dp.searchPlaceholder")}
                aria-label={t("dp.search")}
                className="w-full rounded-2xl border border-panel-border bg-panel-card py-3 pl-11 pr-4 text-sm text-fg outline-none placeholder:text-fg-subtle focus:border-accent/60"
              />
            </label>

            {filtered.length === 0 ? (
              <EmptyState
                icon={<Search size={26} />}
                title={query.trim() ? t("dp.noSearchResults") : t("dp.filteredEmpty")}
                description={query.trim() ? t("dp.searchPlaceholder") : t("dp.filteredEmptyLead")}
                action={<button type="button" onClick={() => { setFilter("all"); setQuery(""); }} className="nv-btn nv-btn-ghost ">{t("dp.clearFilter")}</button>}
              />
            ) : (
              <div data-tour="deployments-list" className="space-y-6">
                {[...deploymentGroups, ...(unlinkedDeployments.length ? [{ id: "unlinked", service: null, deployments: unlinkedDeployments }] : [])].map((group) => {
                  const headingId = `deployment-group-${group.id}`;
                  const serviceName = group.service?.label || (group.service ? pick(group.service.plan_name) : t("panel.unlinkedDeployments"));
                  return <section key={group.id} aria-labelledby={headingId} className="rounded-2xl border border-panel-border bg-panel-card/35 p-4 sm:p-5">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-panel-muted">{t("pa.relatedService")}</p>
                        {group.service
                          ? <ServiceGroupTitle id={headingId} service={group.service} name={serviceName} onSaved={refresh} />
                          : <h2 id={headingId} className="mt-1 truncate text-lg font-semibold tracking-[-0.02em] text-fg">{serviceName}</h2>}
                        <p className="mt-1 text-sm text-panel-muted">
                          {group.service
                            ? t("panel.linkedDeploymentCount", {
                                used: group.service.deployment_count ?? list.filter((deployment) => deployment.service_id === group.service?.id).length,
                                total: group.service.app_quota,
                              })
                            : t("panel.unlinkedDeploymentsLead")}
                        </p>
                      </div>
                      {group.service && (
                        <Link to={`/clientarea/services/${group.service.id}`} className="inline-flex items-center gap-1.5 rounded-full border border-panel-border px-4 py-2 text-sm font-medium text-fg hover:bg-panel-hover">
                          {t("pa.manage")} <ArrowRight size={14} />
                        </Link>
                      )}
                    </div>
                    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                      {group.deployments.map((deployment) => {
                  const projectUrl = deployment.exposure === "PRIVATE" ? null : deployment.custom_domain
                    ? safeExternalUrl(deployment.custom_domain, true)
                    : safeExternalUrl(deployment.domain);
                  const repositoryUrl = safeExternalUrl(deployment.repo_url);
                  return <Card key={deployment.id} className="flex h-full flex-col p-5 transition-all hover:border-line-strong hover:shadow-lg sm:p-6">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <h2 className="min-w-0 flex-1 truncate text-lg font-medium tracking-[-0.02em] text-fg">{deployment.name}</h2>
                      <DeployStatus status={deployment.status} lastError={deployment.last_error} blocked={deployment.quarantined_at ? "quarantine" : null} pendingCommitAt={deployment.pending_commit_at} />
                    </div>
                    <p className="mt-2 flex min-w-0 items-center gap-2 text-sm text-panel-muted">
                      <GitBranch size={14} className="shrink-0" />
                      <span className="truncate font-mono">{deployment.repo_url?.replace(/^https:\/\/[^/]+\//, "") ?? "—"}</span>
                      <span className="shrink-0 text-fg-subtle">·</span>
                      <span className="shrink-0 font-mono">{deployment.branch}</span>
                    </p>
                    <CommitFreshnessBadge deployment={deployment} />
                    <RuntimeNotice lastError={deployment.last_error} deploymentId={deployment.id} compact />
                    <dl className="mt-5 grid grid-cols-2 gap-x-5 gap-y-4 border-t border-panel-border pt-5">
                      <div className="col-span-2 min-w-0">
                        <dt className="text-xs text-panel-muted">{t("dp.domainLabel")}</dt>
                        <dd className="mt-0.5 truncate text-sm text-fg">{projectUrl ? (
                          <a href={projectUrl} target="_blank" rel="noreferrer" className="inline-flex max-w-full items-center gap-1 text-accent hover:underline">
                            <span className="truncate">{projectUrl.replace(/^https?:\/\//, "")}</span><ExternalLink size={11} className="shrink-0" />
                          </a>
                        ) : deployment.exposure === "PRIVATE" ? t("network.private") : "—"}</dd>
                      </div>
                      <div><dt className="text-xs text-panel-muted">{t("dp.port")}</dt><dd className="mt-0.5 font-mono text-sm text-fg">{deployment.port}</dd></div>
                      <div><dt className="text-xs text-panel-muted">{t("dp.lastDeploy")}</dt><dd className="mt-0.5 text-sm text-fg">{!isTransitional(deployment.status) && deployment.last_deployed_at ? <TimeAgo value={deployment.last_deployed_at} /> : "—"}</dd></div>
                    </dl>
                    <div className="mt-auto grid grid-cols-2 gap-2 pt-6">
                      {projectUrl ? <a href={projectUrl} target="_blank" rel="noreferrer" className="nv-btn nv-btn-ghost panel-btn-sm inline-flex items-center justify-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"><ExternalLink size={17} /> {t("dp.openProject")}</a> : <span />}
                      <Link to={`/clientarea/deployments/${deployment.id}`} className="inline-flex items-center justify-center gap-1.5 rounded-full border border-panel-border px-3 py-2.5 text-xs font-medium text-fg hover:bg-panel-hover">{t("dp.viewDetail")} <ArrowRight size={13} /></Link>
                    </div>
                    {repositoryUrl && <a href={repositoryUrl} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center justify-center gap-1.5 text-xs text-panel-muted hover:text-fg"><GitBranch size={13} /> {t("dp.openRepository")}</a>}
                  </Card>;
                      })}
                    </div>
                  </section>;
                })}
              </div>
            )}
          </div>;
        }}
      </AsyncSection>
      {/* Internal Workspace: atanmış PM2 süreçleri ve Windows servisleri de uygulama kartlarıyla aynı görünümde. */}
      {internalMode && filter === "all" && <HostServiceCards query={query} />}
      <SharedWithMe />
    </div>
  );
}
