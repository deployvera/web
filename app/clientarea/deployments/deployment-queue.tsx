import { brandName } from "../../lib/brand";
import { internalMode } from "../../lib/internal-mode";
import { useEffect, useId, useMemo, useRef, useState, type ReactNode, type Ref } from "react";
import { ArrowRight, ChevronDown, ListOrdered, RefreshCw } from "lucide-react";
import { Link, useLocation } from "react-router";
import { api, type AdminDeployment, type ApiDeployment } from "../../api/client";
import { useApi, usePolling } from "../../api/use-api";
import { TimeAgo } from "../../components/datetime";
import { usePreferences } from "../../i18n/context";
import { DeployStatus } from "./status";
import { onDeploymentUpdates } from "../../api/deployment-updates";
import { queueRows, attemptCancelled, attemptFailed, attemptActive, attemptBlocked, queueTime } from "./queue-state";
import { ApiErrorText } from "../../api/error-text";
import sculpture from "../../assets/glass-sculpture-480.webp?url";

type QueueDeployment = ApiDeployment | AdminDeployment;
type QueueState = Pick<ReturnType<typeof useApi<QueueDeployment[]>>, "data" | "loading" | "error" | "refresh" | "reload">;
const copy = {
 tr:{title:"Dağıtım kuyruğu",active:"Aktif",recent:"Sonuçlar",working:"Çalışıyor",waiting:"Bekliyor",idle:"Aktif derleme yok.",empty:"İlk dağıtımını buradan takip et.",loading:"Durum alınıyor…",unavailable:"Durum görüntülenemiyor.",refresh:"Dağıtım kuyruğunu yenile",all:"Tüm dağıtımlar",open:"Derleme ve logları incele",scope:"Hesabındaki bekleme sırası",global:"Bekleme sırası",cancelled:"İptal edildi",failed:"Son derleme başarısız",previous:"Önceki sürüm yayında",request:"İstek",queued:"Sıraya alındı",result:"Son işlem",create:"İlk uygulamanı ekle"},
 en:{title:"Deployment queue",active:"Active",recent:"Results",working:"Running",waiting:"Waiting",idle:"No active builds.",empty:"Follow your first deployment here.",loading:"Checking status…",unavailable:"Status unavailable.",refresh:"Refresh deployment queue",all:"All deployments",open:"View build and logs",scope:"Waiting order in your account",global:"Waiting order",cancelled:"Cancelled",failed:"Last build failed",previous:"Previous version still live",request:"Requested",queued:"Queued",result:"Last attempt",create:"Add your first application"},
 de:{title:"Deployment-Warteschlange",active:"Aktiv",recent:"Ergebnisse",working:"Läuft",waiting:"Wartet",idle:"Keine aktiven Builds.",empty:"Verfolge hier dein erstes Deployment.",loading:"Status wird geladen…",unavailable:"Status nicht verfügbar.",refresh:"Deployment-Warteschlange aktualisieren",all:"Alle Deployments",open:"Build und Logs ansehen",scope:"Warteposition in deinem Konto",global:"Warteposition",cancelled:"Abgebrochen",failed:"Letzter Build fehlgeschlagen",previous:"Vorherige Version weiter live",request:"Angefordert",queued:"Eingereiht",result:"Letzter Vorgang",create:"Erste Anwendung hinzufügen"},
 fr:{title:"File de déploiement",active:"Actifs",recent:"Résultats",working:"En cours",waiting:"En attente",idle:"Aucun build actif.",empty:"Suivez votre premier déploiement ici.",loading:"Chargement du statut…",unavailable:"Statut indisponible.",refresh:"Actualiser la file de déploiement",all:"Tous les déploiements",open:"Voir le build et les logs",scope:"Ordre d’attente de votre compte",global:"Ordre d’attente",cancelled:"Annulé",failed:"Dernier build en échec",previous:"Version précédente en ligne",request:"Demandé",queued:"Mis en file",result:"Dernière tentative",create:"Ajouter une première application"},
 zh:{title:"部署队列",active:"活动任务",recent:"结果",working:"运行中",waiting:"等待中",idle:"没有活动构建。",empty:"在这里跟踪首次部署。",loading:"正在获取状态…",unavailable:"无法获取状态。",refresh:"刷新部署队列",all:"全部部署",open:"查看构建和日志",scope:"此帐户内的等待顺序",global:"等待顺序",cancelled:"已取消",failed:"上次构建失败",previous:"上一版本仍在线",request:"已请求",queued:"已排队",result:"上次操作",create:"添加首个应用"},
};

export function useDeploymentQueueState(admin: boolean) {
  const state = useApi<QueueDeployment[]>(
    () => admin ? api.adminDeployments().then(result=>result.deployments) : api.deployments().then(result=>result.deployments), [admin],
  );
  useEffect(() => onDeploymentUpdates((updates, path) => {
    if (path === (admin ? "/admin/deployments" : "/deployments")) {state.setData(updates);return;}
    if (state.data) state.setData(state.data.map(item=>{const update=updates.find(next=>next.id===item.id);return {...item,...update,source_provider:(update?.source_provider ?? item.source_provider) ?? undefined} as QueueDeployment;}));
  }), [admin, state.data, state.setData]);
  return state;
}

export function DeploymentQueue({ admin = false, compact = false }: { admin?: boolean; compact?: boolean }) {
  const state = useDeploymentQueueState(admin);
  return <DeploymentQueuePanel state={state} admin={admin} placement={compact ? "compact" : "rail"} />;
}

export type QueueTrigger = { ref: Ref<HTMLButtonElement>; expanded: boolean; toggle: () => void; controls: string };

export function DeploymentQueuePanel({ state, admin = false, placement, lead: leadSlot, trigger, hidden = false, onClose }: {
  state: QueueState;
  admin?: boolean;
  placement: "rail" | "compact" | "dashboard";
  /** Dashboard only: content placed beside the queue header (the stat strip); stacks above it on narrow screens. */
  lead?: ReactNode;
  /** Compact only: replaces the default header with a custom trigger (admin top-bar chip). */
  trigger?: (props: QueueTrigger) => ReactNode;
  /** Compact only: render nothing while closed (hooks and polling keep running). */
  hidden?: boolean;
  /** Compact only: called when an open popover closes. */
  onClose?: () => void;
}) {
  const { lang, pick } = usePreferences();const c=copy[lang];
  const location = useLocation();const bodyId=useId();
  const titleId = useId();
  const statusId = useId();
  const rail = placement === "rail";
  // "compact" is an overlay popover: the trigger keeps its normal height and the panel never changes layout height.
  const popover = placement === "compact";
  const rootRef = useRef<HTMLElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dashboard = placement === "dashboard";
  const [open, setOpen] = useState<boolean|null>(null);
  const [tab,setTab]=useState<"active"|"recent"|null>(null);
  const sorted=useMemo(()=>queueRows(state.data??[]),[state.data]);
  const active=sorted.filter(attemptActive),recent=sorted.filter(item=>!attemptActive(item));
  const running=active.filter(item=>item.status!=="QUEUED"),waiting=active.filter(item=>item.status==="QUEUED");
  const selectedTab=tab??(active.length?"active":"recent");
  const selected=selectedTab==="active"?active:recent;const rows=selected.slice(0,8);
  // Collapsed by default everywhere except the panel dashboard; an explicit toggle wins until the route changes.
  const expanded = open ?? (dashboard && active.length > 0);
  // Rail takes a side column only when it is open or a build is active; collapsed it stays a full-width bar so the page content can center.
  const engaged = rail && (expanded || active.length > 0);
  const base=admin?"/tiramisu":"/clientarea";
  usePolling(() => void state.refresh(), active.length ? 8_000 : 30_000);
  useEffect(() => {setOpen(null);setTab(null);}, [location.pathname]);
  const wasExpanded = useRef(false);
  useEffect(() => { if (wasExpanded.current && !expanded) onClose?.(); wasExpanded.current = expanded; }, [expanded, onClose]);
  // Keep the popover mounted through its exit transition so it never pops out.
  const [present, setPresent] = useState(false);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    if (!popover) return;
    if (expanded) {
      setPresent(true);
      let inner = 0;
      const outer = requestAnimationFrame(() => { inner = requestAnimationFrame(() => setShown(true)); });
      return () => { cancelAnimationFrame(outer); cancelAnimationFrame(inner); };
    }
    setShown(false);
    const timer = window.setTimeout(() => setPresent(false), 170);
    return () => window.clearTimeout(timer);
  }, [popover, expanded]);
  useEffect(() => {
    if (!popover || !expanded) return;
    const onPointer = (event: PointerEvent) => { if (!rootRef.current?.contains(event.target as Node)) setOpen(false); };
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") { setOpen(false); triggerRef.current?.focus(); } };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("pointerdown", onPointer); document.removeEventListener("keydown", onKey); };
  }, [popover, expanded]);
  const lead=state.error?c.unavailable:state.loading&&!state.data?c.loading:active.length?`${running.length} ${c.working.toLocaleLowerCase()} · ${waiting.length} ${c.waiting.toLocaleLowerCase()}`:sorted.length?c.idle:c.empty;
  const surface = dashboard
    ? ""
    : popover && trigger ? "relative"
    : popover ? "relative w-full rounded-2xl border border-panel-border bg-panel-card shadow-sm sm:w-80"
    : `overflow-hidden rounded-2xl border border-panel-border bg-panel-card shadow-sm ${rail ? (engaged ? "mb-6 2xl:sticky 2xl:top-6 2xl:mb-0" : "mb-6") : "w-full sm:max-w-xs"}`;
  const list = <>
      <div className={`flex gap-1 border-y border-panel-border p-2 ${dashboard ? "sm:px-4" : ""}`}>
        {(['active','recent'] as const).map(value=><button key={value} type="button" onClick={()=>setTab(value)} aria-pressed={selectedTab===value} className={`${dashboard ? "min-h-9 px-3 sm:flex-none" : "px-2"} flex-1 rounded-lg py-2 text-xs font-medium ${selectedTab===value?'bg-panel-hover text-fg':'text-panel-muted hover:text-fg'}`}>{value==='active'?c.active:c.recent} <span className="ml-1 font-mono text-panel-muted">{value==='active'?active.length:recent.length}</span></button>)}
      </div>
      {selectedTab==="active"&&waiting.length>0&&<p className="px-4 pt-3 text-[11px] text-panel-muted">{admin?c.global:c.scope}</p>}
      <div className={`${popover ? "" : "max-h-64 overflow-y-auto"} ${rail ? "2xl:max-h-[max(10rem,calc(100svh-28rem))]" : ""}`}>
        {state.error && <div role="alert" className="px-4 py-3 text-xs text-danger"><ApiErrorText error={state.error} onUnlocked={()=>void state.reload()}/></div>}
        <ul>{rows.map((deployment,index)=>{
          const working=attemptActive(deployment),cancelled=attemptCancelled(deployment),failed=attemptFailed(deployment);
          const position=waiting.findIndex(item=>item.id===deployment.id)+1;
          const group=working?(deployment.status==='QUEUED'?c.waiting:c.working):null;
          const previousGroup=index>0?(rows[index-1].status==='QUEUED'?c.waiting:c.working):null;
          const commit=deployment.latest_build?.commit;
          const observedTime=working?deployment.latest_build?.createdAt:queueTime(deployment);
          if(dashboard) return <li key={deployment.id} className="border-b border-panel-border last:border-b-0">
            {group&&group!==previousGroup&&<p className="px-4 pt-2.5 pb-1 text-[11px] font-medium uppercase tracking-wider text-panel-muted sm:px-6">{group}</p>}
            <Link to={`${base}/deployments/${deployment.id}`} data-queue-row title={working?c.open:undefined} className="queue-row px-4 py-2 hover:bg-panel-hover/60 sm:px-6">
              <span className="flex min-w-0 items-center gap-2"><span className="truncate text-sm text-fg">{deployment.name}</span>
                {position>0&&<span data-queue-position={position} title={admin?c.global:c.scope} className="shrink-0 text-xs text-warning">#{position}</span>}
              </span>
              <span data-queue-branch className="queue-row__branch hidden truncate font-mono text-xs text-panel-muted sm:block">{deployment.branch}{commit&&/^[a-f\d]{7,40}$/i.test(commit)&&` · ${commit.slice(0,7)}`}</span>
              <span data-queue-status className="flex min-w-0 justify-end" title={(cancelled||failed)&&deployment.status==='LIVE'?c.previous:undefined}>{cancelled||failed?<span data-attempt-outcome={cancelled?'cancelled':'failed'} className={`inline-flex truncate rounded-full border px-2 py-0.5 text-xs ${failed?'border-danger/25 text-danger':'border-panel-border text-panel-muted'}`}>{cancelled?c.cancelled:c.failed}</span>:<DeployStatus status={deployment.status} lastError={deployment.last_error} blocked={attemptBlocked(deployment)} compact/>}</span>
              <span data-queue-time className="text-right text-[11px] tabular-nums text-panel-muted" title={working?(position?c.queued:c.request):c.result}>{observedTime&&<TimeAgo value={observedTime}/>}</span>
            </Link>
          </li>;
          return <li key={deployment.id} style={popover&&index<6?{"--i":index} as React.CSSProperties:undefined} className={`border-b border-panel-border last:border-b-0 ${popover&&index<6?"pop-row":""}`}>
            {group&&group!==previousGroup&&<p className="px-4 pt-3 text-[11px] font-medium uppercase tracking-wider text-panel-muted">{group}</p>}
            <Link to={`${base}/deployments/${deployment.id}`} className="block px-4 py-3 hover:bg-panel-hover/60">
              <span className="flex items-start justify-between gap-2"><span className="min-w-0 truncate text-sm font-medium text-fg">{deployment.name}</span>
                {position>0&&<span data-queue-position={position} title={admin?c.global:c.scope} className="shrink-0 text-xs text-warning">#{position}</span>}
              </span>
              {admin&&'user_email' in deployment&&deployment.user_email&&<span className="mt-1 block truncate text-xs text-panel-muted">{deployment.user_email}</span>}
              <span className="mt-1 block truncate font-mono text-xs text-panel-muted">{deployment.branch}{commit&&/^[a-f\d]{7,40}$/i.test(commit)&&` · ${commit.slice(0,7)}`}</span>
              <span className="mt-2 flex flex-wrap items-center gap-2">
                {cancelled||failed?<span data-attempt-outcome={cancelled?'cancelled':'failed'} className={`inline-flex rounded-full border px-2 py-1 text-xs ${failed?'border-danger/25 text-danger':'border-panel-border text-panel-muted'}`}>{cancelled?c.cancelled:c.failed}</span>:<DeployStatus status={deployment.status} lastError={deployment.last_error} blocked={attemptBlocked(deployment)} compact/>}
                {observedTime&&<span className="text-[11px] text-panel-muted">{working?(position?c.queued:c.request):c.result} · <TimeAgo value={observedTime}/></span>}
              </span>
              {(cancelled||failed)&&deployment.status==='LIVE'&&<span className="mt-1 block text-xs text-panel-muted">{c.previous}</span>}
              {working&&<span className="mt-2 inline-flex items-center gap-1 text-xs text-accent">{c.open}<ArrowRight size={12}/></span>}
            </Link>
          </li>;
        })}</ul>
        {!rows.length&&!state.error&&<p className="px-4 py-5 text-xs leading-relaxed text-panel-muted">{state.loading&&!state.data?c.loading:selectedTab==='active'?c.idle:c.empty}</p>}
      </div>
  </>;
  const allLink = <>{!state.loading&&!state.error&&!sorted.length&&!admin?<Link to="/clientarea/deployments/new" className="inline-flex items-center gap-2 text-xs text-accent">{c.create}<ArrowRight size={13}/></Link>:<Link to={`${base}/deployments`} className="inline-flex items-center gap-2 text-xs text-panel-muted hover:text-accent">{selected.length>8?`+${selected.length-8} · `:''}{c.all}<ArrowRight size={13}/></Link>}</>;
  const header = <div className={`flex items-center gap-3 px-4 ${rail && expanded ? "pt-4" : "py-1"} ${dashboard ? `sm:px-6 ${leadSlot ? "border-t border-panel-border xl:min-w-0 xl:flex-1 xl:border-t-0 xl:border-l" : ""}` : ""}`}>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(!expanded)}
        aria-expanded={expanded}
        aria-controls={bodyId}
        aria-labelledby={dashboard ? titleId : undefined}
        aria-describedby={dashboard ? statusId : undefined}
        className={`flex min-w-0 flex-1 items-center justify-between gap-2 rounded-xl text-left text-sm font-semibold text-fg outline-none ${popover ? "transition-transform duration-[120ms] active:scale-[0.98]" : ""} focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${rail && expanded ? "" : "min-h-11 py-1"}`}
      >
        {dashboard && <ListOrdered size={18} className="shrink-0 text-accent" aria-hidden="true" />}
        <span className={dashboard ? "min-w-0 flex-1 sm:flex sm:items-baseline sm:gap-3" : undefined}>
          <span id={titleId}>{c.title}</span>
          {(!rail || !expanded) && <span id={statusId} role="status" className={`flex items-center gap-1.5 text-xs font-normal text-panel-muted ${dashboard ? "" : "mt-0.5"}`}>{!dashboard && !expanded && active.length > 0 && <span aria-hidden="true" data-queue-active-dot className="size-1.5 shrink-0 rounded-full bg-accent motion-safe:animate-pulse" />}{lead}</span>}
        </span>
        <ChevronDown size={16} className={`shrink-0 text-panel-muted ${popover ? "pop-chevron" : "transition-transform"} ${expanded?'rotate-180':''}`}/>
      </button>
      {(dashboard || expanded || popover) && <button type="button" disabled={state.loading} onClick={()=>void state.reload()} aria-label={c.refresh} className={`shrink-0 rounded-full border border-panel-border text-panel-muted hover:bg-panel-hover hover:text-fg disabled:opacity-50 ${dashboard ? "grid size-11 place-items-center" : "p-2"}`}><RefreshCw size={14} className={state.loading?'motion-safe:animate-spin':undefined}/></button>}
    </div>;
  if (popover && hidden && !present) return null;
  return <aside ref={rootRef} data-deployment-queue data-queue-engaged={rail ? String(engaged) : undefined} aria-labelledby={dashboard ? titleId : undefined} className={surface}>
    {popover && trigger ? trigger({ ref: triggerRef, expanded, toggle: () => setOpen(!expanded), controls: bodyId })
      : dashboard && leadSlot ? <div className="flex flex-col xl:flex-row xl:items-stretch"><div className="xl:flex-none">{leadSlot}</div>{header}</div> : header}
    {rail && expanded && <div className="flex items-center gap-2 px-3 py-3">
      {!internalMode && <img src={sculpture} alt="" width="104" height="70" className="vera-portrait h-[70px] w-[104px] shrink-0 object-contain" loading="lazy"/>}
      <div className="min-w-0"><p className="text-sm font-medium text-fg">{brandName()}</p><p role="status" aria-live="polite" className="mt-1 text-xs leading-relaxed text-panel-muted">{lead}</p></div>
    </div>}
    {popover
      ? present && <div id={bodyId} data-state={shown ? "open" : "closed"} inert={!shown} onClick={event => { if ((event.target as HTMLElement).closest("a")) setOpen(false); }} className={`pop-panel z-30 max-h-[28rem] overflow-y-auto overscroll-contain rounded-2xl border border-panel-border bg-panel-card shadow-xl ${trigger ? "fixed inset-x-3 top-[calc(var(--adm-top,56px)+8px)] sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-[22rem]" : "absolute right-0 top-full mt-2 w-full sm:w-[22rem]"}`}>
        {list}
        <div className="border-t border-panel-border px-4 py-3">{allLink}</div>
      </div>
      : <>
        <div id={bodyId} className="fold" data-open={expanded} inert={!expanded}><div className="fold-inner">{list}</div></div>
        <div hidden={!expanded} className="border-t border-panel-border px-4 py-3">{allLink}</div>
      </>}
  </aside>;
}
