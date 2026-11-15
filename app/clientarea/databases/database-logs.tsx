import { useCallback, useEffect, useState } from "react";
import { RefreshCw, Terminal, X } from "lucide-react";
import { api, databaseReauthIntent } from "../../api/client";
import { useApi } from "../../api/use-api";
import { usePreferences } from "../../i18n/context";
import { LogOutput } from "../deployments/log-output";
import { DatabaseReauthDialog } from "./database-reauth";

export const databaseLogCopy = {
  title: { tr: "Veritabanı logları", en: "Database logs", de: "Datenbankprotokolle", fr: "Journaux de la base", zh: "数据库日志" },
  note: { tr: "Son çalışma ve hata kayıtları. Sorgu içerikleri ve hassas ayrıntılar gizlenir.", en: "Recent operational and error records. Query contents and sensitive details are hidden.", de: "Aktuelle Betriebs- und Fehlermeldungen. Abfragen und vertrauliche Details werden ausgeblendet.", fr: "Derniers événements et erreurs. Les requêtes et les détails sensibles sont masqués.", zh: "近期运行和错误记录。查询内容及敏感信息已隐藏。" },
  empty: { tr: "Görüntülenebilir çalışma kaydı yok.", en: "No operational records to display.", de: "Keine Betriebsprotokolle vorhanden.", fr: "Aucun événement à afficher.", zh: "暂无可显示的运行记录。" },
  refresh: { tr: "Logları yenile", en: "Refresh logs", de: "Protokolle aktualisieren", fr: "Actualiser les journaux", zh: "刷新日志" },
};

type LogResult = { logs: string; fetchedAt: string; lines: number };
export function DatabaseLogPanel({ load, onClose }: { load: () => Promise<LogResult>; onClose: () => void }) {
  const { t, pick, lang } = usePreferences();
  const state = useApi(load, [load], { showUnauthorizedError: true });
  // Clear sensitive output after five minutes; no background polling or stored token.
  useEffect(() => { const timer = window.setTimeout(onClose, 5 * 60_000); return () => window.clearTimeout(timer); }, [onClose]);
  return <section className="mt-3 overflow-hidden rounded-xl border border-panel-border bg-panel-bg" aria-label={pick(databaseLogCopy.title)}>
    <div className="flex items-start justify-between gap-3 border-b border-panel-border p-3">
      <div><h3 className="text-xs font-semibold text-fg">{pick(databaseLogCopy.title)}</h3><p className="mt-1 text-xs text-panel-muted">{pick(databaseLogCopy.note)}</p>{state.data && <time className="mt-1 block text-xs text-panel-muted" dateTime={state.data.fetchedAt}>{new Date(state.data.fetchedAt).toLocaleTimeString(lang)}</time>}</div>
      <div className="flex gap-1"><button type="button" disabled={state.loading} onClick={() => void state.reload()} aria-label={pick(databaseLogCopy.refresh)} className="rounded-lg p-2 text-panel-muted hover:text-accent disabled:opacity-50"><RefreshCw size={15} /></button><button type="button" onClick={onClose} aria-label={t("common.cancel")} className="rounded-lg p-2 text-panel-muted hover:text-fg"><X size={15} /></button></div>
    </div>
    {state.error ? <p role="alert" className="p-4 text-xs text-danger">{t(state.error.key, state.error.vars)}</p> : <LogOutput className="max-h-80 min-h-24 overflow-auto whitespace-pre-wrap break-words p-4 font-mono text-xs leading-relaxed text-fg">{state.loading && !state.data ? t("common.loading") : state.data?.logs || pick(databaseLogCopy.empty)}</LogOutput>}
  </section>;
}

export function ManagedDatabaseLogs({ id }: { id: string }) {
  const { pick } = usePreferences();
  const [verify, setVerify] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const close = useCallback(() => setToken(null), []);
  const load = useCallback(() => api.managedDatabaseLogs(id, token!), [id, token]);
  return <div className="mt-3">
    {!token && <button type="button" onClick={() => setVerify(true)} className="inline-flex items-center gap-1.5 rounded-full border border-panel-border px-3.5 py-2 text-xs text-fg"><Terminal size={13} />{pick(databaseLogCopy.title)}</button>}
    {token && <DatabaseLogPanel load={load} onClose={close} />}
    {verify && <DatabaseReauthDialog intent={databaseReauthIntent.managedLogs(id)} purpose="logs" onAuthorized={async (grant) => { setToken(grant); }} onClose={() => setVerify(false)} />}
  </div>;
}
