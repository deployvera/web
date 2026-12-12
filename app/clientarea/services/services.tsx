import { Link } from "react-router";
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Cpu,
  HardDrive,
  MemoryStick,
  Rocket,
  Server,
  Settings2,
} from "lucide-react";
import type { Route } from "./+types/services";
import { langFromMatches, metaFor } from "../../i18n/meta";
import { api, type ApiService } from "../../api/client";
import { useApi } from "../../api/use-api";
import { usePreferences } from "../../i18n/context";
import { formatPrice } from "../../data/plans";
import { DateText } from "../../components/datetime";
import { Card, PageHeader, AsyncSection, EmptyState, MetricCard, RefreshButton } from "../ui";
import { ServiceStatusBadge } from "./status";
import { internalMode } from "../../lib/internal-mode";

export function meta({ matches }: Route.MetaArgs) {
  return metaFor("services", langFromMatches(matches));
}

/** Kaynak limitleri satırı — plan verisi eksikse o parça hiç çizilmez. */
function Resources({ service }: { service: ApiService }) {
  const items = [
    service.cpu_limit && { icon: Cpu, text: `${Number(service.cpu_limit)} vCPU` },
    service.memory_mb && { icon: MemoryStick, text: `${service.memory_mb} MB` },
    service.disk_gb && { icon: HardDrive, text: `${service.disk_gb} GB` },
  ].filter(Boolean) as Array<{ icon: typeof Cpu; text: string }>;

  if (items.length === 0) return null;

  return (
    <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
      {items.map(({ icon: Icon, text }) => (
        <span key={text} className="inline-flex items-center gap-1.5 text-sm text-panel-muted">
          <Icon size={14} />
          {text}
        </span>
      ))}
    </div>
  );
}

export default function Services() {
  const { t, lang, pick } = usePreferences();
  // API bu kayıtları zaten dönmez; bu ikinci katman, eski bir API sürümü ya
  // da önbellek cevap verse bile kalıcı kapatılmış hizmetin müşteriye
  // görünmesini engeller. Kayıt yönetim paneli/veritabanında kalır.
  const state = useApi(
    () => api.services().then((r) => r.services.filter((service) => service.status !== "TERMINATED")),
    [],
  );
  const services = state.data ?? [];
  const active = services.filter((service) => service.status === "ACTIVE");
  const renewingSoon = services.filter((service) => {
    if (!service.period_ends_at) return false;
    const remaining = new Date(service.period_ends_at).getTime() - Date.now();
    return remaining > 0 && remaining <= 30 * 86_400_000;
  });
  const needsAttention = services.filter(
    (service) => service.status === "SUSPENDED" || service.status === "CANCELLED",
  );

  return (
    <div className="space-y-8">
      <PageHeader
        title={internalMode ? pick({ tr: "Projeler", en: "Projects", de: "Projekte", fr: "Projets", zh: "项目" }) : t("pa.servicesTitle")}
        description={internalMode ? pick({ tr: "Kaynakları ve bağlı uygulamaları proje bazında yönetin.", en: "Manage resources and attached apps by project.", de: "Ressourcen und Apps projektweise verwalten.", fr: "Gérez les ressources et applications par projet.", zh: "按项目管理资源和关联应用。" }) : t("pa.servicesLead")}
        action={
          <div className="flex flex-wrap items-center gap-2">
            <RefreshButton onRefresh={state.reload} lastLoadedAt={state.lastLoadedAt} />
            <Link
              to="/clientarea/order"
              className="nv-btn nv-btn-primary inline-flex items-center justify-center"
            >
              {internalMode ? pick({ tr: "Proje oluştur", en: "Create project", de: "Projekt erstellen", fr: "Créer un projet", zh: "创建项目" }) : t("pa.newPlan")}
            </Link>
          </div>
        }
      />

      <details className="calm-section"><summary>{pick({tr:"Özet",en:"Summary",de:"Übersicht",fr:"Résumé",zh:"概览"})}</summary>
      <div data-tour="services-summary" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <MetricCard icon={Server} label={t("pa.metricTotalServices")} value={state.data ? services.length : "—"} tone="blue" />
        <MetricCard icon={CheckCircle2} label={t("pa.metricActiveServices")} value={state.data ? active.length : "—"} tone="emerald" />
        <MetricCard icon={CalendarClock} label={t("pa.metricRenewingSoon")} value={state.data ? renewingSoon.length : "—"} tone="amber" />
        <MetricCard icon={AlertTriangle} label={t("pa.metricServiceAttention")} value={state.data ? needsAttention.length : "—"} tone="red" />
      </div>
      </details>

      <AsyncSection
        state={state}
        empty={{
          when: (list) => list.length === 0,
          render: (
            <EmptyState
              icon={<Server size={26} />}
              title={internalMode ? pick({ tr: "Henüz proje yok", en: "No projects yet", de: "Noch keine Projekte", fr: "Aucun projet", zh: "暂无项目" }) : t("svc.empty")}
              description={internalMode ? pick({ tr: "Kaynak seçerek ilk projenizi oluşturun.", en: "Choose resources to create your first project.", de: "Wählen Sie Ressourcen für Ihr erstes Projekt.", fr: "Choisissez les ressources de votre premier projet.", zh: "选择资源以创建第一个项目。" }) : t("svc.emptyLead")}
              action={
                <Link
                  to="/clientarea/order"
                  className="nv-btn nv-btn-ghost inline-flex items-center"
                >
                  {internalMode ? pick({ tr: "Proje oluştur", en: "Create project", de: "Projekt erstellen", fr: "Créer un projet", zh: "创建项目" }) : t("sv.orderTitle")}
                </Link>
              }
            />
          ),
        }}
      >
        {(list: ApiService[]) => (
          <div data-tour="services-list" className="space-y-3">
            {list.map((service) => (
              <Card key={service.id} className="p-5 sm:p-6">
                <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-3">
                      <h2 className="text-lg font-medium tracking-[-0.02em] text-fg">
                        {service.label || pick(service.plan_name)}
                      </h2>
                      <span className="font-mono text-xs text-panel-muted">DV-{service.id.slice(0, 8).toUpperCase()}</span>
                      <ServiceStatusBadge status={service.status} />
                      {service.shared_access&&<span className="rounded-full border border-accent/30 px-2.5 py-1 text-xs text-accent">{pick({tr:"Paylaşılan · Tam yetki",en:"Shared · Full access",de:"Geteilt · Vollzugriff",fr:"Partagé · Accès complet",zh:"共享 · 完全管理权限"})}</span>}
                    </div>
                    <p className="mt-1.5 text-sm text-panel-muted">
                      {!internalMode && pick(service.plan_name)}
                      {service.plan_kind === "CONTAINER" && (
                        <>
                          {!internalMode && " · "}
                          {t("svc.apps", {
                            used: service.deployment_count ?? 0,
                            total: service.app_quota,
                          })}
                        </>
                      )}
                    </p>

                    <Resources service={service} />
                  </div>

                  <div className="shrink-0 lg:text-right">
                    {!internalMode && <p className="text-sm text-fg">
                      {formatPrice(Number(service.unit_price), lang, service.currency)}
                      <span className="text-panel-muted"> {t("pa.perMonth")}</span>
                    </p>}
                    {!internalMode && service.period_ends_at && (
                      <p className="mt-1 text-xs text-panel-muted">
                        {service.cancel_scheduled_at ? t("svc.endsOn") : t("svc.renews")} <DateText value={service.period_ends_at} />
                      </p>
                    )}

                    <div className="mt-4 flex flex-wrap gap-2 lg:justify-end">
                      <Link
                        to={`/clientarea/services/${service.id}`}
                        className="inline-flex items-center gap-1.5 rounded-full border border-panel-border px-4 py-2 text-xs text-fg transition-colors hover:bg-panel-hover"
                      >
                        <Settings2 size={13} />
                        {t("pa.manage")}
                      </Link>
                      {/* Konteyner paketlerinde asıl eylem dağıtım yapmak */}
                      {service.plan_kind === "CONTAINER" && service.status === "ACTIVE" && (
                        <Link
                          to={`/clientarea/deployments/new?service=${service.id}`}
                          className="inline-flex items-center gap-1.5 rounded-full border border-panel-border px-4 py-2 text-xs text-fg transition-colors hover:bg-panel-hover"
                        >
                          <Rocket size={13} />
                          {t("dp.newApp")}
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </AsyncSection>
    </div>
  );
}
