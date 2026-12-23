import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { ChevronDown, ChevronRight, Search } from "lucide-react";
import { api, type ApiDeployment, type ApiService } from "../../api/client";
import { onDeploymentUpdates } from "../../api/deployment-updates";
import { useApi } from "../../api/use-api";
import { useAuth } from "../../api/auth";
import { usePreferences } from "../../i18n/context";
import { SecurityNotices } from "../security-notices";
import { fill, hc } from "./copy";
import { QuickCreate } from "./quick-create";
import { planName } from "./harman-shell";
import { HomeExtras, PlanNotices } from "./home-extras";
import { SampleAppCard } from "../sample-app-card";
import { isDeployable } from "../deployments/new/use-deployment-form";
import { gettingStartedState } from "../dashboard/getting-started-state";
import { gettingStartedCopy } from "../dashboard/getting-started";
import { ticketPrefillPath } from "../support/ticket-prefill";
import { internalMode } from "../../lib/internal-mode";
import { ProjectRow, toneOf, urlOf, type Tone } from "./project-row";
import { HomeRail } from "./home-rail";
import { SkeletonBlock } from "../ui";

const COUNT_ORDER: Tone[] = ["ok", "busy", "err", "off"];

export default function HarmanHome() {
  const { pick, lang } = usePreferences();
  const { user } = useAuth();
  const services = useApi(() => api.services().then((result) => result.services), []);
  const deployments = useApi(() => api.deployments().then((result) => result.deployments), []);
  const invoices = useApi(() => api.invoices().then((result) => result.invoices).catch(() => []), []);
  const [openId, setOpenId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [toneFilter, setToneFilter] = useState<Tone | null>(null);

  useEffect(() => onDeploymentUpdates((updates, path) => {
    if (path === "/deployments") deployments.setData(updates);
    else if (deployments.data) deployments.setData(deployments.data.map((item) => ({ ...item, ...updates.find((update) => update.id === item.id) })));
  }), [deployments.data, deployments.setData]);

  useEffect(() => {
    if (!openId) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || document.querySelector("dialog[open]")) return;
      document.querySelector<HTMLButtonElement>(`[aria-controls="hm-row-${openId}"]`)?.focus();
      setOpenId(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openId]);

  const list = deployments.data ?? [];
  const loading = deployments.data === undefined && deployments.loading;
  const first = !loading && !deployments.error && list.length === 0;
  const count = (tone: Tone) => list.filter((deployment) => toneOf(deployment) === tone).length;
  const live = list.filter((deployment) => deployment.status === "LIVE").length;
  const unpaid = (invoices.data ?? []).filter((invoice) => invoice.status === "UNPAID").length;
  const firstName = user?.name?.split(" ")[0] || user?.email?.split("@")[0] || "";
  const sampleTarget = first && !internalMode ? services.data?.find(isDeployable) : undefined;
  // Founder-assisted first deploy: every active service, as on the classic dashboard.
  const offersFirstSetup = !internalMode && gettingStartedState(services.data ?? [], list).offersFirstSetup;
  const reload = () => { void deployments.reload(); void services.reload(); };

  return (
    <div className="hm-home">
      <div className="hm-home-main">
      <div className="hm-hello">
        {first ? (
          <>
            <span className="hm-mono">{pick(hc.starting)}</span>
            <h1>{fill(pick(hc.hello), { name: firstName })}</h1>
            <p className="hm-dim">{pick(hc.helloLead)}</p>
          </>
        ) : (
          <>
            <span className="hm-mono">{pick(hc.projects)}</span>
            {loading ? <h1 aria-hidden="true"><SkeletonBlock className="h-8 w-40" /></h1> : <h1>{list.length === 1 ? pick(hc.oneProject) : fill(pick(hc.projectsCount), { n: list.length })}</h1>}
            {!loading && (
              <ul className="hm-counts" aria-label={pick(hc.filterBy)}>
                {COUNT_ORDER.filter((tone) => count(tone)).map((tone) => (
                  <li key={tone}>
                    <button type="button" className="hm-st" data-s={tone} aria-pressed={toneFilter === tone} onClick={() => setToneFilter((current) => (current === tone ? null : tone))}>
                      <b>{count(tone)}</b>&nbsp;{pick(hc.countWord[tone])}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
        <PlanLine services={services.data} deployments={list} />
      </div>

      <PlanNotices services={services.data} />

      <section className="hm-win hm-dark" aria-label={pick(hc.projects)}>
        <div className="hm-tb" aria-hidden="true"><i /><i /><i /><span className="hm-mono">{pick(hc.log)}</span>{live > 0 && <span className="hm-live">● {fill(pick(hc.live), { n: live })}</span>}</div>
        {deployments.error && !deployments.data ? (
          <p className="hm-cmt">{pick(hc.loadError)} <button type="button" className="hm-btn hm-btn--sm" onClick={() => void deployments.reload()}>{pick(hc.retry)}</button></p>
        ) : loading ? (
          <HomeRowsSkeleton />
        ) : first ? (
          <ol className="hm-cmt">
            <li># 1  <b>{pick(hc.steps[0])}</b>   github.com/…/…</li>
            <li># 2  <b>{pick(hc.steps[1])}</b></li>
            <li># 3  <b>{pick(hc.steps[2])}</b> → ….apps.deployvera.com</li>
          </ol>
        ) : (
          <ProjectGroups
            deployments={list}
            services={services.data}
            query={query}
            onQuery={setQuery}
            toneFilter={toneFilter}
            onClearFilter={() => { setQuery(""); setToneFilter(null); }}
            openId={openId}
            onToggle={(id) => setOpenId((current) => (current === id ? null : id))}
          />
        )}
        <QuickCreate services={services.data} onCreated={reload} />
      </section>

      {sampleTarget && <div className="mt-3.5"><SampleAppCard serviceId={sampleTarget.id} /></div>}
      {first && offersFirstSetup && (
        <div className="hm-together">
          <p>{pick(hc.together)}<small>{pick(hc.togetherLead)}</small></p>
          <Link to={ticketPrefillPath({ department: "TECHNICAL", subject: gettingStartedCopy[lang].helpSubject })} className="hm-btn hm-btn--sm">{pick(hc.askHelp)}</Link>
        </div>
      )}
      </div>
      {/* After the list on narrow screens, the right column on wide ones (CSS grid). */}
      <HomeRail deployments={deployments.data} services={services.data} unpaid={unpaid} />
      <div className="hm-after">
        <SecurityNotices />
        <HomeExtras />
        {list.length > 0 && <p className="hm-dim" style={{ margin: 0, fontSize: 13 }}><Link to="/clientarea/deployments" className="hm-link">{pick(hc.allProjects)} →</Link></p>}
      </div>
    </div>
  );
}

/** Placeholder rows while the first project list loads, so "no match" never flashes before data arrives. */
function HomeRowsSkeleton() {
  const { t } = usePreferences();
  return (
    <div role="status" aria-busy="true" className="hm-sk">
      <span className="sr-only">{t("common.loading")}</span>
      {[0, 1, 2].map((index) => (
        <div key={index} className="hm-sk-row" aria-hidden="true">
          <SkeletonBlock className="size-2 rounded-full" />
          <div className="hm-sk-text"><SkeletonBlock className="h-3.5 w-2/5" /><SkeletonBlock className="h-3 w-3/5" /></div>
          <SkeletonBlock className="h-4 w-14" />
        </div>
      ))}
    </div>
  );
}

const matches = (deployment: ApiDeployment, needle: string) => !needle || [
  deployment.name, urlOf(deployment), deployment.branch, deployment.repo_url, deployment.build_pack,
  deployment.latest_build?.commit, deployment.latest_build?.commitMessage,
].some((value) => value?.toLowerCase().includes(needle));

type GroupsProps = {
  deployments: ApiDeployment[];
  services?: ApiService[];
  query: string;
  onQuery: (value: string) => void;
  toneFilter: Tone | null;
  onClearFilter: () => void;
  openId: string | null;
  onToggle: (id: string) => void;
};

/** Projects per service (header only when there is more than one), narrowed by the search box and status chips. */
function ProjectGroups({ deployments, services, query, onQuery, toneFilter, onClearFilter, openId, onToggle }: GroupsProps) {
  const { pick } = usePreferences();
  const [collapsed, setCollapsed] = useState<string[]>([]);
  const groups = useMemo(() => {
    const known = new Map((services ?? []).map((service) => [service.id, service]));
    const byService = new Map<string, ApiDeployment[]>();
    for (const deployment of deployments) {
      const key = known.has(deployment.service_id) ? deployment.service_id : "";
      byService.set(key, [...(byService.get(key) ?? []), deployment]);
    }
    return [...byService].map(([id, items]) => ({ id, service: known.get(id), items }))
      .sort((a, b) => Number(!a.service) - Number(!b.service));
  }, [deployments, services]);
  const needle = query.trim().toLowerCase();
  const visible = (items: ApiDeployment[]) => items.filter((deployment) => matches(deployment, needle) && (!toneFilter || toneOf(deployment) === toneFilter));
  const grouped = groups.length > 1;
  const shown = groups.reduce((sum, group) => sum + visible(group.items).length, 0);
  const toggleGroup = (id: string) => setCollapsed((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));

  return (
    <>
      {deployments.length > 1 && (
        <label className="hm-search">
          <Search aria-hidden="true" />
          <input type="search" value={query} onChange={(event) => onQuery(event.target.value)} placeholder={pick(hc.searchHint)} aria-label={pick(hc.search)} />
        </label>
      )}
      {shown === 0 ? (
        <p className="hm-cmt">{pick(hc.noMatch)} <button type="button" className="hm-btn hm-btn--sm" onClick={onClearFilter}>{pick(hc.clearFilter)}</button></p>
      ) : groups.map((group) => {
        const items = visible(group.items);
        if (items.length === 0) return null;
        const open = !collapsed.includes(group.id) || Boolean(needle) || Boolean(toneFilter);
        const name = group.service ? group.service.label || planName(group.service, pick) : pick(hc.otherProjects);
        const listId = `hm-group-${group.id || "other"}`;
        return (
          <section key={group.id || "other"} className="hm-group" aria-label={grouped ? name : undefined}>
            {grouped && (
              <button type="button" className="hm-gh" aria-expanded={open} aria-controls={listId} onClick={() => toggleGroup(group.id)}>
                <ChevronDown aria-hidden="true" data-closed={open ? undefined : "true"} />
                <b>{name}</b>
                {group.service && (
                  <small>
                    {group.service.label ? `${planName(group.service, pick)} · ` : ""}
                    {fill(pick(hc.slotsUsed), { used: group.items.length, slots: group.service.app_quota })}
                  </small>
                )}
              </button>
            )}
            {open && (
              <ul className="hm-rows" id={listId}>
                {items.map((deployment) => (
                  <ProjectRow key={deployment.id} deployment={deployment} open={openId === deployment.id} onToggle={() => onToggle(deployment.id)} />
                ))}
              </ul>
            )}
          </section>
        );
      })}
    </>
  );
}

function PlanLine({ services, deployments }: { services?: ApiService[]; deployments: ApiDeployment[] }) {
  const { pick } = usePreferences();
  const service = services?.find((item) => item.status === "ACTIVE" && item.plan_kind === "CONTAINER");
  if (!services) return null;
  return (
    <Link to={service ? "/clientarea/invoices" : "/clientarea/order"} className="hm-planline">
      {service ? `${planName(service, pick)} · ${fill(pick(hc.planProjects), { used: deployments.filter((deployment) => deployment.service_id === service.id).length, slots: service.app_quota })}` : pick(hc.choosePlan)}
      <ChevronRight size={14} aria-hidden="true" />
    </Link>
  );
}
