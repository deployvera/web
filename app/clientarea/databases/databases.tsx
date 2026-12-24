import { DatabaseConnectionHelp } from "./connection-help";
import { confirmAction } from "../../components/confirmation-dialog";
import { serviceNameWithCode, serviceOptionLabel } from "../../lib/service-display";
import { InternalEndpoint } from "../internal-endpoint";
import { ManagedDatabaseLogs } from "./database-logs";
import { ManagedDatabaseBackups } from "./database-backups";
import { CompassAccess } from "./compass-access";
import { useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import {
  CircleAlert,
  Database,
  Info,
  ExternalLink,
  Play,
  Plus,
  RefreshCw,
  Server,
  Square,
  Trash2,
} from "lucide-react";
import type { Route } from "./+types/databases";
import { api, databaseReauthIntent, type ApiManagedDatabase } from "../../api/client";
import { apiMessage, type ApiMessage } from "../../api/errors";
import { useApi, usePolling } from "../../api/use-api";
import { usePreferences } from "../../i18n/context";
import { AdminUnlockHint } from "../admin-unlock-context";
import { langFromMatches, metaFor } from "../../i18n/meta";
import { Card, MetricCard, PageHeader, SectionSkeleton } from "../ui";
import { useHarman } from "../harman/harman-mode";
import { fill, hc } from "../harman/copy";
import { ManagedToolButtons, useDatabaseToolLauncher } from "./managed-tool-actions";



type Filter = "ALL" | ApiManagedDatabase["status"];

export function meta({ matches }: Route.MetaArgs) {
  return metaFor("services", langFromMatches(matches));
}

export default function Databases() {
  const { t, pick } = usePreferences();
  const [searchParams, setSearchParams] = useSearchParams();
  const state = useApi(async () => {
    const [services, managed, external] = await Promise.all([
      api.services(),
      api.managedDatabasesAll(),
      api.databaseConnectionsAll(),
    ]);
    return { services: services.services, managed, external: external.connections };
  }, []);
  const [showCreate, setShowCreate] = useState(searchParams.get("create") === "1");
  const [serviceId, setServiceId] = useState(searchParams.get("service") || "");
  const [name, setName] = useState("");
  const [engine, setEngine] = useState<"POSTGRESQL" | "MONGODB" | "MYSQL" | "REDIS">("POSTGRESQL");
  const [filter, setFilter] = useState<Filter>("ALL");
  const [busy, setBusy] = useState<string | null>(null);
  const { opening, openingTool, open: openUrl, requestReauth, dialog: reauthDialog } = useDatabaseToolLauncher();
  const [copied, setCopied] = useState<string | null>(null);
  const [error, setError] = useState<ApiMessage | null>(null);

  const services = useMemo(
    () => (state.data?.services || []).filter((service) => service.plan_kind === "CONTAINER"),
    [state.data?.services],
  );
  const selectedServiceId = serviceId || services.find((service) => service.status === "ACTIVE")?.id || services[0]?.id || "";
  const databases = state.data?.managed.databases || [];
  const harman = useHarman();
  // Slots come from the API's per-service quota; Harman only adds them up for the heading.
  const dbSlots = (state.data?.managed.quotaPerService ?? 0) * services.filter((service) => service.status === "ACTIVE").length;
  const filtered = filter === "ALL" ? databases : databases.filter((database) => database.status === filter);
  const serviceNames = new Map(services.map((service) => [service.id, serviceNameWithCode(service, pick(service.plan_name))]));
  const counts = {
    ALL: databases.length,
    RUNNING: databases.filter((database) => database.status === "RUNNING").length,
    PROVISIONING: databases.filter((database) => database.status === "PROVISIONING").length,
    FAILED: databases.filter((database) => database.status === "FAILED").length,
  };

  usePolling(() => void state.refresh(), counts.PROVISIONING > 0 ? 7_000 : 30_000, Boolean(state.data));

  const create = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!selectedServiceId) return;
    setBusy("create"); setError(null);
    try {
      await api.createManagedDatabase(selectedServiceId, { name: name.trim(), engine });
      setName(""); setShowCreate(false);
      setSearchParams((current) => {
        current.delete("create"); current.set("service", selectedServiceId); return current;
      });
      await state.reload();
    } catch (caught) { setError(apiMessage(caught)); }
    finally { setBusy(null); }
  };

  const control = async (id: string, action: "start" | "stop" | "restart") => {
    setBusy(`${id}:${action}`); setError(null);
    try { await api.controlManagedDatabase(id, action); await state.reload(); }
    catch (caught) { setError(apiMessage(caught)); }
    finally { setBusy(null); }
  };

  const copy = (id: string) => {
    requestReauth({
      intent: databaseReauthIntent.managedConnection(id),
      onAuthorized: async (token) => {
        setBusy(`${id}:copy`);
        try {
          const { uri } = await api.managedDatabaseConnection(id, token);
          await navigator.clipboard.writeText(uri);
          setCopied(id);
          window.setTimeout(() => setCopied((value) => value === id ? null : value), 2500);
        } finally { setBusy(null); }
      },
    });
  };

  const remove = async (id: string) => {
    if (!(await confirmAction(t("svc.deleteDatabaseConfirm")))) return;
    setBusy(`${id}:delete`); setError(null);
    try { await api.deleteManagedDatabase(id); await state.reload(); }
    catch (caught) { setError(apiMessage(caught)); }
    finally { setBusy(null); }
  };

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow={harman ? pick(hc.dbEyebrow) : undefined}
        title={harman && state.data ? (databases.length ? fill(pick(hc.dbCount), { n: databases.length }) : pick(hc.dbNone)) : t("db.pageTitle")}
        description={harman && state.data && dbSlots > 0 ? fill(pick(hc.dbSlots), { slots: dbSlots, free: Math.max(0, dbSlots - databases.length) }) : t("db.pageLead")}
        action={
          <button type="button" onClick={() => setShowCreate((value) => !value)} className={`nv-btn ${showCreate ? "nv-btn-ghost" : "nv-btn-primary"} inline-flex items-center justify-center gap-2`}>
            <Plus size={16} />{t("svc.addDatabase")}
          </button>
        }
      />

      <details className="calm-section"><summary>{pick({tr:"Duruma göre filtrele",en:"Filter by status",de:"Nach Status filtern",fr:"Filtrer par statut",zh:"按状态筛选"})}</summary>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label={t("db.filterLabel")}>
        {([
          ["ALL", t("db.metricTotal"), counts.ALL, Database, "blue"],
          ["RUNNING", t("db.metricRunning"), counts.RUNNING, Server, "emerald"],
          ["PROVISIONING", t("db.metricPreparing"), counts.PROVISIONING, RefreshCw, "amber"],
          ["FAILED", t("db.metricFailed"), counts.FAILED, CircleAlert, "red"],
        ] as const).map(([value, label, count, icon, tone]) => (
          <button key={value} type="button" onClick={() => setFilter(value)} aria-pressed={filter === value} className={`rounded-2xl text-left transition ${filter === value ? "ring-1 ring-accent" : "hover:-translate-y-0.5"}`}>
            <MetricCard label={label} value={count} icon={icon} tone={tone} />
          </button>
        ))}
      </div>
      </details>

      {showCreate && (
        <Card className="p-5 sm:p-6">
          <form onSubmit={(event) => void create(event)} className="grid gap-4 lg:grid-cols-[1.1fr_1fr_200px_auto] lg:items-end">
            <label className="text-xs font-medium text-panel-muted">{t("db.service")}
              <select required value={selectedServiceId} onChange={(event) => setServiceId(event.target.value)} className="mt-2 w-full rounded-xl border border-panel-border bg-panel-bg px-4 py-2.5 text-sm text-fg">
                {services.map((service) => <option key={service.id} value={service.id} disabled={service.status !== "ACTIVE"}>{serviceOptionLabel(service, pick(service.plan_name))}</option>)}
              </select>
            </label>
            <label className="text-xs font-medium text-panel-muted">{t("svc.databaseName")}
              <input required maxLength={48} value={name} onChange={(event) => setName(event.target.value)} placeholder={t("svc.databaseNamePlaceholder")} className="mt-2 w-full rounded-xl border border-panel-border bg-panel-bg px-4 py-2.5 text-sm text-fg" />
            </label>
            <label className="text-xs font-medium text-panel-muted">{t("svc.databaseEngine")}
              <select value={engine} onChange={(event) => setEngine(event.target.value as typeof engine)} className="mt-2 w-full rounded-xl border border-panel-border bg-panel-bg px-4 py-2.5 text-sm text-fg"><option value="POSTGRESQL">PostgreSQL</option><option value="MYSQL">MySQL</option><option value="MONGODB">MongoDB</option><option value="REDIS">Redis</option></select>
            </label>
            <button type="submit" disabled={!name.trim() || !selectedServiceId || busy === "create"} className="nv-btn nv-btn-primary disabled:opacity-50">{busy === "create" ? t("auth.pending") : t("svc.createDatabase")}</button>
          </form>
        </Card>
      )}

      {(state.error || error) && <p className="rounded-xl border border-danger/25 bg-danger/10 px-4 py-3 text-sm text-danger">{t((error || state.error)!.key, (error || state.error)!.vars)}<AdminUnlockHint errorKey={(error || state.error)!.key} /></p>}

      <section className="space-y-4" data-tour="databases-list">
        {state.loading && !state.data && <SectionSkeleton rows={4} />}
        {state.data && filtered.length === 0 && <Card className="p-8 text-center"><Database className="mx-auto text-panel-muted" /><p className="mt-3 text-sm font-medium text-fg">{t("db.empty")}</p><p className="mt-1 text-xs text-panel-muted">{t("db.emptyLead")}</p></Card>}
        <div className={"grid gap-4 lg:grid-cols-2"}>
          {filtered.map((database) => {
            const running = database.status === "RUNNING";
            const pending = database.status === "PROVISIONING";
            const serviceActive = database.service_status === "ACTIVE";
            const statusClass = running ? "bg-success/10 text-success" : database.status === "FAILED" ? "bg-danger/10 text-danger" : pending ? "bg-warning/10 text-warning" : "bg-elev text-panel-muted";
            return <Card key={database.id} className="p-4">
              <div className="flex items-start gap-3"><span className="rounded-xl bg-accent/10 p-2 text-accent"><Database size={18} /></span><div className="min-w-0 flex-1"><h2 className="truncate text-sm font-semibold text-fg">{database.name}</h2><p className="mt-1 text-xs text-panel-muted">{database.engine === "POSTGRESQL" ? "PostgreSQL" : database.engine === "MYSQL" ? "MySQL" : database.engine === "REDIS" ? "Redis" : "MongoDB"} · {database.database_name}</p><p className="mt-1 truncate text-xs text-panel-muted">{serviceNames.get(database.service_id) || database.service_label || t("db.unknownService")}</p></div><span className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${statusClass}`}>{t(`svc.databaseStatus.${database.status}` as "svc.databaseStatus.RUNNING")}</span></div>
              <DatabaseConnectionHelp engine={database.engine} copied={copied===database.id} disabled={!running||busy!==null} onCopy={()=>void copy(database.id)}/>
              <div className="mt-3 flex flex-wrap gap-2">
                <ManagedToolButtons id={database.id} engine={database.engine} disabled={!running || !serviceActive} opening={opening} openingTool={openingTool} onOpen={openUrl} iconSize={13} className="nv-btn nv-btn-ghost panel-btn-sm inline-flex items-center gap-1.5 disabled:opacity-40" />
                {running ? <button type="button" disabled={busy !== null} onClick={() => void control(database.id, "stop")} className="inline-flex items-center gap-1.5 rounded-full border border-panel-border px-3.5 py-2 text-xs text-fg disabled:opacity-40"><Square size={13} />{t("svc.stopDatabase")}</button> : <button type="button" disabled={!serviceActive || pending || busy !== null} onClick={() => void control(database.id, "start")} className="inline-flex items-center gap-1.5 rounded-full border border-panel-border px-3.5 py-2 text-xs text-fg disabled:opacity-40"><Play size={13} />{t("svc.startDatabase")}</button>}
                <button type="button" disabled={!serviceActive || pending || busy !== null} onClick={() => void control(database.id, "restart")} className="inline-flex items-center gap-1.5 rounded-full border border-panel-border px-3.5 py-2 text-xs text-fg disabled:opacity-40"><RefreshCw size={13} />{t("svc.restartDatabase")}</button>
                <button type="button" disabled={busy !== null} onClick={() => void remove(database.id)} className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-danger/25 px-3.5 py-2 text-xs text-danger disabled:opacity-40"><Trash2 size={13} />{t("svc.deleteDatabase")}</button>
              </div>

              {/* Yedekler Gelişmiş altında kalmaz: rozet ve sorun bandı kartta görünür (iç içe katlanır bölüm yok). */}
              <div className="mt-4"><ManagedDatabaseBackups id={database.id} engine={database.engine} name={database.name} running={running} /></div>
              <details className="calm-section mt-4"><summary>{pick({tr:"Gelişmiş",en:"Advanced",de:"Erweitert",fr:"Avancé",zh:"高级"})}</summary>
              <div className="space-y-3">
              <details className="mt-4 text-xs text-panel-muted"><summary className="cursor-pointer py-2">{pick({tr:"Yalnız sunucu adresi (gelişmiş)",en:"Server address only (advanced)",de:"Nur Serveradresse (erweitert)",fr:"Adresse du serveur uniquement (avancé)",zh:"仅服务器地址（高级）"})}</summary><InternalEndpoint key={database.internal_endpoint?.address} endpoint={database.internal_endpoint} connectionVariable={database.engine === "REDIS" ? "REDIS_URL" : "DATABASE_URL"} /></details>
              <ManagedDatabaseLogs id={database.id} />
              {database.engine === "MONGODB" && <CompassAccess id={database.id} disabled={!running || !serviceActive} />}
              {database.engine === "MONGODB" && <details className="mt-3 text-xs text-panel-muted"><summary className="inline-flex cursor-pointer items-center gap-1.5"><Info size={13} className="text-accent" />{pick({tr:"Mongo Express ve Compass hakkında",en:"About Mongo Express and Compass",de:"Über Mongo Express und Compass",fr:"À propos de Mongo Express et Compass",zh:"关于 Mongo Express 与 Compass"})}</summary><p className="mt-2">{t("db.mongoManageNote")}</p></details>}
              </div></details>
            </Card>;
          })}
        </div>
      </section>

      {state.data && state.data.external.length > 0 && <section><h2 className="text-sm font-semibold text-fg">{t("svc.externalDatabases")}</h2><div className="mt-3 space-y-3">{state.data.external.map((connection) => <Card key={connection.id} className="flex items-center gap-3 p-4"><Database size={17} className="text-panel-muted" /><div className="min-w-0 flex-1"><p className="truncate text-sm text-fg">{connection.label || connection.database_name}</p><p className="text-xs text-panel-muted">{connection.engine === "pgsql" ? "PostgreSQL" : "MySQL"} · {serviceNames.get(connection.service_id || "") || t("db.unknownService")}</p></div><button type="button" disabled={opening === connection.id} onClick={() => void openUrl(connection.id, false)} className="inline-flex items-center gap-1.5 rounded-full border border-panel-border px-4 py-2 text-xs text-fg"><ExternalLink size={13} />{opening === connection.id ? t("auth.pending") : t("svc.manageDatabase")}</button></Card>)}</div></section>}
      {reauthDialog}
    </div>
  );
}
