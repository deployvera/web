import { useState } from "react";
import { Link } from "react-router";
import { Database, ExternalLink, Plus } from "lucide-react";
import { api, databaseReauthIntent } from "../../api/client";
import { useApi, usePolling } from "../../api/use-api";
import { apiMessage, type ApiMessage } from "../../api/errors";
import { usePreferences } from "../../i18n/context";
import { confirmAction } from "../../components/confirmation-dialog";
import { managedDatabaseTools, managedEngineLabel, type ManagedTool } from "../../api/database-tools";
import { AdminUnlockHint } from "../admin-unlock-context";
import { ManagedDatabaseLogs } from "../databases/database-logs";
import { CompassAccess } from "../databases/compass-access";
import { useDatabaseToolLauncher } from "../databases/managed-tool-actions";
import { ListCard, Panel, StatusPill, type MenuItem, type Tone } from "../ui";

const copy = {
  note: {
    tr: "Uygulama bağlantısı iç ağ içindir. MongoDB Compass için veritabanınızın altındaki “Compass ile bağlan” seçeneğiyle 30 dakikalık erişim açabilirsiniz.",
    en: "The app connection uses the internal network. For MongoDB Compass, use “Connect with Compass” below your database to open 30-minute access.",
    de: "Die App-Verbindung nutzt das interne Netzwerk. Mit „Mit Compass verbinden“ unter Ihrer Datenbank können Sie einen 30-minütigen Zugang öffnen.",
    fr: "La connexion de l’application utilise le réseau interne. Sous votre base de données, « Se connecter avec Compass » permet d’activer un accès de 30 minutes.",
    zh: "应用连接使用内部网络。点击数据库下方的“使用 Compass 连接”即可开启 30 分钟访问。",
  },
  copyApp: { tr: "Uygulama bağlantısını kopyala", en: "Copy app connection", de: "App-Verbindung kopieren", fr: "Copier la connexion de l'application", zh: "复制应用连接" },
  redis: { tr: "Redis Commander'ı aç", en: "Open Redis Commander", de: "Redis Commander öffnen", fr: "Ouvrir Redis Commander", zh: "打开 Redis Commander" },
  externalTitle: { tr: "Dış veritabanları", en: "External databases", de: "Externe Datenbanken", fr: "Bases externes", zh: "外部数据库" },
};

const toolLabel = (tool: ManagedTool, manage: string, redis: string) =>
  tool === "redis" ? redis : tool === "phpmyadmin" ? "phpMyAdmin" : manage;

export function ServiceDatabases({ serviceId, active }: { serviceId: string; active: boolean }) {
  const { t, pick } = usePreferences();
  const state = useApi(
    async () => {
      const [managed, external] = await Promise.all([api.managedDatabases(serviceId), api.databaseConnections(serviceId)]);
      return { managed, external: external.connections };
    },
    [serviceId],
  );
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState("");
  const [engine, setEngine] = useState<"POSTGRESQL" | "MYSQL" | "MONGODB" | "REDIS">("POSTGRESQL");
  const [busy, setBusy] = useState<string | null>(null);
  const { opening, open: manage, requestReauth, dialog: reauthDialog } = useDatabaseToolLauncher();
  const [error, setError] = useState<ApiMessage | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const preparing = state.data?.managed.databases.some((database) => database.status === "PROVISIONING") ?? false;
  usePolling(() => void state.refresh(), 7_000, preparing);

  const run = async (key: string, job: () => Promise<void>) => {
    setBusy(key);
    setError(null);
    try { await job(); } catch (caught) { setError(apiMessage(caught)); } finally { setBusy(null); }
  };
  const mutate = (id: string, action: "start" | "stop" | "restart") =>
    run(`${id}:${action}`, async () => { await api.controlManagedDatabase(id, action); await state.reload(); });
  const create = (event: React.FormEvent) => {
    event.preventDefault();
    void run("create", async () => {
      await api.createManagedDatabase(serviceId, { name: name.trim(), engine });
      setName("");
      setShowCreate(false);
      await state.reload();
    });
  };
  const copyConnection = (id: string) => requestReauth({
    intent: databaseReauthIntent.managedConnection(id),
    onAuthorized: async (token) => {
      setBusy(`${id}:connection`);
      try {
        const { uri } = await api.managedDatabaseConnection(id, token);
        await navigator.clipboard.writeText(uri);
        setCopied(id);
        window.setTimeout(() => setCopied((current) => (current === id ? null : current)), 2500);
      } finally { setBusy(null); }
    },
  });
  const remove = async (id: string) => {
    if (!(await confirmAction(t("svc.deleteDatabaseConfirm")))) return;
    void run(`${id}:delete`, async () => { await api.deleteManagedDatabase(id); await state.reload(); });
  };

  const tone = (status: string): Tone => status === "RUNNING" ? "success" : status === "FAILED" ? "danger" : status === "PROVISIONING" ? "warning" : "neutral";
  const manageLabel = t("svc.manageDatabase");
  const redisLabel = pick(copy.redis);

  return (
    <Panel
      title={t("svc.databases")}
      description={<>{t("svc.databaseQuotaNote")} {pick(copy.note)}</>}
      actions={
        <>
          <Link to={`/clientarea/databases?service=${serviceId}`} className="nv-btn nv-btn-ghost panel-btn-sm">{t("db.viewAll")}</Link>
          {active && (
            <button type="button" aria-expanded={showCreate} onClick={() => setShowCreate((value) => !value)} className="nv-btn nv-btn-ghost panel-btn-sm">
              <Plus size={14} />{t("svc.addDatabase")}
            </button>
          )}
        </>
      }
    >
      {showCreate && (
        <form onSubmit={create} className="mb-4 grid gap-3 sm:grid-cols-[1fr_180px_auto] sm:items-end">
          <label className="text-xs font-medium text-panel-muted">{t("svc.databaseName")}
            <input required maxLength={48} value={name} onChange={(event) => setName(event.target.value)} placeholder={t("svc.databaseNamePlaceholder")} className="mt-2 min-h-11 w-full rounded-xl border border-panel-border bg-panel-card px-4 text-sm text-fg outline-none focus:border-accent/70" />
          </label>
          <label className="text-xs font-medium text-panel-muted">{t("svc.databaseEngine")}
            <select value={engine} onChange={(event) => setEngine(event.target.value as typeof engine)} className="mt-2 min-h-11 w-full rounded-xl border border-panel-border bg-panel-card px-4 text-sm text-fg outline-none focus:border-accent/70">
              <option value="POSTGRESQL">PostgreSQL</option>
              <option value="MYSQL">MySQL</option>
              <option value="MONGODB">MongoDB</option>
              <option value="REDIS">Redis</option>
            </select>
          </label>
          <button type="submit" disabled={!name.trim() || busy === "create"} className="nv-btn nv-btn-ghost disabled:opacity-50">
            <Database size={14} />{busy === "create" ? t("auth.pending") : t("svc.createDatabase")}
          </button>
        </form>
      )}

      {state.loading && !state.data ? <p className="text-sm text-panel-muted">{t("common.loading")}</p> : null}
      {state.error ? <p role="alert" className="text-xs text-danger">{t(state.error.key, state.error.vars)}</p> : null}
      {!active && <p className="mb-3 text-xs text-warning">{t("svc.databasesInactive")}</p>}

      {state.data && (
        <div className="grid gap-3">
          {state.data.managed.databases.length === 0 ? (
            <p className="rounded-xl border border-dashed border-panel-border px-4 py-5 text-sm text-panel-muted">{t("svc.noManagedDatabases")}</p>
          ) : state.data.managed.databases.map((database) => {
            const running = database.status === "RUNNING";
            const pending = database.status === "PROVISIONING";
            const [first, ...others] = managedDatabaseTools(database.engine);
            const toolItem = (tool: ManagedTool): MenuItem => ({
              label: toolLabel(tool, manageLabel, redisLabel),
              icon: <ExternalLink size={14} />,
              disabled: !active || !running,
              onSelect: () => manage(database.id, true, tool),
            });
            const menu: MenuItem[] = [
              ...others.map(toolItem),
              { label: copied === database.id ? t("svc.connectionCopied") : pick(copy.copyApp), disabled: !active || pending || busy !== null, onSelect: () => copyConnection(database.id) },
              running
                ? { label: t("svc.stopDatabase"), disabled: busy !== null, onSelect: () => void mutate(database.id, "stop") }
                : { label: t("svc.startDatabase"), disabled: !active || pending || busy !== null, onSelect: () => void mutate(database.id, "start") },
              { label: t("svc.restartDatabase"), disabled: !active || pending || busy !== null, onSelect: () => void mutate(database.id, "restart") },
              { label: t("svc.deleteDatabase"), danger: true, disabled: busy !== null, onSelect: () => void remove(database.id) },
            ];
            return (
              <ListCard
                key={database.id}
                icon={<Database size={18} />}
                title={database.name}
                status={<StatusPill tone={tone(database.status)} live={pending}>{t(`svc.databaseStatus.${database.status}` as "svc.databaseStatus.RUNNING")}</StatusPill>}
                meta={<span>{managedEngineLabel(database.engine)} · {database.database_name}</span>}
                primaryAction={first && (
                  <button type="button" disabled={!active || !running || opening === database.id} onClick={() => manage(database.id, true, first)} className="nv-btn nv-btn-ghost panel-btn-sm disabled:opacity-40">
                    <ExternalLink size={14} />{opening === database.id ? t("auth.pending") : toolLabel(first, manageLabel, redisLabel)}
                  </button>
                )}
                menu={menu}
              >
                <ManagedDatabaseLogs id={database.id} />
                {database.engine === "MONGODB" && <CompassAccess id={database.id} disabled={!active || !running} />}
              </ListCard>
            );
          })}

          {state.data.external.length > 0 && <h3 className="mt-3 text-xs font-medium uppercase tracking-wider text-panel-muted">{pick(copy.externalTitle)}</h3>}
          {state.data.external.map((connection) => (
            <ListCard
              key={connection.id}
              icon={<Database size={18} />}
              title={connection.label || connection.database_name}
              meta={<span>{connection.engine === "pgsql" ? "PostgreSQL" : "MySQL"} · {connection.database_name}</span>}
              primaryAction={
                <button type="button" disabled={!active || opening === connection.id} onClick={() => manage(connection.id, false)} className="nv-btn nv-btn-ghost panel-btn-sm disabled:opacity-50">
                  <ExternalLink size={14} />{opening === connection.id ? t("auth.pending") : manageLabel}
                </button>
              }
            />
          ))}
          <p className="text-xs text-panel-muted">{t("svc.databaseQuota", { used: state.data.managed.quota.used, total: state.data.managed.quota.limit })}</p>
        </div>
      )}
      {error && <p role="alert" className="mt-3 text-xs text-danger">{t(error.key, error.vars)}<AdminUnlockHint errorKey={error.key} /></p>}
      {reauthDialog}
    </Panel>
  );
}
