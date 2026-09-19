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
import { useApi } from "../../api/use-api";
import { useAuth } from "../../api/auth";
import { usePreferences } from "../../i18n/context";
import { formatPrice } from "../../data/plans";
import { TimeAgo } from "../../components/datetime";
import {
  Card,
  PageHeader,
  EmptyState,
  MetricCard,
  RefreshButton,
  type MetricTone,
} from "../ui";
import { ServiceStatusBadge } from "../services/status";
import { DeployStatus } from "../deployments/status";
import { PANEL_TOUR_EVENT } from "../panel-tour";

export function meta({ matches }: Route.MetaArgs) {
  return metaFor("dashboard", langFromMatches(matches));
}

/**
 * Panel girişi.
 *
 * Buradaki bütün sayaçlar canlı müşteri API'lerinden hesaplanır. Bir uç
 * nokta hata verirse diğer özetler çalışmaya devam eder.
 */
export default function Dashboard() {
  const { t, lang, pick } = usePreferences();
  const { user } = useAuth();

  // Bu iki uç birbirinden bağımsızdır. Bir dağıtım sorgusu bozulduğunda
  // kullanıcının hizmetlerini de gizlemek, tek arızayı tüm panele yayıyordu.
  const servicesState = useApi(() => api.services().then((result) => result.services), []);
  const deploymentsState = useApi(
    () => api.deployments().then((result) => result.deployments),
    [],
  );
  const ticketsState = useApi(() => api.tickets().then((result) => result.tickets), []);

  const firstName = user?.name?.split(" ")[0] || user?.email?.split("@")[0] || "";
  const services = servicesState.data ?? [];
  const deployments = deploymentsState.data ?? [];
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
  const healthLoading =
    (deploymentsState.loading && deploymentsState.data === undefined) ||
    (ticketsState.loading && ticketsState.data === undefined);
  const initialLoading =
    servicesState.loading &&
    deploymentsState.loading &&
    servicesState.data === undefined &&
    deploymentsState.data === undefined;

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
      tone: "emerald",
    },
    {
      label: t("panel.failedDeployments"),
      value: deploymentsState.data ? failed.length : "—",
      icon: AlertTriangle,
    },
      label: t("panel.unpaidInvoices"),
      value: invoicesState.data ? unpaid.length : "—",
      icon: CreditCard,
    {
      label: t("panel.openTickets"),
      value: ticketsState.data ? openTickets.length : "—",
      icon: LifeBuoy,
      to: "/clientarea/support",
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
              }}
              lastLoadedAt={Math.max(
                servicesState.lastLoadedAt ?? 0,
                deploymentsState.lastLoadedAt ?? 0,
                invoicesState.lastLoadedAt ?? 0,
                ticketsState.lastLoadedAt ?? 0,
              ) || null}
            />
            <Link
          </div>
        }
      />

          className={
            trialService.status === "ACTIVE"
          }
        >
          <div className="flex items-start gap-3">
            <Clock
              size={18}
            />
            <p className="text-sm text-fg">
              {trialService.status === "ACTIVE"
                ? t("panel.trialActive", { days: Math.max(0, trialDaysLeft ?? 0) })
            </p>
          </div>
          <Link
            to="/clientarea/invoices"
            className={
              trialService.status === "ACTIVE"
            }
          >
            {t("dp.payNow")}
          </Link>
      )}

          >
          </div>
        )}
      </Card>

      {initialLoading ? (
      ) : (
              </div>

              <section data-tour="services">
                <div className="flex items-center justify-between">
                  <Link
                    to="/clientarea/services"
                    className="text-sm text-panel-muted transition-colors hover:text-fg"
                  >
                    {t("panel.seeAll")}
                  </Link>
                </div>

                {servicesState.error ? (
                    {t(servicesState.error.key, servicesState.error.vars)}
                  </Card>
                ) : services.length === 0 ? (
                  <div className="mt-4">
                    <EmptyState
                      icon={<Server size={26} />}
                      action={
                        <Link
                          to="/clientarea/order"
                        >
                        </Link>
                      }
                    />
                  </div>
                ) : (
                          </div>

                  </div>
                )}
              </section>

                  <div className="flex items-center justify-between">
                      {t("panel.seeAll")}
                    </Link>
                  </div>
                      <Link
                        key={deployment.id}
                        to={`/clientarea/deployments/${deployment.id}`}
                      >
                        </span>
                      </Link>
                    ))}
        </div>
      )}
    </div>
  );
}
