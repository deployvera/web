import { Fragment, useEffect, useMemo, useState } from "react";
import { Cpu, RefreshCw, X } from "lucide-react";
import { api, type HostServiceHost, type HostServiceItem, type Pm2Action } from "../../api/client";
import { useApi, usePolling } from "../../api/use-api";
import { apiMessage } from "../../api/errors";
import { confirmAction } from "../../components/confirmation-dialog";
import { usePreferences } from "../../i18n/context";
import { brandName } from "../../lib/brand";
import { useAdminUnlock, useOnAdminUnlocked } from "../admin-unlock-context";
import { groupBlueGreen, type ColorGroup } from "../../shared/pm2-groups";
import { parseAccessRange, type AccessRange } from "../../shared/access-map";
import { accessKey, indexConnections, mergeAccess, serviceFlows, type ServiceAccess } from "./service-access";
import { AccessCell, AccessIpList, ServiceAccessMap, accessCopy } from "./service-access-panel";
import { AsyncSection, Card, EmptyState, PageHeader, RefreshButton } from "../ui";
import {
  HOST_SERVICES_TITLE, KIND_LABELS, STATUS_UNKNOWN_LABEL, availableActions, hasNoItems, hostServiceKey, logsLabel, needsConfirm, statusTone,
} from "./host-services";
import { LogOutput } from "../deployments/log-output";

export function meta() {
  return [{ title: `${HOST_SERVICES_TITLE.tr} — ${brandName()}` }, { name: "robots", content: "noindex, nofollow" }];
}

const copy = {
  lead: { tr: "Size atanmış PM2 süreçleri ve Windows servisleri. Başlatabilir, durdurabilir, yeniden başlatabilir ve kayıtlarına bakabilirsiniz. Liste kendiliğinden yenilenir.", en: "The PM2 processes and Windows services assigned to you. You can start, stop, restart them and read their logs. The list refreshes automatically.", de: "Die Ihnen zugewiesenen PM2-Prozesse und Windows-Dienste. Sie können sie starten, stoppen, neu starten und ihre Logs lesen. Die Liste aktualisiert sich automatisch.", fr: "Les processus PM2 et services Windows qui vous sont attribués. Vous pouvez les démarrer, les arrêter, les redémarrer et lire leurs journaux. La liste se rafraîchit automatiquement.", zh: "分配给您的 PM2 进程和 Windows 服务。您可以启动、停止、重启它们并查看日志。列表会自动刷新。" },
  emptyTitle: { tr: "Size atanmış sunucu servisi yok.", en: "No server services are assigned to you.", de: "Ihnen sind keine Server-Dienste zugewiesen.", fr: "Aucun service serveur ne vous est attribué.", zh: "没有分配给您的服务器服务。" },
  emptyHint: { tr: "Bir servis size atandığında burada görünür.", en: "A service appears here once it is assigned to you.", de: "Ein Dienst erscheint hier, sobald er Ihnen zugewiesen wird.", fr: "Un service apparaît ici dès qu’il vous est attribué.", zh: "服务分配给您后会显示在这里。" },
  name: { tr: "Ad", en: "Name", de: "Name", fr: "Nom", zh: "名称" },
  type: { tr: "Tür", en: "Type", de: "Typ", fr: "Type", zh: "类型" },
  status: { tr: "Durum", en: "Status", de: "Status", fr: "État", zh: "状态" },
  actions: { tr: "İşlemler", en: "Actions", de: "Aktionen", fr: "Actions", zh: "操作" },
  restart: { tr: "Yeniden başlat", en: "Restart", de: "Neu starten", fr: "Redémarrer", zh: "重启" },
  reload: { tr: "Yeniden yükle", en: "Reload", de: "Neu laden", fr: "Recharger", zh: "重新加载" },
  stop: { tr: "Durdur", en: "Stop", de: "Stoppen", fr: "Arrêter", zh: "停止" },
  start: { tr: "Başlat", en: "Start", de: "Starten", fr: "Démarrer", zh: "启动" },
  logs: { tr: "Loglar", en: "Logs", de: "Logs", fr: "Journaux", zh: "日志" },
  events: { tr: "Olay günlüğü", en: "Event log", de: "Ereignisprotokoll", fr: "Journal d’événements", zh: "事件日志" },
  confirmStop: { tr: "Durdurulsun mu? Çalışan kullanıcılar etkilenebilir.", en: "Stop it? Running users may be affected.", de: "Stoppen? Aktive Nutzer können betroffen sein.", fr: "L’arrêter ? Les utilisateurs actifs peuvent être affectés.", zh: "停止？正在使用的用户可能受影响。" },
  confirmRestart: { tr: "Yeniden başlatılsın mı? Kısa bir kesinti olabilir.", en: "Restart it? There may be a short interruption.", de: "Neu starten? Es kann kurz zu einer Unterbrechung kommen.", fr: "Le redémarrer ? Une brève interruption est possible.", zh: "重启？可能出现短暂中断。" },
  hostDown: { tr: "Bu makineye ulaşılamıyor; durumlar bilinmiyor.", en: "This host cannot be reached; statuses are unknown.", de: "Dieser Rechner ist nicht erreichbar; Status unbekannt.", fr: "Cette machine est injoignable ; les états sont inconnus.", zh: "无法连接到此主机，状态未知。" },
  refresh: { tr: "Yenile", en: "Refresh", de: "Aktualisieren", fr: "Actualiser", zh: "刷新" },
  close: { tr: "Kapat", en: "Close", de: "Schließen", fr: "Fermer", zh: "关闭" },
  noLines: { tr: "(boş)", en: "(empty)", de: "(leer)", fr: "(vide)", zh: "（空）" },
};

function LogDrawer({ host, item, onClose }: { host: string; item: HostServiceItem; onClose: () => void }) {
  const { pick, t } = usePreferences();
  const [tab, setTab] = useState<"out" | "err">("out");
  const state = useApi(() => api.myHostServiceLogs(host, item.kind, item.name, 200), [host, item.kind, item.name]);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);
  const lines = state.data ? state.data[tab] : [];
  const title = pick(logsLabel(item.kind, copy));
  return (
    <aside role="dialog" aria-label={`${title}: ${item.name}`} className="fixed inset-y-0 right-0 z-50 flex w-[min(640px,100vw)] flex-col border-l border-panel-border bg-panel-card shadow-2xl">
      <div className="flex items-center justify-between gap-3 border-b border-panel-border px-5 py-4">
        <h2 className="min-w-0 truncate text-base font-semibold text-fg">{title} — <span className="font-mono">{item.name}</span></h2>
        <div className="flex items-center gap-2">
          <button type="button" className="nv-btn nv-btn-ghost panel-btn-sm" onClick={() => void state.reload()}><RefreshCw size={13} aria-hidden="true" />{pick(copy.refresh)}</button>
          <button type="button" className="nv-btn nv-btn-ghost panel-btn-sm" onClick={onClose} aria-label={pick(copy.close)}><X size={16} aria-hidden="true" /></button>
        </div>
      </div>
      {item.kind === "pm2" && (
        <div className="flex gap-2 border-b border-panel-border px-5 py-3" role="tablist">
          {(["out", "err"] as const).map((key) => (
            <button key={key} type="button" role="tab" aria-selected={tab === key} className={`nv-btn panel-btn-sm ${tab === key ? "nv-btn-primary" : "nv-btn-ghost"}`} onClick={() => setTab(key)}>{key}</button>
          ))}
        </div>
      )}
      <div className="min-h-0 flex-1 overflow-auto p-4">
        {state.error ? <p className="text-sm text-danger">{t(state.error.key)}</p>
          : state.loading && !state.data ? <p className="text-sm text-panel-muted">…</p>
          : <LogOutput className="whitespace-pre-wrap break-words p-3 font-mono text-xs leading-relaxed text-fg">{lines.length ? lines.join("\n") : pick(copy.noLines)}</LogOutput>}
      </div>
    </aside>
  );
}

const COLOR_BADGE: Record<"blue" | "green", string> = {
  blue: "border-sky-500/40 bg-sky-500/10 text-sky-500",
  green: "border-emerald-500/40 bg-emerald-500/10 text-emerald-500",
};

const DOT: Record<string, string> = { ok: "bg-emerald-500", bad: "bg-red-500", idle: "bg-zinc-500" };

type AccessIndex = Map<string, ServiceAccess> | null;

function HostTable({ host, onChanged, access }: { host: HostServiceHost; onChanged: () => Promise<void>; access: AccessIndex }) {
  const { pick, t } = usePreferences();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [logsFor, setLogsFor] = useState<HostServiceItem | null>(null);
  const [openIps, setOpenIps] = useState<string | null>(null);
  const groups = useMemo(() => groupBlueGreen(host.items), [host.items]);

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

  const groupAccess = (group: ColorGroup<HostServiceItem>) =>
    access ? mergeAccess(group.members.map(({ item }) => access.get(accessKey(host.id, item.kind, item.name)))) : null;
  const columns = [copy.name, copy.type, copy.status, copy.actions, ...(access ? [accessCopy.access] : [])];

  return (
    <section aria-label={host.name} className="space-y-3">
      <h2 className="flex items-center gap-2 text-base font-semibold text-fg">
        <span aria-hidden="true" className={`inline-block h-2 w-2 rounded-full ${host.reachable ? "bg-emerald-500" : "bg-red-500"}`} />
        {host.name}
        <span className="text-xs font-normal text-panel-muted">· {groups.length}</span>
      </h2>
      {!host.reachable && <p role="status" className="text-sm text-panel-muted">{pick(copy.hostDown)}</p>}
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      <Card className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <caption className="sr-only">{pick(HOST_SERVICES_TITLE)}: {host.name}</caption>
          <thead className="border-b border-panel-border text-xs text-panel-muted">
            <tr>{columns.map((label) => <th key={label.en} scope="col" className="px-4 py-3 font-medium">{pick(label)}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-panel-border">
            {groups.map((group) => {
              const merged = groupAccess(group);
              const first = group.members[0].item;
              return (
                <Fragment key={group.key}>
                  <tr className="align-top">
                    <td className="px-4 py-3">
                      <div className="font-mono text-fg">{group.baseName}</div>
                      {first.kind === "winsvc" && first.displayName && first.displayName !== first.name && <div className="text-xs text-panel-muted">{first.displayName}</div>}
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex rounded-full border border-panel-border px-2 py-0.5 text-xs text-panel-muted" data-kind={group.kind}>{pick(KIND_LABELS[group.kind])}</span>
                    </td>
                    <td className="px-4 py-3">
                      <ul className="space-y-2">
                        {group.members.map(({ item, color }) => {
                          const statusText = item.status === "unknown" ? pick(STATUS_UNKNOWN_LABEL) : item.status;
                          return (
                            <li key={item.name} className="flex min-h-8 items-center gap-2">
                              <span role="img" aria-label={statusText} title={statusText} data-status={item.status} className={`inline-block h-2.5 w-2.5 shrink-0 rounded-full ${DOT[statusTone(item.status)] ?? DOT.idle}`} />
                              {color && <span className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${COLOR_BADGE[color]}`} title={item.name}>{color}</span>}
                              <span className="text-fg">{statusText}</span>
                            </li>
                          );
                        })}
                      </ul>
                    </td>
                    <td className="px-4 py-3">
                      <ul className="space-y-2">
                        {group.members.map(({ item }) => {
                          const key = hostServiceKey(host.id, item);
                          return (
                            <li key={item.name} className="flex min-h-8 flex-wrap items-center gap-1.5">
                              {availableActions(item).map((action) => (
                                <button key={action} type="button" className={`nv-btn nv-btn-ghost panel-btn-sm ${action === "stop" ? "hover:text-danger" : ""}`} disabled={busy === key} aria-label={`${pick(copy[action])}: ${item.name}`} onClick={() => void act(item, action)}>{pick(copy[action])}</button>
                              ))}
                              {host.reachable && <button type="button" className="nv-btn nv-btn-ghost panel-btn-sm" aria-label={`${pick(logsLabel(item.kind, copy))}: ${item.name}`} onClick={() => setLogsFor(item)}>{pick(logsLabel(item.kind, copy))}</button>}
                            </li>
                          );
                        })}
                      </ul>
                    </td>
                    {access && (
                      <td className="px-4 py-3">
                        <AccessCell access={merged} open={openIps === group.key} onToggle={() => setOpenIps(openIps === group.key ? null : group.key)} />
                      </td>
                    )}
                  </tr>
                  {access && merged && openIps === group.key && (
                    <tr><td colSpan={columns.length} className="px-4 pb-4"><AccessIpList access={merged} /></td></tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </Card>
      {logsFor && <LogDrawer host={host.id} item={logsFor} onClose={() => setLogsFor(null)} />}
    </section>
  );
}

/** Yalnız yönetici: bağlantı verisi (kilit gerekirse ipucu gösterilir; diğer hatalar sessizce gizlenir). */
function useServiceAccess(enabled: boolean, range: AccessRange) {
  const state = useApi(() => (enabled ? api.adminAccessConnections(range) : Promise.resolve(null)), [enabled, range]);
  useOnAdminUnlocked(() => void state.reload(), enabled);
  return state;
}

export default function HostServices() {
  const { pick } = usePreferences();
  const isAdmin = Boolean(useAdminUnlock()?.canUnlock);
  const [range, setRange] = useState<AccessRange>(() => parseAccessRange(null));
  const state = useApi(async () => (await api.myHostServices()).hosts, []);
  const accessState = useServiceAccess(isAdmin, range);
  // Fast only while a service is starting/stopping; otherwise back off.
  const transitioning = (state.data ?? []).some((host) => host.items.some((item) => /launch|wait|stopping|pending/i.test(item.status)));
  usePolling(() => void state.refresh(), transitioning ? 10_000 : 30_000, true);

  const hosts = state.data ?? [];
  const accessIndex = useMemo(() => (isAdmin && accessState.data ? indexConnections(accessState.data) : null), [isAdmin, accessState.data]);
  const flows = useMemo(() => {
    const visible = new Map<string, string>();
    for (const host of hosts) {
      for (const group of groupBlueGreen(host.items)) {
        for (const { item } of group.members) visible.set(accessKey(host.id, item.kind, item.name), `${group.baseName} · ${host.name}`);
      }
    }
    return serviceFlows(accessState.data, visible);
  }, [hosts, accessState.data]);
  const showMap = isAdmin && (accessState.data || accessState.error?.key === "err.adminUnlockRequired" || accessState.loading);

  return (
    <div className="space-y-6">
      <PageHeader title={pick(HOST_SERVICES_TITLE)} description={pick(copy.lead)} action={<RefreshButton onRefresh={state.reload} lastLoadedAt={state.lastLoadedAt} />} />
      {showMap && <ServiceAccessMap state={accessState} flows={flows} range={range} onRange={setRange} />}
      <AsyncSection
        state={state}
        empty={{ when: (list: HostServiceHost[]) => hasNoItems(list), render: <EmptyState icon={<Cpu size={26} />} title={pick(copy.emptyTitle)} description={pick(copy.emptyHint)} /> }}
      >
        {(list: HostServiceHost[]) => (
          <div className="space-y-8">
            {list.map((host) => <HostTable key={host.id} host={host} onChanged={state.reload} access={accessIndex} />)}
          </div>
        )}
      </AsyncSection>
    </div>
  );
}
