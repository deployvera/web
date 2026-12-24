import { useState } from "react";
import { Link } from "react-router";
import { ArrowRight, Play, RotateCw, Square } from "lucide-react";
import { api, type HostServiceHost, type HostServiceItem, type Pm2Action } from "../../api/client";
import { useApi, usePolling } from "../../api/use-api";
import { apiMessage } from "../../api/errors";
import { confirmAction } from "../../components/confirmation-dialog";
import { usePreferences } from "../../i18n/context";
import { groupBlueGreen, type ColorGroup } from "../../shared/pm2-groups";
import { Card } from "../ui";
import {
  HOST_SERVICES_PATH, KIND_LABELS, STATUS_PILL, availableActions, formatCpu, formatMemory, UPTIME_UNITS, formatUptime, groupTone, hostServiceKey, isRunningStatus, needsConfirm,
} from "./host-services";

/**
 * Internal Workspace: kullanıcıya atanmış PM2 süreçleri ve Windows servisleri dağıtım sayfasında, uygulama kartlarıyla
 * aynı görünümde "sunucu servisi" olarak listelenir. Ayrıntılı işlemler (loglar, erişim) "Sunucu servislerim" sayfasındadır.
 */
const copy = {
  section: { tr: "Sunucu servisleri", en: "Server services", de: "Server-Dienste", fr: "Services serveur", zh: "服务器服务" },
  count: { tr: "servis", en: "services", de: "Dienste", fr: "services", zh: "个服务" },
  hostDown: { tr: "Bu makineye ulaşılamıyor; durumlar bilinmiyor.", en: "This host cannot be reached; statuses are unknown.", de: "Dieser Rechner ist nicht erreichbar; Status unbekannt.", fr: "Cette machine est injoignable ; les états sont inconnus.", zh: "无法连接到此主机，状态未知。" },
  manage: { tr: "Yönet", en: "Manage", de: "Verwalten", fr: "Gérer", zh: "管理" },
  detail: { tr: "Loglar ve detay", en: "Logs and detail", de: "Logs und Details", fr: "Journaux et détail", zh: "日志与详情" },
  cpu: { tr: "CPU", en: "CPU", de: "CPU", fr: "CPU", zh: "CPU" },
  memory: { tr: "Bellek", en: "Memory", de: "Speicher", fr: "Mémoire", zh: "内存" },
  uptime: { tr: "Çalışma süresi", en: "Uptime", de: "Laufzeit", fr: "Durée de fonctionnement", zh: "运行时间" },
  restarts: { tr: "Yeniden başlama", en: "Restarts", de: "Neustarts", fr: "Redémarrages", zh: "重启次数" },
  restart: { tr: "Yeniden başlat", en: "Restart", de: "Neu starten", fr: "Redémarrer", zh: "重启" },
  start: { tr: "Başlat", en: "Start", de: "Starten", fr: "Démarrer", zh: "启动" },
  stop: { tr: "Durdur", en: "Stop", de: "Stoppen", fr: "Arrêter", zh: "停止" },
  confirmStop: { tr: "Durdurulsun mu? Çalışan kullanıcılar etkilenebilir.", en: "Stop it? Running users may be affected.", de: "Stoppen? Aktive Nutzer können betroffen sein.", fr: "L’arrêter ? Les utilisateurs actifs peuvent être affectés.", zh: "停止？正在使用的用户可能受影响。" },
  confirmRestart: { tr: "Yeniden başlatılsın mı? Kısa bir kesinti olabilir.", en: "Restart it? There may be a short interruption.", de: "Neu starten? Es kann kurz zu einer Unterbrechung kommen.", fr: "Le redémarrer ? Une brève interruption est possible.", zh: "重启？可能出现短暂中断。" },
};

const ACTION_ICON = { restart: RotateCw, start: Play, stop: Square } as const;

function ServiceCard({ host, group, busy, onAct }: {
  host: HostServiceHost;
  group: ColorGroup<HostServiceItem>;
  busy: string | null;
  onAct: (item: HostServiceItem, action: Pm2Action) => void;
}) {
  const { pick, lang } = usePreferences();
  const first = group.members[0].item;
  const pill = STATUS_PILL[groupTone(group.members.map(({ item }) => item.status))];
  // Kartta tek bir öğenin değerleri gösterilir: çalışan renk (yoksa ilk üye).
  const shown = group.members.find(({ item }) => isRunningStatus(item.status))?.item ?? first;
  const subtitle = first.kind === "winsvc" && first.displayName && first.displayName !== first.name ? first.displayName : null;
  const stats: Array<[keyof typeof copy, string]> = [
    ["cpu", formatCpu(shown.cpu)],
    ["memory", formatMemory(shown.memoryBytes)],
    ["uptime", isRunningStatus(shown.status) ? formatUptime(shown.uptimeMs, UPTIME_UNITS[lang] ?? UPTIME_UNITS.en) : "—"],
    ["restarts", typeof shown.restarts === "number" ? String(shown.restarts) : "—"],
  ];
  return (
    <Card className="flex h-full flex-col p-5 transition-all hover:border-line-strong hover:shadow-lg sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h3 className="min-w-0 flex-1 truncate font-mono text-lg font-medium tracking-[-0.02em] text-fg" title={group.baseName}>{group.baseName}</h3>
        <span className="status-pill" data-tone={pill.tone} title={pick(pill.label)}>{pick(pill.label)}</span>
      </div>
      <p className="mt-2 flex min-w-0 flex-wrap items-center gap-2 text-sm text-panel-muted">
        <span className="inline-flex shrink-0 rounded-full border border-panel-border px-2 py-0.5 text-xs" data-kind={first.kind}>{pick(KIND_LABELS[first.kind])}</span>
        {group.members.some(({ color }) => color) && group.members.map(({ item, color }) => color && (
          <span key={item.name} className="shrink-0 font-mono text-xs" title={item.name}>{color}: {item.status}</span>
        ))}
        {subtitle && <span className="min-w-0 truncate">{subtitle}</span>}
      </p>
      <dl className="mt-5 grid grid-cols-2 gap-x-5 gap-y-4 border-t border-panel-border pt-5">
        {stats.map(([key, value]) => (
          <div key={key}><dt className="text-xs text-panel-muted">{pick(copy[key])}</dt><dd className="mt-0.5 font-mono text-sm text-fg">{value}</dd></div>
        ))}
      </dl>
      <div className="mt-auto flex flex-wrap gap-2 pt-6">
        {group.members.flatMap(({ item, color }) => availableActions(item)
          .filter((action): action is "restart" | "start" | "stop" => action !== "reload")
          .map((action) => {
            const Icon = ACTION_ICON[action];
            const label = `${pick(copy[action])}${color ? ` (${color})` : ""}`;
            return (
              <button key={`${item.name}:${action}`} type="button" disabled={busy === hostServiceKey(host.id, item)}
                className={`nv-btn nv-btn-ghost panel-btn-sm inline-flex flex-1 items-center justify-center gap-2 ${action === "stop" ? "hover:text-danger" : ""}`}
                aria-label={`${pick(copy[action])}: ${item.name}`} onClick={() => onAct(item, action)}>
                <Icon size={14} aria-hidden="true" /> {label}
              </button>
            );
          }))}
      </div>
      <Link to={HOST_SERVICES_PATH} className="mt-2 inline-flex items-center justify-center gap-1.5 text-xs text-panel-muted hover:text-fg">{pick(copy.detail)} <ArrowRight size={13} /></Link>
    </Card>
  );
}

function HostSection({ host, onChanged }: { host: HostServiceHost; onChanged: () => Promise<void> }) {
  const { pick, t } = usePreferences();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const groups = groupBlueGreen(host.items);
  const headingId = `host-services-${host.id}`;

  const act = async (item: HostServiceItem, action: Pm2Action) => {
    if (needsConfirm(action) && !(await confirmAction(`${item.name}: ${pick(action === "stop" ? copy.confirmStop : copy.confirmRestart)}`))) return;
    const key = hostServiceKey(host.id, item);
    setBusy(key);
    setError(null);
    try {
      await api.myHostServiceAction(host.id, item.kind, item.name, action);
      await onChanged();
    } catch (caught) {
      setError(t(apiMessage(caught).key));
    } finally {
      setBusy(null);
    }
  };

  return (
    <section aria-labelledby={headingId} className="rounded-2xl border border-panel-border bg-panel-card/35 p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-panel-muted">{pick(copy.section)}</p>
          <h2 id={headingId} className="mt-1 flex items-center gap-2 truncate text-lg font-semibold tracking-[-0.02em] text-fg">
            <span aria-hidden="true" className={`inline-block h-2 w-2 shrink-0 rounded-full ${host.reachable ? "bg-emerald-500" : "bg-red-500"}`} />
            {host.name}
          </h2>
          <p className="mt-1 text-sm text-panel-muted">{host.reachable ? `${groups.length} ${pick(copy.count)}` : pick(copy.hostDown)}</p>
        </div>
        <Link to={HOST_SERVICES_PATH} className="inline-flex items-center gap-1.5 rounded-full border border-panel-border px-4 py-2 text-sm font-medium text-fg hover:bg-panel-hover">
          {pick(copy.manage)} <ArrowRight size={14} />
        </Link>
      </div>
      {error && <p role="alert" className="mb-3 text-sm text-danger">{error}</p>}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {groups.map((group) => <ServiceCard key={group.key} host={host} group={group} busy={busy} onAct={(item, action) => void act(item, action)} />)}
      </div>
    </section>
  );
}

/** Dağıtım sayfasındaki sunucu servisi kartları. Hiç atanmış öğe yoksa veya istek başarısızsa hiçbir şey göstermez. */
export function HostServiceCards({ query = "" }: { query?: string }) {
  const state = useApi(async () => (await api.myHostServices()).hosts, []);
  usePolling(() => void state.refresh(), 15_000, true);
  const needle = query.trim().toLocaleLowerCase();
  const hosts = (state.data ?? [])
    .map((host) => ({
      ...host,
      items: needle ? host.items.filter((item) => [item.name, item.displayName, host.name].some((value) => String(value ?? "").toLocaleLowerCase().includes(needle))) : host.items,
    }))
    .filter((host) => host.items.length > 0);
  if (!hosts.length) return null;
  return (
    <div className="space-y-6" data-testid="host-service-cards">
      {hosts.map((host) => <HostSection key={host.id} host={host} onChanged={state.reload} />)}
    </div>
  );
}

