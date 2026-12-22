import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { Link } from "react-router";
import { Bug, Check, ChevronDown, ChevronRight, Copy, Eye, EyeOff, RefreshCw } from "lucide-react";
import { api, HostingApiError } from "../../api/client";
import { confirmAction } from "../../components/confirmation-dialog";
import { TimeAgo } from "../../components/datetime";
import { usePreferences } from "../../i18n/context";
import { Card } from "../ui";
import { UpgradeLink } from "../upgrade-link";
import {
  ISSUE_TABS, SETUP_PLATFORMS, cardView, frameLocation, installCommand, isIssueStatus, levelTone, maskDsn, nextStatuses,
  normalizeLevel, orderFrames, setupSnippet, stateFromIneligible, trackingCopy, windowLabel,
  type ErrorTrackingState, type IssueStatus, type Lang, type SetupPlatform, type TrackingCopy, type TrackingEvent, type TrackingIssue,
} from "./error-tracking";

const btn = "inline-flex items-center gap-1.5 rounded-full border border-panel-border px-4 py-2 text-xs text-fg transition-colors hover:bg-panel-hover disabled:opacity-50";

/** Sunucu 503 + ERROR_TRACKING_UNAVAILABLE ya da ağ geçidi 503'ü: özellik bu ortamda yok. */
const unavailable = (error: unknown) =>
  error instanceof HostingApiError && (error.code === "ERROR_TRACKING_UNAVAILABLE" || (error.httpStatus === 503 && !error.code));

type Tab<T extends string> = { id: T; label: string };

/** Klavyeyle gezilebilir sekme çubuğu (oklar, Home, End). */
function TabBar<T extends string>({ tabs, value, onChange, label, idPrefix }: { tabs: Tab<T>[]; value: T; onChange: (id: T) => void; label: string; idPrefix: string }) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const move = (event: KeyboardEvent, index: number) => {
    let next = index;
    if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
    else if (event.key === "ArrowLeft") next = (index - 1 + tabs.length) % tabs.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = tabs.length - 1;
    else return;
    event.preventDefault();
    onChange(tabs[next].id);
    refs.current[next]?.focus();
  };
  return (
    <div role="tablist" aria-label={label} className="flex flex-wrap gap-1.5">
      {tabs.map((tab, index) => (
        <button
          key={tab.id}
          ref={(node) => { refs.current[index] = node; }}
          id={`${idPrefix}-tab-${tab.id}`}
          type="button"
          role="tab"
          aria-selected={value === tab.id}
          aria-controls={`${idPrefix}-panel`}
          tabIndex={value === tab.id ? 0 : -1}
          onClick={() => onChange(tab.id)}
          onKeyDown={(event) => move(event, index)}
          className={`rounded-full border px-3.5 py-1.5 text-xs transition-colors ${value === tab.id ? "border-accent/60 bg-accent/10 text-fg" : "border-panel-border text-panel-muted hover:bg-panel-hover hover:text-fg"}`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

function CopyText({ value, label, doneLabel, className }: { value: string; label: string; doneLabel: string; className?: string }) {
  const [done, setDone] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const run = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setDone(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setDone(false), 2000);
    } catch { /* pano erişimi yok: metin seçilebilir kalır */ }
  };
  return (
    <>
      <button type="button" onClick={() => void run()} className={className ?? btn}>
        {done ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}{done ? doneLabel : label}
      </button>
      <span role="status" className="sr-only">{done ? doneLabel : ""}</span>
    </>
  );
}

function DsnBox({ dsn, copy }: { dsn: string | null; copy: TrackingCopy }) {
  const [shown, setShown] = useState(false);
  if (!dsn) return null;
  return (
    <div>
      <p className="text-xs font-medium text-panel-muted">{copy.dsn}</p>
      <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center">
        <code data-testid="et-dsn" className="min-w-0 flex-1 break-all rounded-xl border border-panel-border bg-panel-bg px-3.5 py-2.5 font-mono text-xs text-fg">
          {shown ? dsn : maskDsn(dsn)}
        </code>
        <div className="flex shrink-0 gap-2">
          <button type="button" aria-pressed={shown} onClick={() => setShown((value) => !value)} className={btn}>
            {shown ? <EyeOff size={13} aria-hidden="true" /> : <Eye size={13} aria-hidden="true" />}{shown ? copy.hide : copy.show}
          </button>
          <CopyText value={dsn} label={copy.copy} doneLabel={copy.copied} />
        </div>
      </div>
      <p className="mt-2 text-xs leading-relaxed text-panel-muted">{copy.dsnNote}</p>
    </div>
  );
}

function SetupGuide({ copy }: { copy: TrackingCopy }) {
  const [platform, setPlatform] = useState<SetupPlatform>("node");
  const id = useId();
  const snippet = setupSnippet(platform);
  return (
    <div>
      <h3 className="text-xs font-medium text-panel-muted">{copy.setup}</h3>
      <div className="mt-2">
        <TabBar tabs={SETUP_PLATFORMS} value={platform} onChange={setPlatform} label={copy.setupTabsLabel} idPrefix={`${id}-setup`} />
      </div>
      <div id={`${id}-setup-panel`} role="tabpanel" aria-labelledby={`${id}-setup-tab-${platform}`} className="mt-3 space-y-2">
        <p className="text-xs text-panel-muted">{copy.install}: <code className="font-mono text-fg">{installCommand(platform)}</code></p>
        <div className="relative">
          <pre tabIndex={0} className="overflow-x-auto rounded-xl border border-panel-border bg-panel-bg p-3.5 font-mono text-xs leading-relaxed text-fg"><code>{snippet}</code></pre>
          <div className="mt-2 flex justify-end"><CopyText value={snippet} label={copy.copy} doneLabel={copy.copied} /></div>
        </div>
        <p className="text-xs leading-relaxed text-panel-muted">{platform === "browser" ? copy.dsnNote : copy.envHint}</p>
        <p className="text-xs leading-relaxed text-panel-muted">{copy.compatible}</p>
      </div>
    </div>
  );
}

function LevelBadge({ level, copy }: { level: string; copy: TrackingCopy }) {
  const normalized = normalizeLevel(level);
  return <span className="status-pill" data-tone={levelTone(normalized)} data-level={normalized}>{copy.levels[normalized]}</span>;
}

function Meta({ label, value }: { label: string; value: string | null | undefined }) {
  if (!value) return null;
  return <div className="min-w-0"><dt className="text-[11px] text-panel-muted">{label}</dt><dd className="break-words text-xs text-fg">{value}</dd></div>;
}

function IssueDetail({ issue, event, copy, busy, error, onStatus }: {
  issue: TrackingIssue; event: TrackingEvent | null; copy: TrackingCopy; busy: boolean; error: boolean; onStatus: (status: IssueStatus) => void;
}) {
  const frames = orderFrames(event?.exception?.frames);
  const labels: Record<IssueStatus, string> = { resolved: copy.resolve, ignored: copy.ignore, unresolved: copy.reopen };
  return (
    <div className="space-y-4 border-t border-panel-border bg-panel-bg/40 p-4">
      <div className="flex flex-wrap gap-2">
        {nextStatuses(issue.status).map((status) => (
          <button key={status} type="button" disabled={busy} onClick={() => onStatus(status)} className={btn}>{labels[status]}</button>
        ))}
      </div>
      {error && <p role="alert" className="text-xs text-danger">{copy.saveFailed}</p>}
      {event?.exception && (
        <p className="break-words text-sm text-fg"><span className="font-medium">{event.exception.type}</span>{event.exception.value ? `: ${event.exception.value}` : ""}</p>
      )}
      {!event?.exception && event?.message && <p className="break-words text-sm text-fg">{event.message}</p>}
      <dl className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-4">
        <Meta label={copy.environment} value={event?.environment} />
        <Meta label={copy.release} value={event?.release} />
        <Meta label={copy.platform} value={event?.platform} />
        <Meta label={copy.request} value={event?.request ? [event.request.method, event.request.url].filter(Boolean).join(" ") : null} />
      </dl>
      <div>
        <h4 className="text-xs font-medium text-panel-muted">{copy.stack}</h4>
        {frames.length === 0 ? (
          <p className="mt-2 text-xs text-panel-muted">{copy.noStack}</p>
        ) : (
          <>
            <p className="mt-1 text-[11px] text-panel-muted">{copy.stackNote}</p>
            <div className="mt-2 overflow-x-auto rounded-xl border border-panel-border">
              <table className="w-full min-w-[26rem] text-left text-xs">
                <caption className="sr-only">{copy.stack}</caption>
                <tbody>
                  {frames.map((frame, index) => (
                    <tr key={index} data-in-app={frame.inApp ? "true" : "false"} className={`border-t border-panel-border first:border-t-0 ${frame.inApp ? "bg-accent/10" : "text-panel-muted"}`}>
                      <td className="px-3 py-1.5 font-mono">{frame.function || "?"}</td>
                      <td className="break-all px-3 py-1.5 font-mono">{frameLocation(frame)}</td>
                      <td className="whitespace-nowrap px-3 py-1.5 text-right">{frame.inApp ? <span className="font-medium text-fg">{copy.inApp}</span> : ""}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
      {event && event.tags.length > 0 && (
        <div>
          <h4 className="text-xs font-medium text-panel-muted">{copy.tags}</h4>
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {event.tags.map((tag, index) => (
              <li key={`${tag.key}-${index}`} className="max-w-full break-all rounded-full border border-panel-border px-2.5 py-0.5 text-[11px] text-fg"><span className="text-panel-muted">{tag.key}:</span> {tag.value}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function IssueRow({ serviceId, issue, copy, onChanged }: { serviceId: string; issue: TrackingIssue; copy: TrackingCopy; onChanged: (issue: TrackingIssue) => void }) {
  const [open, setOpen] = useState(false);
  const [detail, setDetail] = useState<{ event: TrackingEvent | null } | "loading" | "error" | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const panelId = useId();

  const loadDetail = useCallback(async () => {
    setDetail("loading");
    try {
      const result = await api.errorTrackingIssue(serviceId, issue.id);
      setDetail({ event: result.latestEvent ?? null });
    } catch { setDetail("error"); }
  }, [serviceId, issue.id]);

  const toggle = () => {
    const next = !open;
    setOpen(next);
    if (next && (detail === null || detail === "error")) void loadDetail();
  };

  const change = async (status: IssueStatus) => {
    setBusy(true); setFailed(false);
    try {
      const result = await api.setErrorTrackingIssueStatus(serviceId, issue.id, status);
      onChanged(result.issue && isIssueStatus(result.issue.status) ? result.issue : { ...issue, status });
    } catch { setFailed(true); setBusy(false); }
  };

  return (
    <li data-testid="et-issue" className="border-t border-panel-border first:border-t-0">
      <button type="button" aria-expanded={open} aria-controls={panelId} aria-label={`${open ? copy.closeDetail : copy.openDetail}: ${issue.title}`} onClick={toggle} className="flex w-full items-start gap-3 px-1 py-3 text-left transition-colors hover:bg-panel-hover">
        {open ? <ChevronDown size={15} className="mt-0.5 shrink-0 text-panel-muted" aria-hidden="true" /> : <ChevronRight size={15} className="mt-0.5 shrink-0 text-panel-muted" aria-hidden="true" />}
        <span className="min-w-0 flex-1">
          <span className="block break-words text-sm font-medium text-fg">{issue.title || copy.noMessage}</span>
          {issue.culprit && <span className="mt-0.5 block break-all font-mono text-[11px] text-panel-muted">{issue.culprit}</span>}
          <span className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] text-panel-muted">
            <LevelBadge level={issue.level} copy={copy} />
            <span>{copy.occurrences(issue.count)}</span>
            {issue.lastSeen && <span>{copy.lastSeen}: <TimeAgo value={issue.lastSeen} /></span>}
          </span>
        </span>
      </button>
      {open && (
        <div id={panelId}>
          {detail === "loading" || detail === null ? (
            <p role="status" className="border-t border-panel-border p-4 text-xs text-panel-muted">{copy.detailLoading}</p>
          ) : detail === "error" ? (
            <div className="border-t border-panel-border p-4"><p role="alert" className="text-xs text-danger">{copy.loadError}</p><button type="button" onClick={() => void loadDetail()} className={`${btn} mt-2`}>{copy.retry}</button></div>
          ) : (
            <IssueDetail issue={issue} event={detail.event} copy={copy} busy={busy} error={failed} onStatus={(status) => void change(status)} />
          )}
        </div>
      )}
    </li>
  );
}

function IssuesPanel({ serviceId, copy }: { serviceId: string; copy: TrackingCopy }) {
  const [tab, setTab] = useState<IssueStatus>("unresolved");
  const [items, setItems] = useState<TrackingIssue[]>([]);
  const [next, setNext] = useState<string | null>(null);
  const [phase, setPhase] = useState<"loading" | "ready" | "error">("loading");
  const [more, setMore] = useState(false);
  const version = useRef(0);
  const id = useId();

  const load = useCallback(async (status: IssueStatus) => {
    const mine = ++version.current;
    setPhase("loading"); setItems([]); setNext(null);
    try {
      const result = await api.errorTrackingIssues(serviceId, { status, limit: 25 });
      if (mine !== version.current) return;
      setItems(result.issues ?? []); setNext(result.nextCursor ?? null); setPhase("ready");
    } catch { if (mine === version.current) setPhase("error"); }
  }, [serviceId]);

  useEffect(() => { void load(tab); }, [load, tab]);

  const loadMore = async () => {
    if (!next) return;
    setMore(true);
    try {
      const result = await api.errorTrackingIssues(serviceId, { status: tab, cursor: next, limit: 25 });
      setItems((current) => [...current, ...(result.issues ?? []).filter((issue) => !current.some((known) => known.id === issue.id))]);
      setNext(result.nextCursor ?? null);
    } catch { setPhase("error"); }
    finally { setMore(false); }
  };

  const labels: Record<IssueStatus, string> = { unresolved: copy.tabUnresolved, resolved: copy.tabResolved, ignored: copy.tabIgnored };
  const empty: Record<IssueStatus, string> = { unresolved: copy.emptyUnresolved, resolved: copy.emptyResolved, ignored: copy.emptyIgnored };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-medium text-fg">{copy.issues}</h3>
        <button type="button" onClick={() => void load(tab)} disabled={phase === "loading"} className={btn}><RefreshCw size={13} aria-hidden="true" />{copy.refresh}</button>
      </div>
      <div className="mt-3"><TabBar tabs={ISSUE_TABS.map((status) => ({ id: status, label: labels[status] }))} value={tab} onChange={setTab} label={copy.tabsLabel} idPrefix={id} /></div>
      <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-tab-${tab}`} aria-busy={phase === "loading"} className="mt-3">
        {phase === "loading" && <p role="status" className="py-6 text-center text-xs text-panel-muted">{copy.loading}</p>}
        {phase === "error" && (
          <div className="py-6 text-center"><p role="alert" className="text-xs text-danger">{copy.loadError}</p><button type="button" onClick={() => void load(tab)} className={`${btn} mt-3`}>{copy.retry}</button></div>
        )}
        {phase === "ready" && items.length === 0 && <p className="py-6 text-center text-sm text-panel-muted">{empty[tab]}</p>}
        {phase === "ready" && items.length > 0 && (
          <ul>
            {items.map((issue) => (
              <IssueRow key={issue.id} serviceId={serviceId} issue={issue} copy={copy} onChanged={(changed) => { if (changed.status !== tab) setItems((current) => current.filter((known) => known.id !== issue.id)); else setItems((current) => current.map((known) => known.id === issue.id ? changed : known)); }} />
            ))}
          </ul>
        )}
        {phase === "ready" && next && <div className="mt-3 flex justify-center"><button type="button" disabled={more} onClick={() => void loadMore()} className={btn}>{more ? copy.loading : copy.loadMore}</button></div>}
      </div>
    </div>
  );
}

/** Hizmet ayarları: hata takibi kartı. Özellik bu API'de yoksa hiçbir şey çizmez. */
export default function ErrorTrackingCard({ serviceId, active }: { serviceId: string; active: boolean }) {
  const { lang } = usePreferences();
  const copy = trackingCopy[(lang as Lang) in trackingCopy ? (lang as Lang) : "en"];
  const [state, setState] = useState<ErrorTrackingState | null>(null);
  const [phase, setPhase] = useState<"loading" | "ready" | "hidden" | "error">("loading");
  const [action, setAction] = useState<"enable" | "disable" | "access" | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [access, setAccess] = useState<{ email: string; alreadyMember: boolean; url: string } | null>(null);
  const version = useRef(0);
  const [accessClosed, setAccessClosed] = useState(false);

  const load = useCallback(async () => {
    const mine = ++version.current;
    setPhase("loading");
    try {
      const result = await api.errorTracking(serviceId);
      if (mine !== version.current) return;
      setState(result);
      setPhase(cardView(result) === "hidden" ? "hidden" : "ready");
    } catch (error) {
      if (mine !== version.current) return;
      setPhase(unavailable(error) ? "hidden" : "error");
    }
  }, [serviceId]);

  useEffect(() => { void load(); }, [load]);

  if (phase === "hidden") return null;
  const view = state ? cardView(state) : "hidden";

  const enable = async () => {
    setAction("enable"); setNotice(null);
    try {
      const result = await api.enableErrorTracking(serviceId);
      setState(result);
    } catch (error) {
      if (error instanceof HostingApiError && error.code === "ERROR_TRACKING_NOT_ELIGIBLE") { setState(stateFromIneligible(error.reason)); setNotice(copy.notEligibleNow); }
      else if (unavailable(error)) setNotice(copy.unavailable);
      else setNotice(error instanceof HostingApiError && error.code ? `${copy.saveFailed} (${error.code})` : copy.saveFailed);
    } finally { setAction(null); }
  };

  const grantAccess = async () => {
    setAction("access"); setNotice(null);
    try { setAccess(await api.grantErrorTrackingAccess(serviceId)); }
    catch (error) {
      // GlitchTip'te kullanıcı kaydı kapalı: hata değil, bilgi olarak gösterilir.
      if (error instanceof HostingApiError && error.code === "ERROR_TRACKING_ACCESS_CLOSED") setAccessClosed(true);
      else setNotice(error instanceof HostingApiError && error.code ? `${copy.saveFailed} (${error.code})` : copy.saveFailed);
    }
    finally { setAction(null); }
  };

  const disable = async () => {
    if (!(await confirmAction(copy.disableConfirm))) return;
    setAction("disable"); setNotice(null);
    try {
      await api.disableErrorTracking(serviceId);
      await load();
      setNotice(copy.disabledDone);
    } catch { setNotice(copy.saveFailed); }
    finally { setAction(null); }
  };

  return (
    <Card className="p-5 sm:p-6" aria-labelledby="et-title" data-testid="error-tracking-card">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 id="et-title" className="flex items-center gap-2 text-sm font-medium text-fg"><Bug size={15} aria-hidden="true" />{copy.title}</h2>
          <p className="mt-1 text-xs leading-relaxed text-panel-muted">{copy.lead}</p>
        </div>
        {(view === "on" || view === "suspended") && (
          <button type="button" disabled={action !== null} onClick={() => void disable()} className="inline-flex items-center gap-1.5 rounded-full border border-danger/30 px-4 py-2 text-xs text-danger transition-colors hover:bg-danger/10 disabled:opacity-50">{copy.disable}</button>
        )}
      </div>

      {phase === "loading" && <p role="status" className="mt-4 text-xs text-panel-muted">{copy.loading}</p>}
      {phase === "error" && (
        <div className="mt-4"><p role="alert" className="text-xs text-danger">{copy.loadError}</p><button type="button" onClick={() => void load()} className={`${btn} mt-2`}>{copy.retry}</button></div>
      )}

      {phase === "ready" && state && (
        <div className="mt-4 space-y-5">
          {view === "free_plan" && (
            <div className="rounded-xl border border-panel-border bg-panel-bg p-4">
              <p className="text-sm leading-relaxed text-fg">{copy.freePlan}</p>
              <UpgradeLink className="nv-btn nv-btn-primary panel-btn-sm mt-3 inline-flex">{copy.plans}</UpgradeLink>
            </div>
          )}
          {view === "trial_ended" && (
            <div className="rounded-xl border border-panel-border bg-panel-bg p-4">
              <p className="text-sm leading-relaxed text-fg">{copy.trialEnded}</p>
              <UpgradeLink className="nv-btn nv-btn-primary panel-btn-sm mt-3 inline-flex">{copy.upgrade}</UpgradeLink>
            </div>
          )}
          {view === "off" && (
            <div>
              <p className="text-sm leading-relaxed text-fg">{copy.enableLead}</p>
              <button type="button" disabled={action !== null || !active} onClick={() => void enable()} className="nv-btn nv-btn-primary panel-btn-sm mt-3">{action === "enable" ? copy.enabling : copy.enable}</button>
            </div>
          )}
          {view === "suspended" && <p role="status" className="rounded-xl border border-warning/40 bg-warning/10 p-3 text-xs leading-relaxed text-fg">{copy.suspended}</p>}
          {(view === "on" || view === "suspended") && (
            <>
              <DsnBox dsn={state.dsn} copy={copy} />
              <SetupGuide copy={copy} />
              {view === "on" && state.webUrl && (
                <div data-testid="et-web-access" className="rounded-xl border border-panel-border bg-panel-bg p-4">
                  <p className="text-sm font-medium text-fg">{copy.webTitle}</p>
                  <p className="mt-1 text-xs leading-relaxed text-panel-muted">{copy.webLead}</p>
                  {access ? (
                    <p role="status" className="mt-3 text-xs leading-relaxed text-fg">
                      {access.alreadyMember ? copy.webAlready : copy.webInvited(access.email)}{" "}
                      <a href={access.url} target="_blank" rel="noopener noreferrer" className="underline">{copy.webOpen}</a>
                    </p>
                  ) : accessClosed ? (
                    <p role="status" data-testid="et-web-closed" className="mt-3 text-xs leading-relaxed text-panel-muted">{copy.webClosed}</p>
                  ) : (
                    <button type="button" disabled={action !== null} onClick={() => void grantAccess()} className={`${btn} mt-3`}>{action === "access" ? copy.webInviting : copy.webInvite}</button>
                  )}
                </div>
              )}
              <ul className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-panel-muted">
                {state.ingestRateLimit && <li data-testid="et-rate">{copy.rate(String(state.ingestRateLimit.count), windowLabel(state.ingestRateLimit.windowSeconds, lang as Lang))}</li>}
                {typeof state.retentionDays === "number" && <li data-testid="et-retention">{copy.retention(state.retentionDays)}</li>}
              </ul>
              <IssuesPanel serviceId={serviceId} copy={copy} />
            </>
          )}
        </div>
      )}
      {notice && <p role="alert" className="mt-4 rounded-xl border border-warning/40 bg-warning/10 p-3 text-sm leading-relaxed text-fg">{notice}</p>}
    </Card>
  );
}
