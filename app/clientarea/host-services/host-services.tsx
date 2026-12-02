import { Cpu, RefreshCw, X } from "lucide-react";
import { api, type HostServiceHost, type HostServiceItem, type Pm2Action } from "../../api/client";
import { useApi, usePolling } from "../../api/use-api";
import { apiMessage } from "../../api/errors";
import { confirmAction } from "../../components/confirmation-dialog";
import { usePreferences } from "../../i18n/context";
import { brandName } from "../../lib/brand";
import { AsyncSection, Card, EmptyState, PageHeader, RefreshButton } from "../ui";
import {
  HOST_SERVICES_TITLE, KIND_LABELS, STATUS_UNKNOWN_LABEL, availableActions, hasNoItems, hostServiceKey, logsLabel, needsConfirm, statusTone,
} from "./host-services";

export function meta() {
  return [{ title: `${HOST_SERVICES_TITLE.tr} — ${brandName()}` }, { name: "robots", content: "noindex, nofollow" }];
}

const copy = {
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
        </div>
      </div>
      {item.kind === "pm2" && (
        <div className="flex gap-2 border-b border-panel-border px-5 py-3" role="tablist">
          {(["out", "err"] as const).map((key) => (
          ))}
        </div>
      )}
      <div className="min-h-0 flex-1 overflow-auto p-4">
        {state.error ? <p className="text-sm text-danger">{t(state.error.key)}</p>
          : state.loading && !state.data ? <p className="text-sm text-panel-muted">…</p>
      </div>
    </aside>
  );
}

  const { pick, t } = usePreferences();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [logsFor, setLogsFor] = useState<HostServiceItem | null>(null);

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
    <section aria-label={host.name} className="space-y-3">
      <h2 className="flex items-center gap-2 text-base font-semibold text-fg">
        <span aria-hidden="true" className={`inline-block h-2 w-2 rounded-full ${host.reachable ? "bg-emerald-500" : "bg-red-500"}`} />
        {host.name}
      </h2>
      {!host.reachable && <p role="status" className="text-sm text-panel-muted">{pick(copy.hostDown)}</p>}
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      <Card className="overflow-x-auto">
          <caption className="sr-only">{pick(HOST_SERVICES_TITLE)}: {host.name}</caption>
          </thead>
              return (
              );
            })}
          </tbody>
        </table>
      </Card>
      {logsFor && <LogDrawer host={host.id} item={logsFor} onClose={() => setLogsFor(null)} />}
    </section>
  );
}

export default function HostServices() {
  const { pick } = usePreferences();
  const state = useApi(async () => (await api.myHostServices()).hosts, []);

  return (
    <div className="space-y-6">
      <PageHeader title={pick(HOST_SERVICES_TITLE)} description={pick(copy.lead)} action={<RefreshButton onRefresh={state.reload} lastLoadedAt={state.lastLoadedAt} />} />
      <AsyncSection
        state={state}
      >
          <div className="space-y-8">
          </div>
        )}
      </AsyncSection>
    </div>
  );
}
