import { confirmAction, promptAction } from "../../components/confirmation-dialog";
import { FREE_PLAN_ID, freePlanCopy } from "../../data/free-plan";
import { UpgradeCta } from "../upgrade-link";
import { lazy, Suspense, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { Ban, Cpu, ExternalLink, HardDrive, MemoryStick, Pencil, Rocket, Trash2 } from "lucide-react";
import type { Route } from "./+types/service-detail";
import { langFromMatches, metaFor } from "../../i18n/meta";
import { api, databaseReauthIntent, type ApiDeployment, type ApiService } from "../../api/client";
import { useApi } from "../../api/use-api";
import { apiMessage, type ApiMessage } from "../../api/errors";
import { usePreferences } from "../../i18n/context";
import { AdminUnlockHint } from "../admin-unlock-context";
import { formatPlanCpu, formatPlanMemory } from "../../i18n/config";
import { formatPrice } from "../../data/plans";
import { internalMode } from "../../lib/internal-mode";
import { DateText, TimeAgo } from "../../components/datetime";
import { ResourceSummary } from "../resource-summary";
import { sustainedResourceAlerts } from "../resource-alerts";
import {
  AsyncSection, DataList, DataRow, DetailLayout, Grid, ListCard, OverflowMenu, Panel, ResourceGauge, StatusPill, SummaryCard,
  type MenuItem,
} from "../ui";
import { ServiceStatusBadge } from "./status";
import { DeployStatus } from "../deployments/status";
import { DatabaseReauthDialog } from "../databases/database-reauth";
import { ServiceDatabases } from "./service-databases";

// Hata takibi kendi parçasında yüklenir: servis sayfasının ilk yükünü büyütmez.
const ErrorTrackingCard = lazy(() => import("./error-tracking-card"));

export function meta({ matches }: Route.MetaArgs) {
  return metaFor("services", langFromMatches(matches));
}

const copy = {
  service: { tr: "Hizmet", en: "Service", de: "Dienst", fr: "Service", zh: "服务" },
  sections: { tr: "Hizmet bölümleri", en: "Service sections", de: "Dienstbereiche", fr: "Sections du service", zh: "服务分区" },
  overview: { tr: "Genel bakış", en: "Overview", de: "Übersicht", fr: "Aperçu", zh: "概览" },
  apps: { tr: "Uygulamalar", en: "Apps", de: "Apps", fr: "Applications", zh: "应用" },
  databases: { tr: "Veritabanları", en: "Databases", de: "Datenbanken", fr: "Bases de données", zh: "数据库" },
  usage: { tr: "Kullanım", en: "Usage", de: "Nutzung", fr: "Utilisation", zh: "使用情况" },
  settings: { tr: "Ayarlar", en: "Settings", de: "Einstellungen", fr: "Paramètres", zh: "设置" },
  upgrade: { tr: "Yükselt", en: "Upgrade", de: "Upgrade", fr: "Mettre à niveau", zh: "升级" },
  more: { tr: "Daha fazla", en: "More", de: "Mehr", fr: "Plus", zh: "更多" },
  appsStat: { tr: "Uygulama", en: "Apps", de: "Apps", fr: "Apps", zh: "应用" },
  resources: { tr: "Kaynaklar", en: "Resources", de: "Ressourcen", fr: "Ressources", zh: "资源" },
  resourcesDesc: { tr: "Son ölçülen kullanım, paket limitine göre.", en: "Latest measured usage against the plan limit.", de: "Zuletzt gemessene Nutzung im Verhältnis zum Tariflimit.", fr: "Dernière utilisation mesurée par rapport à la limite du forfait.", zh: "最近采样的使用量与套餐限额对比。" },
  recent: { tr: "Son dağıtımlar", en: "Recent deployments", de: "Letzte Deployments", fr: "Derniers déploiements", zh: "最近部署" },
  seeAll: { tr: "Tümünü gör", en: "See all", de: "Alle anzeigen", fr: "Tout voir", zh: "查看全部" },
  highUsage: { tr: "Yüksek kullanım", en: "High usage", de: "Hohe Auslastung", fr: "Utilisation élevée", zh: "使用率较高" },
  highUsageBody: { tr: "Kullanım son beş ölçümde paket limitinin en az %85’ine ulaştı. Limit dolarsa uygulamalar yavaşlayabilir ya da yeniden başlayabilir; yükselterek önüne geçebilirsin.", en: "Usage reached at least 85% of the plan limit in the last five samples. At the limit, apps may slow down or restart; upgrading avoids that.", de: "Die Nutzung erreichte in den letzten fünf Messungen mindestens 85 % des Tariflimits. Am Limit können Apps langsamer werden oder neu starten; ein Upgrade verhindert das.", fr: "Les cinq derniers relevés atteignent au moins 85 % de la limite du forfait. À la limite, les applications peuvent ralentir ou redémarrer ; une mise à niveau l’évite.", zh: "最近五次采样的使用量均达到套餐限额的至少 85%。达到限额后应用可能变慢或重启，升级可避免。" },
  endingTitle: { tr: "Hizmet dönem sonunda sona erecek", en: "This service ends at the period end", de: "Dieser Dienst endet zum Periodenende", fr: "Ce service prendra fin à la fin de la période", zh: "服务将在当前周期结束时终止" },
  specs: { tr: "Teknik özellikler", en: "Technical specs", de: "Technische Daten", fr: "Caractéristiques techniques", zh: "技术规格" },
  planLimits: { tr: "Plan limitleri", en: "Plan limits", de: "Tariflimits", fr: "Limites du forfait", zh: "套餐限额" },
  billing: { tr: "Faturalama", en: "Billing", de: "Abrechnung", fr: "Facturation", zh: "账单" },
  external: { tr: "Aboneliği ve kartı yönet (Paddle)", en: "Manage billing & subscription (Paddle)", de: "Abrechnung & Abo verwalten (Paddle)", fr: "Gérer la facturation (Paddle)", zh: "管理账单与订阅 (Paddle)" },
  billingDesc: { tr: "Abonelik ve kart bilgileri Paddle'ın güvenli sayfasında yönetilir.", en: "Subscription and card details are managed on Paddle's secure page.", de: "Abo und Karte werden auf der sicheren Paddle-Seite verwaltet.", fr: "L’abonnement et la carte se gèrent sur la page sécurisée de Paddle.", zh: "订阅与银行卡信息在 Paddle 的安全页面管理。" },
  nameTitle: { tr: "Hizmet adı", en: "Service name", de: "Dienstname", fr: "Nom du service", zh: "服务名称" },
  nameEmpty: { tr: "Henüz bir ad verilmedi", en: "No name set yet", de: "Noch kein Name", fr: "Aucun nom défini", zh: "尚未设置名称" },
  nameEdit: { tr: "Adı düzenle", en: "Edit name", de: "Name bearbeiten", fr: "Modifier le nom", zh: "编辑名称" },
  namePlaceholder: { tr: "Örn. Üretim API", en: "e.g. Production API", de: "z. B. Produktions-API", fr: "ex. API de production", zh: "例如：生产 API" },
  save: { tr: "Kaydet", en: "Save", de: "Speichern", fr: "Enregistrer", zh: "保存" },
  cancel: { tr: "Vazgeç", en: "Cancel", de: "Abbrechen", fr: "Annuler", zh: "取消" },
  project: { tr: "Proje", en: "Project", de: "Projekt", fr: "Projet", zh: "项目" },
  openSite: { tr: "Siteyi aç", en: "Open site", de: "Seite öffnen", fr: "Ouvrir le site", zh: "打开站点" },
  details: { tr: "Ayrıntılar", en: "Details", de: "Details", fr: "Détails", zh: "详情" },
};

/** Servisin uygulama ve veritabanlarının son ölçülen CPU/RAM'i; toplam bilinmiyorsa gauge "Bilinmiyor" der. */
function ServiceGauges({ service }: { service: ApiService }) {
  const { pick } = usePreferences();
  const state = useApi(() => api.resourceUsage("1h").then((r) => r.report), [service.id]);
  const report = state.data;
  const mine = report?.resources.filter((r) => r.serviceId === service.id) ?? [];
  const sum = (values: Array<number | null | undefined>) => (values.some((v) => v != null) ? values.reduce<number>((a, v) => a + (v ?? 0), 0) : null);
  const cpuPercent = sum(mine.map((r) => r.current.cpuPercent));
  const cpu = cpuPercent != null && report?.cpuCount ? (cpuPercent * report.cpuCount) / 100 : null;
  const memory = sum(mine.map((r) => r.current.memoryMb));
  const fresh = Boolean(report?.latestAt) && !report?.stale;
  const alerts = sustainedResourceAlerts(report).filter((a) => a.id === service.id);
  const cpuLimit = service.cpu_limit ? Number(service.cpu_limit) : null;
  return (
    <>
      {alerts.length > 0 && (
        <Panel tone="warning" title={`${alerts[0].metrics.join(" / ")} · ${pick(copy.highUsage)}`} className="dv-span-full" id="resource-alerts">
          <p className="text-sm text-panel-muted">{pick(copy.highUsageBody)}</p>
          {!internalMode && <Link className="nv-btn nv-btn-ghost mt-3" to="/clientarea/order">{pick(copy.upgrade)}</Link>}
        </Panel>
      )}
      <Panel title={pick(copy.resources)} description={pick(copy.resourcesDesc)}>
        <div className="grid gap-4">
          <ResourceGauge label="CPU" used={fresh ? cpu : null} total={cpuLimit} unit="vCPU" />
          <ResourceGauge label="RAM" used={fresh ? memory : null} total={service.memory_mb} unit="MB" />
        </div>
      </Panel>
    </>
  );
}

function NameEditor({ service, onSaved }: { service: ApiService; onSaved: () => Promise<void> }) {
  const { t, pick } = usePreferences();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ApiMessage | null>(null);

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await api.renameService(service.id, draft.trim());
      await onSaved();
      setEditing(false);
    } catch (caught) {
      setError(apiMessage(caught));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Panel
      title={pick(copy.nameTitle)}
      actions={!editing && (
        <button type="button" className="nv-btn nv-btn-ghost panel-btn-sm" onClick={() => { setDraft(service.label ?? ""); setError(null); setEditing(true); }}>
          <Pencil size={14} />{pick(copy.nameEdit)}
        </button>
      )}
    >
      {!editing && <p className="truncate text-sm text-fg">{service.label?.trim() || pick(copy.nameEmpty)}</p>}
      {editing && (
        <form onSubmit={(event) => void save(event)} className="flex flex-col gap-3 sm:flex-row">
          <input autoFocus maxLength={60} value={draft} onChange={(event) => setDraft(event.target.value)} placeholder={pick(copy.namePlaceholder)} aria-label={pick(copy.nameTitle)} className="min-h-11 min-w-0 flex-1 rounded-xl border border-panel-border bg-panel-bg px-4 text-sm text-fg outline-none focus:border-brand/70" />
          <div className="flex gap-2">
            <button type="submit" disabled={busy} className="nv-btn nv-btn-ghost disabled:opacity-50">{pick(copy.save)}</button>
            <button type="button" disabled={busy} onClick={() => setEditing(false)} className="nv-btn nv-btn-ghost disabled:opacity-50">{pick(copy.cancel)}</button>
          </div>
        </form>
      )}
      {error && <p role="alert" className="mt-3 text-xs text-danger">{t(error.key, error.vars)}<AdminUnlockHint errorKey={error.key} /></p>}
    </Panel>
  );
}

export default function ServiceDetail() {
  const { t, lang, pick } = usePreferences();
  const { id = "" } = useParams();
  const navigate = useNavigate();

  const state = useApi(() => api.service(id), [id]);
  const [mutation, setMutation] = useState<"cancel" | "delete" | "portal" | "offer" | null>(null);
  const [mutationError, setMutationError] = useState<ApiMessage | null>(null);
  const [dangerReauth, setDangerReauth] = useState<"cancel" | "delete" | null>(null);
  // İptalden önce sunulan "kal" teklifi; kolay iptal korunur: "Hayır, iptal et" her zaman aynı belirginlikte görünür.
  const [offer, setOffer] = useState<{ percent: number; intervals: number } | null>(null);
  const [offerApplied, setOfferApplied] = useState(false);

  const openPortal = async () => {
    setMutation("portal"); setMutationError(null);
    try {
      const { url } = await api.paddlePortal();
      window.location.assign(url);
    } catch (error) {
      setMutationError(apiMessage(error));
      setMutation(null);
    }
  };

  const proceedCancel = async () => {
    setOffer(null);
    if (!(await confirmAction(t("svc.cancelConfirm")))) return;
    setDangerReauth("cancel");
  };

  const cancel = async () => {
    setMutation("cancel"); setMutationError(null);
    let available: { percent: number; intervals: number } | null = null;
    try {
      if (internalMode) throw new Error("no-offer");
      const result = await api.serviceRetentionOffer(id);
      if (result.available && result.percent && result.intervals) available = { percent: result.percent, intervals: result.intervals };
    } catch {
      // Teklif yalnız ek bir fırsattır; okunamazsa iptal engellenmez.
    } finally {
      setMutation(null);
    }
    if (available) { setOffer(available); return; }
    await proceedCancel();
  };

  const acceptOffer = async () => {
    setMutation("offer"); setMutationError(null);
    try {
      await api.acceptRetentionOffer(id);
      setOffer(null); setOfferApplied(true);
      await state.reload();
    } catch (error) { setMutationError(apiMessage(error)); }
    finally { setMutation(null); }
  };

  const cancelAuthorized = async (token: string) => {
    setMutation("cancel"); setMutationError(null);
    try { await api.cancelService(id, token); await state.reload(); }
    catch (error) { setMutationError(apiMessage(error)); }
    finally { setMutation(null); }
  };

  const remove = async () => {
    const confirmation = (await promptAction(t("svc.deleteConfirm")));
    if (confirmation !== "DELETE") return;
    setDangerReauth("delete");
  };

  const removeAuthorized = async (token: string) => {
    setMutation("delete"); setMutationError(null);
    try {
      await api.deleteServiceResources(id, token);
      // Kalıcı silme hizmeti TERMINATED durumuna geçirir ve detay uç noktası
      // artık bu kaydı döndürmez. Silinmiş detayı yeniden yüklemek 404 üretip
      // başarılı işlemi yanlışlıkla hata gibi gösteriyordu.
      navigate("/clientarea/services", { replace: true });
    }
    catch (error) { setMutationError(apiMessage(error)); }
    finally { setMutation(null); }
  };

  return (
    <>
      <AsyncSection state={state}>
        {({ service, deployments }: { service: ApiService; deployments: ApiDeployment[] }) => {
          const container = service.plan_kind === "CONTAINER";
          const quotaFull = deployments.length >= service.app_quota;
          const active = service.status === "ACTIVE";
          const failed = deployments.filter((d) => d.status === "FAILED").length;
          const title = service.label || (internalMode ? pick(copy.project) : pick(service.plan_name));
          const hostOf = (d: ApiDeployment) => d.custom_domain || d.public_domain || d.domain;
          const canDelete = ["CANCELLED", "SUSPENDED"].includes(service.status);
          const showDanger = ["ACTIVE", "PENDING", "PROVISIONING", "CANCELLED", "SUSPENDED"].includes(service.status);
          const upgrade = !internalMode ? <Link className="nv-btn nv-btn-primary" to="/clientarea/order">{pick(copy.upgrade)}</Link> : undefined;
          const newApp = container && active && !quotaFull
            ? <Link className="nv-btn nv-btn-primary" to={`/clientarea/deployments/new?service=${service.id}`}>{t("dp.newApp")}</Link>
            : container && quotaFull ? upgrade : undefined;

          const menu: MenuItem[] = [
            { label: pick(copy.settings), href: "#tab=settings" },
            ...(!internalMode && !(container && quotaFull) ? [{ label: pick(copy.upgrade), href: "/clientarea/order" }] : []),
          ];
          const stats = [
            ...(container ? [{ label: pick(copy.appsStat), value: `${deployments.length} / ${service.app_quota}` }] : []),
            ...(service.cpu_limit ? [{ label: "CPU", value: `${Number(service.cpu_limit)} vCPU` }] : []),
            ...(service.memory_mb ? [{ label: "RAM", value: `${service.memory_mb} MB` }] : []),
            ...(!internalMode ? [{ label: t("pa.perMonth"), value: formatPrice(Number(service.unit_price), lang, service.currency) }] : []),
          ].slice(0, 4);

          const appCard = (d: ApiDeployment) => {
            const host = hostOf(d);
            return (
              <ListCard
                key={d.id}
                icon={<Rocket size={18} />}
                title={d.name}
                href={`/clientarea/deployments/${d.id}`}
                status={<DeployStatus status={d.status} lastError={d.last_error} />}
                meta={<>{host && <span>{host}</span>}{d.last_deployed_at && <TimeAgo value={d.last_deployed_at} />}</>}
                primaryAction={d.status === "LIVE" && host ? (
                  <a className="nv-btn nv-btn-ghost panel-btn-sm" href={`https://${host}`} target="_blank" rel="noopener noreferrer"><ExternalLink size={14} />{pick(copy.openSite)}</a>
                ) : undefined}
                menu={[{ label: pick(copy.details), href: `/clientarea/deployments/${d.id}` }]}
              />
            );
          };

          const overview = (
            <Grid cols={2}>
              {!internalMode && service.plan_id === FREE_PLAN_ID && (
                <Panel tone="accent" className="dv-span-full" title={freePlanCopy(lang).permanent}>
                  <p className="text-sm text-panel-muted">{`${service.cpu_limit == null ? "—" : formatPlanCpu(service.cpu_limit, lang)} vCPU · ${service.memory_mb == null ? "— GB" : formatPlanMemory(service.memory_mb, lang)} RAM · ${service.disk_gb ?? "—"} GB SSD · ${t("plans.appQuota", { count: service.app_quota })}`}</p>
                  <p className="mt-2 text-sm text-panel-muted">{pick({ tr: "Kendi alan adı, otomatik yayın ve WebSocket ücretli paketlerde açılır.", en: "Your own domain, automatic deploys and WebSocket are on paid plans.", de: "Eigene Domain, Auto-Deploy und WebSocket gibt es in den kostenpflichtigen Tarifen.", fr: "Votre domaine, le déploiement automatique et WebSocket sont dans les forfaits payants.", zh: "自定义域名、自动部署和 WebSocket 需使用付费套餐。" })}</p>
                  <UpgradeCta className="nv-btn nv-btn-primary panel-btn-sm mt-3" withNote={false} />
                </Panel>
              )}
              {!internalMode && service.cancel_scheduled_at && (
                <Panel tone="warning" className="dv-span-full" title={pick(copy.endingTitle)}>
                  {service.period_ends_at && <p className="text-sm text-panel-muted">{t("svc.endsOn")}: <DateText value={service.period_ends_at} /></p>}
                </Panel>
              )}
              {container && quotaFull && (
                <Panel tone="warning" className="dv-span-full"><p className="text-sm text-fg">{t("dp.quotaFull")}</p></Panel>
              )}
              {container && <ServiceGauges service={service} />}
              {container && (
                <Panel title={pick(copy.recent)} actions={deployments.length > 3 ? <Link className="nv-btn nv-btn-ghost panel-btn-sm" to="#tab=apps">{pick(copy.seeAll)}</Link> : undefined}>
                  {deployments.length === 0
                    ? <p className="flex items-center gap-2 text-sm text-panel-muted"><Rocket size={15} />{t("dp.empty")}</p>
                    : <ul className="grid gap-2">{deployments.slice(0, 3).map((d) => (
                      <li key={d.id}>
                        <Link to={`/clientarea/deployments/${d.id}`} className="flex min-h-11 flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-xl px-1 py-1 text-sm text-fg hover:text-accent">
                          <span className="min-w-0 truncate font-medium">{d.name}</span>
                          <span className="flex items-center gap-2 text-xs text-panel-muted"><DeployStatus status={d.status} lastError={d.last_error} />{d.last_deployed_at && <TimeAgo value={d.last_deployed_at} />}</span>
                        </Link>
                      </li>
                    ))}</ul>}
                </Panel>
              )}
              <Panel title={pick(copy.specs)}>
                <DataList>
                  <DataRow label={t("pa.colStatus")} value={<ServiceStatusBadge status={service.status} />} />
                  {!internalMode && service.period_ends_at && (
                    <DataRow label={service.cancel_scheduled_at ? t("svc.endsOn") : t("svc.renews")} value={<DateText value={service.period_ends_at} />} />
                  )}
                  <DataRow label="ID" value={`DV-${service.id.slice(0, 8).toUpperCase()}`} mono />
                </DataList>
              </Panel>
            </Grid>
          );

          const appsTab = (
            <Panel
              title={t("dp.title")}
              actions={container && active && !quotaFull && deployments.length > 0 ? (
                <Link className="nv-btn nv-btn-ghost panel-btn-sm" to={`/clientarea/deployments/new?service=${service.id}`}>{t("dp.newApp")}</Link>
              ) : undefined}
            >
              {deployments.length === 0
                ? <p className="flex items-center gap-2 text-sm text-panel-muted"><Rocket size={15} />{t("dp.empty")}</p>
                : <div className="grid gap-3">{deployments.map(appCard)}</div>}
              {quotaFull && <p className="mt-4 text-xs text-warning">{t("dp.quotaFull")}</p>}
            </Panel>
          );

          const usageTab = (
            <Grid cols={2}>
              <Panel title={pick(copy.specs)} className={container ? "" : "dv-span-full"}>
                <DataList>
                  {!internalMode && <DataRow label={t("pa.perMonth")} value={formatPrice(Number(service.unit_price), lang, service.currency)} />}
                  {service.cpu_limit && <DataRow label="CPU" value={<span className="inline-flex items-center gap-1.5"><Cpu size={13} />{Number(service.cpu_limit)} vCPU</span>} />}
                  {service.memory_mb && <DataRow label="RAM" value={<span className="inline-flex items-center gap-1.5"><MemoryStick size={13} />{service.memory_mb} MB</span>} />}
                  {service.disk_gb && <DataRow label={t("panel.disk")} value={<span className="inline-flex items-center gap-1.5"><HardDrive size={13} />{service.disk_gb} GB</span>} />}
                  {!internalMode && service.period_ends_at && <DataRow label={service.cancel_scheduled_at ? t("svc.endsOn") : t("svc.renews")} value={<DateText value={service.period_ends_at} />} />}
                  {container && <DataRow label={t("dp.title")} value={t("svc.apps", { used: deployments.length, total: service.app_quota })} />}
                </DataList>
              </Panel>
              {container && <div className="dv-span-full"><ResourceSummary serviceId={service.id} /></div>}
            </Grid>
          );

          const settingsTab = (
            <Grid cols={2}>
              <div className={!internalMode && service.payment_provider === "PADDLE" ? "" : "dv-span-full"}><NameEditor service={service} onSaved={async () => { await state.reload(); }} /></div>
              {!internalMode && service.payment_provider === "PADDLE" && (
                <Panel title={pick(copy.billing)} description={pick(copy.billingDesc)}>
                  <button type="button" disabled={mutation !== null} onClick={() => void openPortal()} className="nv-btn nv-btn-ghost disabled:opacity-50">
                    <ExternalLink size={14} />{mutation === "portal" ? t("auth.pending") : pick(copy.external)}
                  </button>
                </Panel>
              )}
              {container && !internalMode && (
                <div id="error-tracking" className="dv-span-full scroll-mt-24">
                  <Suspense fallback={null}>
                    <ErrorTrackingCard serviceId={service.id} active={active} />
                  </Suspense>
                </div>
              )}
              {showDanger && (
                <Panel tone="danger" className="dv-span-full" title={t("svc.dangerZone")} description={canDelete ? t("svc.deleteLead") : t("svc.cancelLead")}>
                  {!internalMode && offerApplied && <p role="status" className="mb-3 text-xs text-accent">{t("svc.offerApplied")}</p>}
                  {!internalMode && offer && (
                    <div className="mb-4 rounded-xl border border-accent/40 bg-accent/5 p-4" role="group" aria-label={t("svc.offerTitle")}>
                      <h3 className="text-sm font-semibold text-fg">{t("svc.offerTitle")}</h3>
                      <p className="mt-1 text-xs leading-5 text-panel-muted">{t("svc.offerBody", { percent: offer.percent, intervals: offer.intervals })}</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <button type="button" disabled={mutation !== null} onClick={() => void acceptOffer()} className="nv-btn nv-btn-ghost disabled:opacity-50">{mutation === "offer" ? t("auth.pending") : t("svc.offerAccept")}</button>
                        <button type="button" disabled={mutation !== null} onClick={() => void proceedCancel()} className="nv-btn nv-btn-ghost text-danger disabled:opacity-50"><Ban size={14} />{t("svc.offerDecline")}</button>
                      </div>
                    </div>
                  )}
                  {mutationError && <p role="alert" className="mb-3 text-xs text-danger">{t(mutationError.key, mutationError.vars)}<AdminUnlockHint errorKey={mutationError.key} /></p>}
                  {canDelete ? (
                    <button type="button" disabled={mutation !== null} onClick={() => void remove()} className="nv-btn nv-btn-ghost text-danger disabled:opacity-50"><Trash2 size={14} />{mutation === "delete" ? t("svc.deleting") : t("svc.deleteResources")}</button>
                  ) : (
                    <button type="button" disabled={mutation !== null || Boolean(service.cancel_scheduled_at)} onClick={() => void cancel()} className="nv-btn nv-btn-ghost text-danger disabled:opacity-50"><Ban size={14} />{mutation === "cancel" ? t("svc.cancelling") : t("svc.cancelService")}</button>
                  )}
                </Panel>
              )}
            </Grid>
          );

          return (
            <DetailLayout
              label={pick(copy.sections)}
              defaultTab="overview"
              summary={
                <SummaryCard
                  eyebrow={pick(copy.service)}
                  title={title}
                  status={<ServiceStatusBadge status={service.status} />}
                  subtitle={`${internalMode ? "" : `${pick(service.plan_name)} · `}DV-${service.id.slice(0, 8).toUpperCase()}`}
                  primaryAction={newApp}
                  secondaryActions={<OverflowMenu items={menu} label={pick(copy.more)} />}
                  stats={stats}
                />
              }
              tabs={[
                { id: "overview", label: pick(copy.overview), content: overview },
                ...(container ? [{ id: "apps", label: pick(copy.apps), badge: failed ? <StatusPill tone="danger">{failed}</StatusPill> : undefined, content: appsTab }] : []),
                { id: "databases", label: pick(copy.databases), content: <ServiceDatabases serviceId={service.id} active={active} /> },
                { id: "usage", label: pick(copy.usage), content: usageTab },
                { id: "settings", label: pick(copy.settings), content: settingsTab },
              ]}
            />
          );
        }}
      </AsyncSection>
      {dangerReauth && (
        <DatabaseReauthDialog
          purpose="security"
          intent={dangerReauth === "cancel"
            ? databaseReauthIntent.serviceCancel(id)
            : databaseReauthIntent.serviceDelete(id)}
          onClose={() => setDangerReauth(null)}
          onAuthorized={async (token) => {
            if (dangerReauth === "cancel") await cancelAuthorized(token);
            else await removeAuthorized(token);
            setDangerReauth(null);
          }}
        />
      )}
    </>
  );
}
