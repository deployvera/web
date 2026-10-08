import { Link, useSearchParams } from "react-router";
import {
  AlertTriangle, ArrowRight, CheckCircle2, ExternalLink, GitBranch,
  Layers3, LoaderCircle, Plus, Rocket, Search,
} from "lucide-react";
import type { Route } from "./+types/deployments";
import { langFromMatches, metaFor } from "../../i18n/meta";
import { useApi, usePolling } from "../../api/use-api";
import { usePreferences } from "../../i18n/context";
import { TimeAgo } from "../../components/datetime";
import {
  Card, PageHeader, AsyncSection, EmptyState, MetricCard, RefreshButton,
  type MetricTone,
} from "../ui";
import { DeployStatus, RuntimeNotice, isTransitional } from "./status";
import { safeExternalUrl } from "../../lib/safe-external-url";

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
  const [query, setQuery] = useState("");
  const [searchParams, setSearchParams] = useSearchParams();
  const filter = deploymentFilterFrom(searchParams.get("status"));

  const setFilter = (next: DeploymentFilter) => {
    const params = new URLSearchParams(searchParams);
    if (next === "all") params.delete("status");
    else params.set("status", next);
  };

  const refresh = useCallback(async () => {
    try {
    } catch (error) {
      console.warn("[deployments] tazeleme başarısız", error);
      throw error;
    }
  }, [state]);

  const refreshQuietly = useCallback(() => void refresh().catch(() => {}), [refresh]);
  usePolling(refreshQuietly, busy ? 8000 : 30000);

  const filtered = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase();
      if (!matchesFilter(deployment, filter)) return false;
      if (!needle) return true;
      return [deployment.name, deployment.repo_url, deployment.branch, deployment.domain, deployment.custom_domain]
        .some((value) => String(value ?? "").toLocaleLowerCase().includes(needle));
    });

  return (
    <div className="space-y-8">
      <PageHeader
        title={t("dp.title")}
        description={t("dp.lead")}
        action={<div className="flex flex-wrap items-center gap-2">
            <Plus size={15} /> {t("dp.newApp")}
          </Link>
        </div>}
      />

      <AsyncSection
        state={state}
          <EmptyState icon={<Rocket size={26} />} title={t("dp.empty")} description={t("dp.emptyLead")} action={
              <Plus size={15} /> {t("dp.newApp")}
            </Link>
          } />
        ) }}
      >
          const live = list.filter((deployment) => deployment.status === "LIVE").length;
          const progress = list.filter((deployment) => isTransitional(deployment.status)).length;
          const failed = list.filter((deployment) => deployment.status === "FAILED").length;
          const metrics: Array<{ id: DeploymentFilter; label: string; value: number; icon: typeof Layers3; tone: MetricTone }> = [
            { id: "all", label: t("dp.metricTotal"), value: list.length, icon: Layers3, tone: "blue" },
            { id: "live", label: t("dp.metricLive"), value: live, icon: CheckCircle2, tone: "emerald" },
            { id: "progress", label: t("dp.metricInProgress"), value: progress, icon: LoaderCircle, tone: "cyan" },
            { id: "failed", label: t("dp.metricFailed"), value: failed, icon: AlertTriangle, tone: "red" },
          ];

          return <div className="space-y-6">
            <div data-tour="deployments-summary" className="grid grid-cols-2 gap-3 lg:grid-cols-4" aria-label={t("dp.filterLabel")}>
              {metrics.map((metric) => (
                <button
                  key={metric.id}
                  type="button"
                  onClick={() => setFilter(metric.id)}
                  aria-pressed={filter === metric.id}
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
              />
            </label>

            {filtered.length === 0 ? (
              <EmptyState
                icon={<Search size={26} />}
                title={query.trim() ? t("dp.noSearchResults") : t("dp.filteredEmpty")}
                description={query.trim() ? t("dp.searchPlaceholder") : t("dp.filteredEmptyLead")}
              />
            ) : (
                  const projectUrl = deployment.exposure === "PRIVATE" ? null : deployment.custom_domain
                    ? safeExternalUrl(deployment.custom_domain, true)
                    : safeExternalUrl(deployment.domain);
                  const repositoryUrl = safeExternalUrl(deployment.repo_url);
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <h2 className="min-w-0 flex-1 truncate text-lg font-medium tracking-[-0.02em] text-fg">{deployment.name}</h2>
                    </div>
                    <p className="mt-2 flex min-w-0 items-center gap-2 text-sm text-panel-muted">
                      <GitBranch size={14} className="shrink-0" />
                      <span className="truncate font-mono">{deployment.repo_url?.replace(/^https:\/\/[^/]+\//, "") ?? "—"}</span>
                      <span className="shrink-0 text-fg-subtle">·</span>
                      <span className="shrink-0 font-mono">{deployment.branch}</span>
                    </p>
                    <dl className="mt-5 grid grid-cols-2 gap-x-5 gap-y-4 border-t border-panel-border pt-5">
                      <div className="col-span-2 min-w-0">
                        <dt className="text-xs text-panel-muted">{t("dp.domainLabel")}</dt>
                        <dd className="mt-0.5 truncate text-sm text-fg">{projectUrl ? (
                            <span className="truncate">{projectUrl.replace(/^https?:\/\//, "")}</span><ExternalLink size={11} className="shrink-0" />
                          </a>
                        ) : deployment.exposure === "PRIVATE" ? t("network.private") : "—"}</dd>
                      </div>
                      <div><dt className="text-xs text-panel-muted">{t("dp.port")}</dt><dd className="mt-0.5 font-mono text-sm text-fg">{deployment.port}</dd></div>
                    </dl>
                    <div className="mt-auto grid grid-cols-2 gap-2 pt-6">
                      <Link to={`/clientarea/deployments/${deployment.id}`} className="inline-flex items-center justify-center gap-1.5 rounded-full border border-panel-border px-3 py-2.5 text-xs font-medium text-fg hover:bg-panel-hover">{t("dp.viewDetail")} <ArrowRight size={13} /></Link>
                    </div>
                    {repositoryUrl && <a href={repositoryUrl} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center justify-center gap-1.5 text-xs text-panel-muted hover:text-fg"><GitBranch size={13} /> {t("dp.openRepository")}</a>}
                  </Card>;
                })}
              </div>
            )}
          </div>;
        }}
      </AsyncSection>
    </div>
  );
}
