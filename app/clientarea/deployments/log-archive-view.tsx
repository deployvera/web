import { useCallback, useEffect, useRef, useState } from "react";
import { api, HostingApiError } from "../../api/client";
import { apiMessage } from "../../api/errors";
import { ApiErrorText } from "../../api/error-text";
import { usePreferences } from "../../i18n/context";
import { LogOutput } from "./log-output";
import { archiveText, isRemoteDay, utcClock, versionName, type ArchiveDay, type ArchiveLine } from "./log-archive";

const copy = {
  day: { tr: "Gün", en: "Day", de: "Tag", fr: "Jour", zh: "日期" },
  version: { tr: "Sürüm", en: "Version", de: "Version", fr: "Version", zh: "版本" },
  allVersions: { tr: "Tüm sürümler", en: "All versions", de: "Alle Versionen", fr: "Toutes les versions", zh: "所有版本" },
  note: {
    tr: "Saatler UTC. Bugünün logu birkaç saniye geriden gelir.",
    en: "Times are UTC. Today’s log is a few seconds behind.",
    de: "Zeiten in UTC. Das heutige Log kommt ein paar Sekunden verzögert an.",
    fr: "Heures en UTC. Le journal du jour a quelques secondes de retard.",
    zh: "时间为 UTC。当天的日志会延迟几秒。",
  },
  empty: {
    tr: "Henüz arşivlenmiş log yok. Arşivleme 22 Aralık 2026’da başladı. Daha eski bazı günler, yalnız o sırada sunucuda duruyorsa görünür.",
    en: "No archived logs yet. Archiving started on 22 December 2026. Some older days are here only if the server still had them then.",
    de: "Noch keine archivierten Logs. Die Archivierung begann am 22. Dezember 2026. Manche ältere Tage sind nur da, wenn der Server sie damals noch hatte.",
    fr: "Aucun journal archivé pour l’instant. L’archivage a commencé le 22 décembre 2026. Certains jours plus anciens ne sont là que si le serveur les avait encore.",
    zh: "还没有归档日志。归档从 2026 年 12 月 22 日开始。更早的日期只有当时服务器上还保留着才会出现。",
  },
  emptyDay: { tr: "Bu gün için satır yok.", en: "No lines for this day.", de: "Keine Zeilen für diesen Tag.", fr: "Aucune ligne pour ce jour.", zh: "这一天没有日志行。" },
  notLoaded: {
    tr: "Yüklenen kısımda bu sürümün satırı yok. Devamını yükleyin.",
    en: "The loaded part has no lines from this version. Load more.",
    de: "Im geladenen Teil gibt es keine Zeilen dieser Version. Laden Sie mehr.",
    fr: "La partie chargée ne contient aucune ligne de cette version. Chargez la suite.",
    zh: "已加载的部分没有这个版本的日志。请加载更多。",
  },
  loading: { tr: "Yükleniyor…", en: "Loading…", de: "Wird geladen…", fr: "Chargement…", zh: "正在加载…" },
  loadingRemote: {
    tr: "Bu gün yedekten getiriliyor. Biraz sürebilir.",
    en: "Fetching this day from backup. It can take a while.",
    de: "Dieser Tag wird aus der Sicherung geholt. Das kann etwas dauern.",
    fr: "Ce jour est récupéré depuis la sauvegarde. Cela peut prendre un moment.",
    zh: "正在从备份读取这一天的日志，可能需要一些时间。",
  },
  more: { tr: "Devamını yükle", en: "Load more", de: "Mehr laden", fr: "Charger la suite", zh: "加载更多" },
  olderDays: { tr: "Daha eski günleri göster", en: "Show older days", de: "Ältere Tage anzeigen", fr: "Afficher les jours plus anciens", zh: "显示更早的日期" },
  retry: { tr: "Yeniden dene", en: "Try again", de: "Erneut versuchen", fr: "Réessayer", zh: "重试" },
  unlock: { tr: "Yeniden doğrula", en: "Verify again", de: "Erneut bestätigen", fr: "Vérifier à nouveau", zh: "重新验证" },
  notFound: { tr: "Bu loglar bulunamadı.", en: "These logs were not found.", de: "Diese Logs wurden nicht gefunden.", fr: "Ces journaux sont introuvables.", zh: "找不到这些日志。" },
  busy: {
    tr: "Sunucu şu an meşgul. Birkaç saniye sonra yeniden deneyin.",
    en: "The server is busy. Try again in a few seconds.",
    de: "Der Server ist gerade ausgelastet. Versuchen Sie es in ein paar Sekunden erneut.",
    fr: "Le serveur est occupé. Réessayez dans quelques secondes.",
    zh: "服务器正忙，请几秒后重试。",
  },
  unavailable: {
    tr: "Log arşivine şu an ulaşılamıyor. Biraz sonra yeniden deneyin.",
    en: "The log archive can’t be reached right now. Try again shortly.",
    de: "Das Log-Archiv ist gerade nicht erreichbar. Versuchen Sie es gleich noch einmal.",
    fr: "L’archive des journaux est injoignable pour le moment. Réessayez bientôt.",
    zh: "暂时无法访问日志归档，请稍后重试。",
  },
};

const buttonClass = "rounded-full border border-panel-border px-4 py-2 text-xs text-fg transition-colors hover:bg-panel-hover disabled:opacity-50";
const selectClass = "mt-1 block min-h-11 w-full min-w-0 rounded-lg border border-panel-border bg-panel-bg px-3 text-xs text-fg";

type DayList = { days: ArchiveDay[]; before: string | null; loading: boolean; error: unknown };
type DayLog = { day: string; lines: ArchiveLine[]; cursor: string | null; loading: boolean; error: unknown };

export function LogArchiveView({ deploymentId, token, onRequestAccess }: { deploymentId: string; token: string; onRequestAccess: () => void }) {
  const { lang, pick } = usePreferences();
  const [list, setList] = useState<DayList>({ days: [], before: null, loading: true, error: null });
  const [log, setLog] = useState<DayLog>({ day: "", lines: [], cursor: null, loading: false, error: null });
  const [version, setVersion] = useState("");
  // Her okumanın sıra numarası: gün değiştiyse geç gelen yanıt atılır.
  const readSeq = useRef(0);

  const readDay = useCallback(async (day: string, cursor?: string) => {
    const seq = ++readSeq.current;
    setLog((current) => ({ day, lines: cursor ? current.lines : [], cursor: cursor ?? null, loading: true, error: null }));
    try {
      const page = await api.deploymentLogArchiveDay(deploymentId, day, token, cursor);
      if (seq !== readSeq.current) return;
      setLog((current) => ({ day, lines: [...current.lines, ...page.lines], cursor: page.cursor, loading: false, error: null }));
    } catch (error) {
      if (seq === readSeq.current) setLog((current) => ({ ...current, loading: false, error }));
    }
  }, [deploymentId, token]);

  async function readList(before?: string) {
    setList((current) => ({ ...current, loading: true, error: null }));
    try {
      const page = await api.deploymentLogArchive(deploymentId, token, before);
      setList((current) => ({ days: before ? [...current.days, ...page.days] : page.days, before: page.before, loading: false, error: null }));
      if (!before && page.days[0]) void readDay(page.days[0].day);
    } catch (error) {
      setList((current) => ({ ...current, loading: false, error }));
    }
  }

  const retryList = () => void readList(list.days.length ? list.before ?? undefined : undefined);
  // Hatalı bir sayfa yinelenince aynı imleçten devam eder.
  const retryDay = () => void readDay(log.day, log.cursor ?? undefined);

  // İlk açılış; yeniden doğrulamadan sonra gelen yeni jetonla yarım kalan okuma sürer.
  useEffect(() => {
    if (!list.days.length) void readList();
    else if (list.error) retryList();
    else if (log.error) retryDay();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);
  useEffect(() => () => { readSeq.current += 1; }, []);

  const containers = list.days.find((entry) => entry.day === log.day)?.containers ?? [];
  const text = archiveText(log.lines, containers, version);
  const dayLabel = (day: string) => new Date(`${day}T00:00:00Z`).toLocaleDateString(lang, { timeZone: "UTC", day: "numeric", month: "long", year: "numeric" });

  function errorBox(error: unknown, retry: () => void) {
    const status = error instanceof HostingApiError ? error.httpStatus : 0;
    const reauth = error instanceof HostingApiError && error.code === "ACCOUNT_REAUTH_REQUIRED";
    const known = status === 404 ? copy.notFound : status === 429 ? copy.busy : status === 503 || status === 504 ? copy.unavailable : null;
    return (
      <div role="alert" className="mt-3 rounded-xl border border-panel-border bg-panel-bg p-4">
        <p className="text-xs leading-relaxed text-danger">{known ? pick(known) : <ApiErrorText error={apiMessage(error)} />}</p>
        <button type="button" onClick={reauth ? onRequestAccess : retry} className={`mt-3 ${buttonClass}`}>{pick(reauth ? copy.unlock : copy.retry)}</button>
      </div>
    );
  }

  const boxClass = "mt-3 rounded-xl border border-panel-border bg-panel-bg p-4 text-xs leading-relaxed text-panel-muted";

  return (
    <div className="mt-4 min-w-0" data-testid="log-archive">
      {list.days.length > 0 && (
        <>
          <div className="grid min-w-0 gap-3 sm:grid-cols-2">
            <label className="min-w-0 text-xs text-panel-muted">
              {pick(copy.day)}
              <select value={log.day} onChange={(event) => { setVersion(""); void readDay(event.target.value); }} className={selectClass}>
                {list.days.map(({ day }) => <option key={day} value={day}>{dayLabel(day)}</option>)}
              </select>
            </label>
            {containers.length > 1 && (
              <label className="min-w-0 text-xs text-panel-muted">
                {pick(copy.version)}
                <select value={version} onChange={(event) => setVersion(event.target.value)} className={selectClass}>
                  <option value="">{pick(copy.allVersions)}</option>
                  {containers.map((c) => (
                    <option key={c.name} value={c.name}>{versionName(c.name, containers)} · {utcClock(c.first).slice(0, 5)}–{utcClock(c.last).slice(0, 5)}</option>
                  ))}
                </select>
              </label>
            )}
          </div>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-panel-muted">{pick(copy.note)}</p>
            {list.before && !list.error && <button type="button" disabled={list.loading} onClick={() => void readList(list.before!)} className={buttonClass}>{pick(copy.olderDays)}</button>}
          </div>
        </>
      )}
      {list.error ? errorBox(list.error, retryList) : null}
      {!list.loading && !list.error && !list.days.length && <p className={boxClass}>{pick(copy.empty)}</p>}

      {text && (
        <LogOutput
          key={`${log.day}:${version}`}
          follow={false}
          downloadName={`deployvera-log-${log.day}.log`}
          className="mt-3 max-h-96 overflow-auto rounded-xl bg-panel-bg p-4 font-mono text-[11px] leading-relaxed text-panel-muted"
        >
          {text}
        </LogOutput>
      )}
      {!text && log.day && !log.loading && !log.error && <p className={boxClass}>{pick(version && log.cursor ? copy.notLoaded : copy.emptyDay)}</p>}
      <p role="status" className={log.loading || list.loading ? boxClass : "sr-only"}>
        {log.loading ? pick(isRemoteDay(log.day) ? copy.loadingRemote : copy.loading) : list.loading ? pick(copy.loading) : ""}
      </p>
      {log.error ? errorBox(log.error, retryDay) : null}
      {log.cursor && !log.loading && !log.error && <button type="button" onClick={() => void readDay(log.day, log.cursor!)} className={`mt-3 ${buttonClass}`}>{pick(copy.more)}</button>}
    </div>
  );
}
