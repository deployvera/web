import { ResourceSummary } from "../resource-summary";
import { UpgradeCta } from "../upgrade-link";
import { SecurityNotices } from "../security-notices";
import GettingStarted from "./getting-started";
import { ProjectGrid, detailsLabel } from "./project-grid";
import { FirstDeployReviewCard } from "./first-deploy-review-card";
import { ReferralCard } from "./referral-card";
import { ErrorTrackingAnnouncement } from "./error-tracking-announcement";
import { FREE_CTA, FREE_SPEC, FREE_START, TRIAL_ENDED } from "./plan-notices";
import { CommitFreshnessBadge, refreshCommitFreshness } from "../deployments/commit-freshness-badge";
import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Compass,
  CreditCard,
  LifeBuoy,
  Rocket,
  Server,
} from "lucide-react";
import type { Route } from "./+types/dashboard";
import { langFromMatches, metaFor } from "../../i18n/meta";
import { api, type ApiDeployment, type ApiService } from "../../api/client";
import { onDeploymentUpdates } from "../../api/deployment-updates";
import { useApi } from "../../api/use-api";
import { useAuth } from "../../api/auth";
import { usePreferences } from "../../i18n/context";
import { formatPrice } from "../../data/plans";
import { TimeAgo } from "../../components/datetime";
import {
  Card,
  DashboardSkeleton,
  PageHeader,
  EmptyState,
  MetricCard,
  RefreshButton,
  type MetricTone,
} from "../ui";
import { ServiceStatusBadge } from "../services/status";
import { DeploymentQueuePanel } from "../deployments/deployment-queue";
import { DeployStatus } from "../deployments/status";
import { PANEL_TOUR_EVENT } from "../panel-tour";
import { internalMode } from "../../lib/internal-mode";
import { useHarman } from "../harman/harman-mode";
import HarmanHome from "../harman/home";

export function meta({ matches }: Route.MetaArgs) {
  return metaFor("dashboard", langFromMatches(matches));
}

/**
 * Panel girişi.
 *
 * Buradaki bütün sayaçlar canlı müşteri API'lerinden hesaplanır. Bir uç
 * nokta hata verirse diğer özetler çalışmaya devam eder.
 */
/** Harman home by default; the previous overview stays for the `?eski=1` fallback. */
export default function Dashboard() {
  return useHarman() ? <HarmanHome /> : <LegacyDashboard />;
}

function LegacyDashboard() {
  const { t, lang, pick } = usePreferences();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [actionsOpen, setActionsOpen] = useState(false);

  useEffect(() => {
    if (searchParams.get("pilot") === "design-partner") {
      navigate("/clientarea/support?new=1&pilot=design-partner", { replace: true });
    }
  }, [navigate, searchParams]);

  // Bu iki uç birbirinden bağımsızdır. Bir dağıtım sorgusu bozulduğunda
  // kullanıcının hizmetlerini de gizlemek, tek arızayı tüm panele yayıyordu.
  const servicesState = useApi(() => api.services().then((result) => result.services), []);
  const deploymentsState = useApi(
    () => api.deployments().then((result) => result.deployments),
    [],
  );
  const invoicesState = useApi(
    () => internalMode ? Promise.resolve([]) : api.invoices().then((result) => result.invoices),
    [],
  );
  const ticketsState = useApi(() => api.tickets().then((result) => result.tickets), []);
  const referralsState = useApi(() => internalMode ? Promise.resolve(null) : api.referrals(), []);
  const feedbackState = useApi(() => internalMode ? Promise.resolve(null) : api.feedbackStatus(), []);

  const firstName = user?.name?.split(" ")[0] || user?.email?.split("@")[0] || "";
  const services = servicesState.data ?? [];
  const deployments = deploymentsState.data ?? [];
  useEffect(() => onDeploymentUpdates((updates, path) => {
    if (path === "/deployments") deploymentsState.setData(updates);
    else if (deploymentsState.data) deploymentsState.setData(deploymentsState.data.map((item) => ({ ...item, ...updates.find((update) => update.id === item.id) })));
  }), [deploymentsState.data, deploymentsState.setData]);
  const invoices = invoicesState.data ?? [];
  const tickets = ticketsState.data ?? [];

  // Panel girişinde ana sayfada bilerek gösteriliyor: deneme yalnızca sipariş
  // sayfasında bir CTA, hizmet detayında bir uyarıydı — kullanıcı gün
  // sayısını görmek için o sayfalara gitmek zorunda kalmamalı. `is_trial`
  // yalnızca ödeme alınana kadar true kalıyor (bkz. host-api invoice_mark_paid).
  const trialService = services.find((service) => service.is_trial);
  const trialDaysLeft = trialService?.period_ends_at
    ? Math.ceil((new Date(trialService.period_ends_at).getTime() - Date.now()) / 86_400_000)
    : null;
  const active = services.filter((service) => service.status === "ACTIVE");
  const live = deployments.filter((deployment) => deployment.status === "LIVE");
  const failed = deployments.filter((deployment) => deployment.status === "FAILED");
  const unpaid = invoices.filter((invoice) => invoice.status === "UNPAID");
  const openTickets = tickets.filter((ticket) => ticket.status !== "CLOSED");
  const waitingForCustomer = tickets.filter((ticket) => ticket.status === "WAITING_CUSTOMER");
  const quota = active.reduce((total, service) => total + service.app_quota, 0);
  const pendingActions = failed.length + (internalMode ? 0 : unpaid.length) + waitingForCustomer.length;
  const trialAttention = !internalMode && trialService && trialService.status !== "ACTIVE" && unpaid.length === 0;
  const actionCount = pendingActions + (trialAttention ? 1 : 0);
  const healthError = deploymentsState.error || (internalMode ? null : invoicesState.error) || ticketsState.error;
  const healthLoading =
    (deploymentsState.loading && deploymentsState.data === undefined) ||
    (!internalMode && invoicesState.loading && invoicesState.data === undefined) ||
    (ticketsState.loading && ticketsState.data === undefined);
  const initialLoading =
    servicesState.loading &&
    deploymentsState.loading &&
    servicesState.data === undefined &&
    deploymentsState.data === undefined;

  // Ana ekranda hizmet ile uygulama arasındaki ilişkiyi görünür kıl. Ayrı
  // listeler aynı hesabın parçalarını birbirinden kopuk gösteriyordu.
  const deploymentsByService = deployments.reduce<Map<string, ApiDeployment[]>>(
    (groups, deployment) => {
      const group = groups.get(deployment.service_id) ?? [];
      group.push(deployment);
      groups.set(deployment.service_id, group);
      return groups;
    },
    new Map(),
  );
  const serviceIds = new Set(services.map((service) => service.id));
  const unlinkedDeployments = deployments.filter(
    (deployment) => !serviceIds.has(deployment.service_id),
  );

  const summary: Array<{
    label: string;
    value: string | number;
    icon: typeof Server;
    to: string;
    tone: MetricTone;
  }> = [
    {
      label: t("panel.activeServices"),
      value: servicesState.data ? active.length : "—",
      icon: Server,
      to: "/clientarea/services",
      tone: "blue",
    },
    {
      label: t("panel.liveApps"),
      value: deploymentsState.data ? live.length : "—",
      icon: CheckCircle2,
      to: "/clientarea/deployments?status=live",
      tone: "emerald",
    },
    {
      label: t("panel.failedDeployments"),
      value: deploymentsState.data ? failed.length : "—",
      icon: AlertTriangle,
      to: "/clientarea/deployments?status=failed",
      tone: "red",
    },
    ...(!internalMode ? [{
      label: t("panel.unpaidInvoices"),
      value: invoicesState.data ? unpaid.length : "—",
      icon: CreditCard,
      to: "/clientarea/invoices?status=unpaid",
      tone: "amber" as MetricTone,
    }] : []),
    {
      label: t("panel.openTickets"),
      value: ticketsState.data ? openTickets.length : "—",
      icon: LifeBuoy,
      to: "/clientarea/support",
      tone: "violet",
    },
    {
      label: t("panel.quotaLeft"),
      value:
        servicesState.data && deploymentsState.data
          ? Math.max(0, quota - deployments.length)
          : "—",
      icon: Rocket,
      to: "/clientarea/deployments/new",
      tone: "cyan",
    },
  ];

  return (
    <div className="client-overview space-y-8">
      <PageHeader
        title={t("panel.welcome", { name: firstName })}
        description={t("panel.welcomeLead")}
        action={
          <div className="flex flex-wrap items-center gap-2">
            <RefreshButton
              onRefresh={async () => {
                await Promise.all([
                  servicesState.reload(),
                  deploymentsState.reload(),
                  invoicesState.reload(),
                  ticketsState.reload(),
                ]);
                refreshCommitFreshness();
              }}
              lastLoadedAt={Math.max(
                servicesState.lastLoadedAt ?? 0,
                deploymentsState.lastLoadedAt ?? 0,
                invoicesState.lastLoadedAt ?? 0,
                ticketsState.lastLoadedAt ?? 0,
              ) || null}
            />
            <Link
                to="/clientarea/order"
                className={`nv-btn ${!internalMode && servicesState.data?.length === 0 ? "nv-btn-ghost" : "nv-btn-primary"}`}
              >
                {internalMode ? pick({ tr: "Proje oluştur", en: "Create project", de: "Projekt erstellen", fr: "Créer un projet", zh: "创建项目" }) : t("panel.newService")}
                <ArrowRight size={15} />
              </Link>
          </div>
        }
      />

      <SecurityNotices />

      {!internalMode && servicesState.data?.length === 0 && <Card className="free-plan-callout flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between" data-testid="permanent-free-notice">
        <div><p className="text-lg font-semibold text-fg">{pick(FREE_START)}</p><p className="mt-2 text-sm text-panel-muted">0.5 vCPU · 512 MB RAM · 2 GB SSD · {pick(FREE_SPEC)}</p></div>
        <Link to="/clientarea/order?plan=container-free" className="nv-btn nv-btn-primary shrink-0">{pick(FREE_CTA)}<ArrowRight size={16}/></Link>
      </Card>}


      <Card
        data-tour="health"
        data-testid="dashboard-priority"
        className={`p-5 ${
          healthLoading
            ? ""
            : healthError || actionCount > 0
            ? "panel-alert-amber"
            : ""
        }`}
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span
              className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border ${
                healthLoading
                  ? "border-panel-border text-fg-muted"
                  : healthError || actionCount > 0
                  ? "border-warning/40 text-warning"
                  : "border-panel-border text-accent"
              }`}
            >
              {healthLoading ? (
                <Clock size={20} />
              ) : healthError || actionCount > 0 ? (
                <AlertTriangle size={20} />
              ) : (
                <CheckCircle2 size={20} />
              )}
            </span>
            <div>
              <h2 className="text-sm font-semibold text-fg">
                {healthLoading
                  ? t("common.loading")
                  : healthError
                  ? t("panel.healthUnavailable")
                  : actionCount > 0
                    ? t("panel.attentionNeeded")
                    : t("panel.systemHealthy")}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-panel-muted">
                {healthLoading
                  ? t("panel.healthLoadingLead")
                  : healthError
                  ? t("panel.healthUnavailableLead")
                  : actionCount > 0
                    ? t("panel.healthNeedsAttention", { count: actionCount })
                    : t("panel.healthStable", { count: live.length })}
              </p>
            </div>
          </div>
          {!healthLoading && pendingActions > 0 && (
            <button
              type="button"
              onClick={() => setActionsOpen((value) => !value)}
              aria-expanded={actionsOpen}
              aria-controls="dashboard-attention-items"
              className="panel-btn-amber shrink-0"
            >
              {actionsOpen ? t("panel.hideActions") : t("panel.reviewActions")}
            </button>
          )}
        </div>

      {!internalMode && trialService && (
        <div
          className={
            trialService.status === "ACTIVE"
              ? "dashboard-trial-context flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
              : "dashboard-trial-context flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
          }
        >
          <div className="flex items-start gap-3">
            <Clock
              size={18}
              className={`mt-0.5 shrink-0 ${trialService.status === "ACTIVE" ? "text-accent" : "text-warning"}`}
            />
            <p className="text-sm text-fg">
              {trialService.status === "ACTIVE"
                ? t("panel.trialActive", { days: Math.max(0, trialDaysLeft ?? 0) })
                : pick(TRIAL_ENDED)}
            </p>
          </div>
          <Link
            to="/clientarea/invoices"
            className={
              trialService.status === "ACTIVE"
                ? "nv-btn nv-btn-ghost shrink-0"
                : "panel-btn-amber shrink-0"
            }
          >
            {t("dp.payNow")}
          </Link>
        </div>
      )}

        {actionsOpen && pendingActions > 0 && (
          <div
            id="dashboard-attention-items"
            className="mt-4 grid gap-2 border-t border-warning/20 pt-4"
            aria-label={t("panel.attentionList")}
          >
            {failed.map((deployment) => (
              <Link
                key={`deployment-${deployment.id}`}
                to={`/clientarea/deployments/${deployment.id}`}
                className="flex items-center gap-3 rounded-xl border border-danger/20 bg-danger/[0.06] px-4 py-3 transition-colors hover:bg-danger/[0.11]"
              >
                <span className="h-2 w-2 shrink-0 rounded-full bg-danger" />
                <span className="min-w-0 flex-1 truncate text-sm text-fg">
                  {t("panel.failedAction", { name: deployment.name })}
                </span>
                <span className="shrink-0 text-xs font-medium text-danger">
                  {t("panel.openAction")} →
                </span>
              </Link>
            ))}
            {!internalMode && unpaid.map((invoice) => (
              <Link
                key={`invoice-${invoice.id}`}
                to={`/clientarea/invoices/${invoice.id}/pay`}
                className="flex items-center gap-3 rounded-xl border border-warning/20 bg-warning/[0.06] px-4 py-3 transition-colors hover:bg-warning/[0.11]"
              >
                <span className="h-2 w-2 shrink-0 rounded-full bg-warning" />
                <span className="min-w-0 flex-1 truncate text-sm text-fg">
                  {t("panel.invoiceAction", {
                    number: invoice.number,
                    amount: formatPrice(Number(invoice.total), lang, invoice.currency),
                  })}
                </span>
                <span className="shrink-0 text-xs font-medium text-warning">
                  {t("panel.payAction")} →
                </span>
              </Link>
            ))}
            {waitingForCustomer.map((ticket) => (
              <Link
                key={`ticket-${ticket.id}`}
                to={`/clientarea/support/${ticket.id}`}
                className="flex items-center gap-3 rounded-xl border border-blue/20 bg-blue/[0.06] px-4 py-3 transition-colors hover:bg-blue/[0.11]"
              >
                <span className="h-2 w-2 shrink-0 rounded-full bg-blue" />
                <span className="min-w-0 flex-1 truncate text-sm text-fg">
                  {t("panel.ticketAction", { subject: ticket.subject })}
                </span>
                <span className="shrink-0 text-xs font-medium text-blue">
                  {t("panel.replyAction")} →
                </span>
              </Link>
            ))}
          </div>
        )}
      </Card>

      {initialLoading ? (
        <DashboardSkeleton />
      ) : (
        <div className="space-y-10">
              {servicesState.data && deploymentsState.data && (
                <GettingStarted services={services} deployments={deployments} />
              )}
              {!internalMode && servicesState.data && <ErrorTrackingAnnouncement services={servicesState.data} />}
              <ProjectGrid deployments={deployments} />
              <details className="calm-section" open={servicesState.data?.length === 0 || failed.length > 0 || unpaid.length > 0}>
                <summary>{pick(detailsLabel)}</summary>
                <div className="space-y-8">
              <div className="overview-metrics">
                <DeploymentQueuePanel
                  state={deploymentsState}
                  placement="dashboard"
                  lead={
                    <div data-tour="summary" className="overview-metric-grid grid sm:grid-cols-3">
                      {summary.slice(0, 3).map((item) => (
                        <Link key={item.label} to={item.to}>
                          <MetricCard icon={item.icon} label={item.label} value={item.value} tone={item.tone} layout="horizontal" />
                        </Link>
                      ))}
                    </div>
                  }
                />
              </div>

              {!internalMode && feedbackState.data && !feedbackState.data.review && !feedbackState.data.dismissed && (feedbackState.data.eligible || searchParams.get("feedback") === "1") && (
                <FirstDeployReviewCard firstDeploymentId={feedbackState.data.firstDeploymentId} onChanged={() => void feedbackState.reload()} />
              )}



              <section data-tour="services">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-semibold tracking-[-0.02em] text-fg">
                      {t("panel.yourServices")}
                    </h2>
                    <p className="mt-1 text-sm text-panel-muted">
                      {t("panel.serviceGroupsLead")}
                    </p>
                  </div>
                  <Link
                    to="/clientarea/services"
                    className="text-sm text-panel-muted transition-colors hover:text-fg"
                  >
                    {t("panel.seeAll")}
                  </Link>
                </div>

                {servicesState.error ? (
                  <Card className="mt-4 p-8 text-center text-sm text-danger">
                    {t(servicesState.error.key, servicesState.error.vars)}
                  </Card>
                ) : services.length === 0 ? (
                  <div className="mt-4">
                    <EmptyState
                      icon={<Server size={26} />}
                      title={internalMode ? pick({ tr: "Henüz projeniz yok", en: "You have no projects yet", de: "Sie haben noch keine Projekte", fr: "Vous n’avez pas encore de projets", zh: "您还没有项目" }) : t("svc.empty")}
                      description={internalMode ? pick({ tr: "Kaynak seçerek ilk projenizi oluşturun.", en: "Choose resources to create your first project.", de: "Wählen Sie Ressourcen für Ihr erstes Projekt.", fr: "Choisissez les ressources de votre premier projet.", zh: "选择资源以创建第一个项目。" }) : t("svc.emptyLead")}
                      action={
                        <Link
                          to="/clientarea/order"
                          className="nv-btn nv-btn-primary"
                        >
                          {internalMode ? pick({ tr: "Proje oluştur", en: "Create project", de: "Projekt erstellen", fr: "Créer un projet", zh: "创建项目" }) : t("sv.orderTitle")}
                        </Link>
                      }
                    />
                  </div>
                ) : (
                  <div className="service-grid mt-4" data-testid="service-grid">
                    {services.map((service: ApiService) => {
                      const linkedDeployments = deploymentsByService.get(service.id) ?? [];
                      const shownDeployments = linkedDeployments.slice(0, 3);
                      const remaining = Math.max(0, linkedDeployments.length - shownDeployments.length);

                      // Kartın dört satırı (başlık, kaynak, uygulamalar, alt bağlantı) üst
                      // ızgaranın satırlarına bağlanır; aynı sıradaki kartlarda hepsi aynı hizada durur.
                      return (
                        <Card key={service.id} data-service-card className="service-card overflow-hidden transition-colors hover:border-line-strong">
                          <div className="flex items-start justify-between gap-3 px-4 pt-3.5 pb-2.5">
                            <Link
                              to={`/clientarea/services/${service.id}`}
                              className="min-w-0 group"
                            >
                              <span className="flex items-center gap-1.5">
                                <span className="truncate text-sm font-medium text-fg transition-colors group-hover:text-accent">
                                  {service.label || pick(service.plan_name)}
                                </span>
                                <ArrowRight size={13} className="shrink-0 text-panel-muted transition-transform group-hover:translate-x-0.5" />
                              </span>
                              <span className="block truncate text-[11px] text-panel-muted">
                                {pick(service.plan_name)}
                              </span>
                            </Link>
                            <ServiceStatusBadge status={service.status} />
                          </div>

                          <div className="flex items-center justify-between gap-2 border-t border-panel-border px-4 py-2 text-[11px] text-panel-muted">
                            <span className="min-w-0 truncate">
                              {service.cpu_limit && `${Number(service.cpu_limit)} vCPU · `}
                              {service.memory_mb && `${service.memory_mb} MB · `}
                              {!internalMode && `${formatPrice(Number(service.unit_price), lang, service.currency)} ${t("plans.perMonth")}`}
                            </span>
                            <span className="shrink-0 rounded-full bg-elev px-2 py-0.5 font-medium text-fg-muted">
                              {t("panel.linkedDeploymentCount", {
                                used: linkedDeployments.length,
                                total: service.app_quota >= 999999 ? "∞" : service.app_quota,
                              })}
                            </span>
                          </div>

                          <div data-tour="deployments" className="border-t border-panel-border bg-panel-bg/35 px-4 pt-2.5">
                            <div className="mb-1 flex items-center justify-between gap-3">
                              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-panel-muted">
                                {t("panel.linkedDeployments")}
                              </p>
                              {service.plan_kind === "CONTAINER" && service.status === "ACTIVE" && (
                                <Link
                                  to={`/clientarea/deployments/new?service=${service.id}`}
                                  className="text-[11px] font-medium text-accent hover:underline"
                                >
                                  + {t("dp.newApp")}
                                </Link>
                              )}
                            </div>

                            {deploymentsState.loading && deploymentsState.data === undefined ? (
                              <div role="status" aria-label={t("common.loading")} className="space-y-2 py-2">
                                <span className="block h-3 w-2/3 rounded bg-elev motion-safe:animate-pulse" />
                                <span className="block h-3 w-1/2 rounded bg-elev motion-safe:animate-pulse" />
                              </div>
                            ) : linkedDeployments.length === 0 ? (
                              <p className="py-2 text-xs text-panel-muted">
                                {t("panel.noLinkedDeployments")}
                              </p>
                            ) : (
                              <ul>
                                {shownDeployments.map((deployment) => (
                                  <li
                                    key={deployment.id}
                                    data-service-app-row
                                    className="service-app-row border-t border-panel-border py-1.5 first:border-t-0"
                                  >
                                    <span className="min-w-0">
                                      <Link to={`/clientarea/deployments/${deployment.id}`} className="block truncate text-[13px] leading-5 text-fg hover:text-accent">
                                        {deployment.name}
                                      </Link>
                                      <CommitFreshnessBadge deployment={deployment} />
                                      <span className="block truncate text-[11px] leading-4 text-panel-muted">
                                        {deployment.exposure === "PRIVATE" ? t("network.private") : deployment.domain?.replace(/^https?:\/\//, "") ?? deployment.branch}
                                      </span>
                                    </span>
                                    <span data-app-time className="service-app-row__time hidden text-right text-[11px] tabular-nums text-panel-muted sm:block">
                                      {deployment.last_deployed_at && <TimeAgo value={deployment.last_deployed_at} />}
                                    </span>
                                    <span data-app-status className="service-app-row__status flex justify-end">
                                      <DeployStatus status={deployment.status} lastError={deployment.last_error} />
                                    </span>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>

                          <div className="bg-panel-bg/35 px-4 pb-2.5">
                            {remaining > 0 && (
                              <Link
                                to="/clientarea/deployments"
                                className="block border-t border-panel-border pt-2 text-center text-xs font-medium text-accent hover:underline"
                              >
                                {t("panel.moreDeployments", { count: remaining })}
                              </Link>
                            )}
                          </div>
                        </Card>
                      );
                    })}
                  </div>
                )}
              </section>

              {deploymentsState.error && (
                <Card className="p-8 text-center text-sm text-danger">
                  {t(deploymentsState.error.key, deploymentsState.error.vars)}
                </Card>
              )}

              {!internalMode && referralsState.data?.inviteUrl && (
                <ReferralCard inviteUrl={referralsState.data.inviteUrl} totalInvited={referralsState.data.totalInvited} discountPercent={referralsState.data.discountPercent} />
              )}

              {!deploymentsState.error && unlinkedDeployments.length > 0 && (
                <section>
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-base font-semibold text-fg">
                        {t("panel.unlinkedDeployments")}
                      </h2>
                      <p className="mt-1 text-xs text-panel-muted">
                        {t("panel.unlinkedDeploymentsLead")}
                      </p>
                    </div>
                    <Link to="/clientarea/deployments" className="text-sm text-panel-muted hover:text-fg">
                      {t("panel.seeAll")}
                    </Link>
                  </div>
                  <Card className="mt-3 p-5">
                    {unlinkedDeployments.map((deployment) => (
                      <Link
                        key={deployment.id}
                        to={`/clientarea/deployments/${deployment.id}`}
                        className="flex items-center gap-3 border-t border-panel-border py-3 first:border-t-0 first:pt-0"
                      >
                        <span className="min-w-0 flex-1 truncate text-sm text-fg hover:text-accent">
                          {deployment.name}
                        </span>
                        <DeployStatus status={deployment.status} lastError={deployment.last_error} />
                      </Link>
                    ))}
                  </Card>
                </section>
              )}

                </div>
              </details>

              <details className="dashboard-account-summary motion-details">
                <summary>{pick({tr:"Hesap özeti",en:"Account summary",de:"Kontoübersicht",fr:"Résumé du compte",zh:"账户概览"})}</summary>
                <dl className="mt-5 grid gap-6 sm:grid-cols-3">{summary.slice(3).map(item=><div key={item.label}><dt className="text-sm text-panel-muted">{item.label}</dt><dd className="mt-2"><Link to={item.to} className="text-xl font-medium text-fg underline-offset-4 hover:underline">{item.value}</Link></dd></div>)}</dl>
              </details>

              <details className="calm-section">
                <summary>{pick({tr:"Kaynak kullanımı",en:"Resource usage",de:"Ressourcennutzung",fr:"Utilisation des ressources",zh:"资源使用"})}</summary>
                <ResourceSummary />
              </details>

              {!internalMode && services.some((s) => s.plan_id === "container-free") && !services.some((s) => s.plan_id && s.plan_id !== "container-free") && (
                <Card className="border-brand/30 bg-brand/[0.04] p-5 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="min-w-0">
                      <h2 className="text-base font-semibold text-fg">
                        {pick({
                          tr: "Ücretsiz Plandasın — Studio ile tüm profesyonel özellikleri aç",
                          en: "You're on the Free plan — unlock full production features with Studio",
                          de: "Du nutzt den Free-Tarif — schalte mit Studio alle Profi-Funktionen frei",
                          fr: "Vous êtes sur le forfait gratuit — passez à Studio pour tout débloquer",
                          zh: "您当前使用的是免费套餐 — 升级 Studio 解锁全部生产级功能",
                        })}
                      </h2>
                      <p className="mt-1.5 text-xs leading-relaxed text-panel-muted">
                        {pick({
                          tr: "Kendi alan adınız, Git push ile otomatik yayın, WebSocket, önizleme parola koruması, özel TCP/UDP portu, hata takibi ve 3 uygulama (2 GB RAM) Studio’da açılır.",
                          en: "Studio adds your own domain, automatic deploys on Git push, WebSocket, password-protected previews, a dedicated TCP/UDP port, error tracking and 3 apps (2 GB RAM).",
                          de: "Mit Studio: eigene Domain, Auto-Deploy per Git-Push, WebSocket, Passwortschutz für Vorschauen, eigener TCP/UDP-Port, Fehlerverfolgung und 3 Apps (2 GB RAM).",
                          fr: "Avec Studio : votre domaine, le déploiement auto au Git push, WebSocket, les aperçus protégés, un port TCP/UDP dédié, le suivi des erreurs et 3 applications (2 Go de RAM).",
                          zh: "Studio 提供自定义域名、Git 推送自动部署、WebSocket、预览密码保护、独立 TCP/UDP 端口、错误追踪以及 3 个应用（2 GB 内存）。",
                        })}
                      </p>
                    </div>
                    <UpgradeCta />
                  </div>
                </Card>
              )}

        </div>
      )}
    </div>
  );
}
