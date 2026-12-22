import { useEffect, useMemo, useState } from "react";
import { Link, Outlet, useLocation, useNavigate, useNavigation } from "react-router";
import { CircleHelp, CreditCard, Database, Globe, History, LayoutGrid, LifeBuoy, LogOut, MessageSquarePlus, Plus, Settings, ShieldCheck, type LucideIcon } from "lucide-react";
import { api, type ApiDeployment, type ApiService } from "../../api/client";
import { internalMode } from "../../lib/internal-mode";
import { useApi } from "../../api/use-api";
import { useAuth } from "../../api/auth";
import { usePreferences } from "../../i18n/context";
import { formatDate } from "../../i18n/datetime";
import { formatPrice } from "../../data/plans";
import { FREE_PLAN_ID } from "../../data/free-plan";
import { LogoMark, LogoWordmark } from "../../components/logo";
import { CommandMenu, type CommandEntry } from "../command-menu";
import { FeedbackDialog } from "../feedback/feedback-dialog";
import { VeyraBubble } from "../veyra/veyra-bubble";
import { VEYRA_IN_PANEL } from "../veyra/visible";
import { useAdminUnlock, useAdminUnlockRemaining } from "../admin-unlock-context";
import { SectionSkeleton, useAfterDelay } from "../ui";
import { DeploymentQueue } from "../deployments/deployment-queue";
import { AnsweredTicketsBanner, useAnsweredTickets } from "../support/answered-banner";
import { answeredTickets } from "../support/answered-tickets";
import { ClassicSwitchDialog } from "./classic-switch";
import { fill, hc } from "./copy";
import "./harman.css";

/** Opens the paste-a-repo row on the home page from anywhere in the panel. */
export const CREATE_STATE = { harmanCreate: true } as const;

type Item = { to: string; label: keyof typeof hc; short?: keyof typeof hc; icon: LucideIcon; match: RegExp; count?: "projects" | "databases" };

const NAV: Item[] = [
  { to: "/clientarea", label: "projects", icon: LayoutGrid, match: /^\/clientarea(?:\/?$|\/deployments|\/services)/, count: "projects" },
  { to: "/clientarea/databases", label: "databases", short: "databaseShort", icon: Database, match: /^\/clientarea\/databases/, count: "databases" },
  { to: "/clientarea/invoices", label: "billing", short: "billingShort", icon: CreditCard, match: /^\/clientarea\/(?:invoices|order)/ },
  { to: "/clientarea/settings", label: "settings", icon: Settings, match: /^\/clientarea\/(?:settings|profile)/ },
  { to: "/clientarea/domains", label: "domains", icon: Globe, match: /^\/clientarea\/domains/ },
];
const HELP: Item = { to: "/clientarea/support", label: "help", icon: CircleHelp, match: /^\/clientarea\/support/ };

export const activeService = (services: ApiService[] | undefined) =>
  services?.find((service) => service.status === "ACTIVE" && service.plan_kind === "CONTAINER") ?? services?.find((service) => service.plan_kind === "CONTAINER");

type Pick = ReturnType<typeof usePreferences>["pick"];
type Lang = ReturnType<typeof usePreferences>["lang"];

/** "Ayda $9 · sonraki ödeme …" from the API's own price and period; the panel never computes an amount. */
/** Plan name; older or partial service records may lack it, so fall back to the service label. */
export const planName = (service: ApiService, pick: Pick): string => (service.plan_name ? pick(service.plan_name) : service.label ?? "");

export function planFoot(service: ApiService, pick: Pick, lang: Lang): string {
  const price = Number(service.unit_price);
  if (service.plan_id === FREE_PLAN_ID || !Number.isFinite(price) || price <= 0) return pick(hc.freeFoot);
  return fill(pick(hc.paidFoot), { cycle: pick(service.billing_cycle === "YEARLY" ? hc.year : hc.month), price: formatPrice(price, lang, service.currency), date: formatDate(service.period_ends_at, lang) });
}

function PlanCard({ services, deployments }: { services?: ApiService[]; deployments: ApiDeployment[] }) {
  const { pick, lang } = usePreferences();
  const service = activeService(services);
  if (!services) return <div className="hm-plan" aria-hidden="true" />;
  if (!service) {
    return (
      <Link to="/clientarea/order" className="hm-plan">
        <span className="hm-mono">{pick(hc.yourPlan)}</span>
        <b>{pick(hc.noPlan)}</b>
        <small>{pick(hc.choosePlan)}</small>
      </Link>
    );
  }
  const slots = Math.max(1, service.app_quota);
  // Only this service's projects: accounts with several services must not add up across them.
  const projects = deployments.filter((deployment) => deployment.service_id === service.id).length;
  const used = Math.min(projects, slots);
  const foot = planFoot(service, pick, lang);
  return (
    <Link to="/clientarea/invoices" className="hm-plan">
      <span className="hm-mono">{pick(hc.yourPlan)}</span>
      <b>{planName(service, pick)} · {fill(pick(hc.planProjects), { used: projects, slots })}</b>
      <span className="hm-bar" aria-hidden="true"><i style={{ width: `${Math.round((used / slots) * 100)}%` }} /></span>
      <small>{foot}</small>
    </Link>
  );
}

function AdminLink() {
  const { user } = useAuth();
  const unlock = useAdminUnlock();
  const { pick } = usePreferences();
  const remaining = useAdminUnlockRemaining();
  if (user?.role !== "admin") return null;
  if (!internalMode && remaining === 0 && unlock?.canUnlock && !unlock.unlocked) {
    return <button type="button" className="hm-nl hm-nl--quiet" data-admin-box="locked" onClick={() => void unlock.requestUnlock()}><ShieldCheck aria-hidden="true" /><span>{pick(hc.admin)}</span><span className="hm-cnt">{pick(hc.locked)}</span></button>;
  }
  return <Link to="/tiramisu" className="hm-nl hm-nl--quiet" data-admin-box="open"><ShieldCheck aria-hidden="true" /><span>{pick(hc.admin)}</span>{!internalMode && remaining > 0 && <span className="hm-cnt hm-mono" aria-label={pick(hc.unlockLeft)}>{Math.floor(remaining / 60000)}:{String(Math.floor(remaining / 1000) % 60).padStart(2, "0")}</span>}</Link>;
}

export function initialsOf(user: ReturnType<typeof useAuth>["user"]) {
  return [user?.name?.[0], user?.surname?.[0]].filter(Boolean).join("").toUpperCase() || (user?.email?.[0] ?? "?").toUpperCase();
}

export function HarmanShell() {
  const { pick, t } = usePreferences();
  const { user, logout } = useAuth();
  const location = useLocation();
  const tickets = useAnsweredTickets();
  const answeredCount = answeredTickets(tickets).length;
  const deploymentDetail = /^\/clientarea\/deployments\/[^/]+\/?$/.test(location.pathname) && !location.pathname.endsWith("/new");
  const home = /^\/clientarea\/?$/.test(location.pathname);
  const showQueueRail = !deploymentDetail && !home;
  const navigate = useNavigate();
  const navigation = useNavigation();
  const showSkeleton = useAfterDelay(navigation.state === "loading" && navigation.location?.pathname !== location.pathname);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [classicOpen, setClassicOpen] = useState(false);
  const services = useApi(() => api.services().then((result) => result.services), []);
  const deployments = useApi(() => api.deployments().then((result) => result.deployments), []);
  const databases = useApi(() => api.managedDatabasesAll().then((result) => result.databases).catch(() => []), []);
  const counts = { projects: deployments.data?.length, databases: databases.data?.length };
  const create = () => navigate("/clientarea", { state: CREATE_STATE });
  const name = [user?.name, user?.surname].filter(Boolean).join(" ") || user?.email || "";
  const current = (item: Item) => item.match.test(location.pathname);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen((open) => !open);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const commands = useMemo<CommandEntry[]>(() => [
    { id: "create", group: pick(hc.panel), label: pick(hc.create), icon: Plus, run: create, keywords: "deploy repo proje new" },
    ...[...NAV, HELP].map((item) => ({ id: item.to, group: pick(hc.panel), label: pick(hc[item.label] as typeof hc.panel), icon: item.icon, to: item.to })),
    { id: "support", group: pick(hc.panel), label: t("panel.support"), icon: LifeBuoy, to: "/clientarea/support?new=1" },
    { id: "feedback", group: pick(hc.panel), label: t("panel.feedback"), icon: MessageSquarePlus, run: () => setFeedbackOpen(true) },
    // eslint-disable-next-line react-hooks/exhaustive-deps
  ], [pick, t]);

  const navLink = (item: Item, extra = "") => (
    <Link key={item.to} to={item.to} prefetch="intent" className={`hm-nl ${extra}`} aria-current={current(item) ? "page" : undefined}>
      <item.icon aria-hidden="true" />
      <span>{pick(hc[item.label] as typeof hc.panel)}</span>
      {item.count && counts[item.count] !== undefined && <span className="hm-cnt">{counts[item.count]}</span>}
      {item === HELP && answeredCount > 0 && <span className="hm-cnt" aria-label={pick(hc.answeredTickets)}>{answeredCount}</span>}
    </Link>
  );

  return (
    <div className="hm" data-harman="">
      <a href="#clientarea-main" className="hm-skip">{pick(hc.skip)}</a>
      <div className="hm-shell">
        <aside className="hm-side">
          <a href="https://deployvera.com/" className="hm-brand" aria-label="DeployVera">
            <span className="hm-tile"><LogoMark size={20} /></span><LogoWordmark />
          </a>
          <button type="button" className="hm-btn hm-btn--pri hm-side__create" onClick={create}><Plus aria-hidden="true" />{pick(hc.create)}</button>
          <nav className="hm-side__nav" aria-label={pick(hc.panel)}>
            {NAV.map((item) => navLink(item))}
            <span className="hm-side__push" />
            <AdminLink />
            {navLink(HELP)}
            <button type="button" className="hm-nl hm-nl--switch" onClick={() => setClassicOpen(true)}><History aria-hidden="true" /><span>{pick(hc.switchClassic)}</span></button>
          </nav>
          <PlanCard services={services.data} deployments={deployments.data ?? []} />
          <div className="hm-user">
            <Link to="/clientarea/settings" className="hm-av" aria-label={pick(hc.settings)}>{initialsOf(user)}</Link>
            <span className="hm-user__name">{name}<small>{user?.email}</small></span>
            <button type="button" className="hm-ib" onClick={() => void logout()} aria-label={pick(hc.logout)} title={pick(hc.logout)}><LogOut aria-hidden="true" /></button>
          </div>
        </aside>

        <div className="hm-body">
          <header className="hm-top">
            <a href="https://deployvera.com/" className="hm-brand" aria-label="DeployVera"><span className="hm-tile"><LogoMark size={18} /></span><LogoWordmark /></a>
            <span className="hm-sp" />
            <button type="button" className="hm-ib" onClick={() => setClassicOpen(true)} aria-label={pick(hc.switchClassic)} title={pick(hc.switchClassic)}><History aria-hidden="true" /></button>
            <Link to="/clientarea/support" className="hm-ib" aria-label={pick(hc.help)}><CircleHelp aria-hidden="true" /></Link>
            <Link to="/clientarea/settings" className="hm-av" aria-label={pick(hc.settings)}>{initialsOf(user)}</Link>
          </header>
          <main id="clientarea-main" tabIndex={-1} className="hm-main" data-testid="clientarea-content" data-wide={deploymentDetail || home ? "true" : undefined}>
            {/* Not on home (rows show build state) or a deployment's own page, which shows its builds itself. */}
            {showQueueRail && <DeploymentQueue />}
            <div key={location.pathname} className="hm-page">
              <AnsweredTicketsBanner tickets={tickets} />
              {showSkeleton ? <SectionSkeleton rows={5} /> : <Outlet />}
            </div>
            <p className="hm-motto hm-mono">{pick(hc.motto)}</p>
          </main>
        </div>
      </div>

      <nav className="hm-tabs" aria-label={pick(hc.panel)}>
        {NAV.slice(0, 2).map((item) => (
          <Link key={item.to} to={item.to} className="hm-tab" aria-current={current(item) ? "page" : undefined}><item.icon aria-hidden="true" />{pick(hc[item.short ?? item.label] as typeof hc.panel)}</Link>
        ))}
        <button type="button" className="hm-tab hm-tab--mk" onClick={create}><span className="hm-tab__k"><Plus aria-hidden="true" /></span>{pick(hc.createShort)}</button>
        {NAV.slice(2, 4).map((item) => (
          <Link key={item.to} to={item.to} className="hm-tab" aria-current={current(item) ? "page" : undefined}><item.icon aria-hidden="true" />{pick(hc[item.short ?? item.label] as typeof hc.panel)}</Link>
        ))}
      </nav>

      <CommandMenu open={paletteOpen} onClose={() => setPaletteOpen(false)} entries={commands} />
      {classicOpen && <ClassicSwitchDialog onClose={() => setClassicOpen(false)} onSwitch={() => navigate({ pathname: location.pathname, search: "?eski=1" })} />}
      {feedbackOpen && <FeedbackDialog onClose={() => setFeedbackOpen(false)} />}
      {VEYRA_IN_PANEL && <VeyraBubble />}
    </div>
  );
}
