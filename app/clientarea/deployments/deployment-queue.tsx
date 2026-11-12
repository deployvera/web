import { ArrowRight, ChevronDown, ListOrdered, RefreshCw } from "lucide-react";
import { Link, useLocation } from "react-router";
import { api, type AdminDeployment, type ApiDeployment } from "../../api/client";
import { useApi, usePolling } from "../../api/use-api";
import { TimeAgo } from "../../components/datetime";
import { usePreferences } from "../../i18n/context";
import { DeployStatus } from "./status";
import { onDeploymentUpdates } from "../../api/deployment-updates";
import { ApiErrorText } from "../../api/error-text";

type QueueDeployment = ApiDeployment | AdminDeployment;
type QueueState = Pick<ReturnType<typeof useApi<QueueDeployment[]>>, "data" | "loading" | "error" | "refresh" | "reload">;
const copy = {
 tr:{title:"Dağıtım kuyruğu",active:"Aktif",recent:"Sonuçlar",working:"Çalışıyor",waiting:"Bekliyor",idle:"Aktif derleme yok.",empty:"İlk dağıtımını buradan takip et.",loading:"Durum alınıyor…",unavailable:"Durum görüntülenemiyor.",refresh:"Dağıtım kuyruğunu yenile",all:"Tüm dağıtımlar",open:"Derleme ve logları incele",scope:"Hesabındaki bekleme sırası",global:"Bekleme sırası",cancelled:"İptal edildi",failed:"Son derleme başarısız",previous:"Önceki sürüm yayında",request:"İstek",queued:"Sıraya alındı",result:"Son işlem",create:"İlk uygulamanı ekle"},
 en:{title:"Deployment queue",active:"Active",recent:"Results",working:"Running",waiting:"Waiting",idle:"No active builds.",empty:"Follow your first deployment here.",loading:"Checking status…",unavailable:"Status unavailable.",refresh:"Refresh deployment queue",all:"All deployments",open:"View build and logs",scope:"Waiting order in your account",global:"Waiting order",cancelled:"Cancelled",failed:"Last build failed",previous:"Previous version still live",request:"Requested",queued:"Queued",result:"Last attempt",create:"Add your first application"},
 de:{title:"Deployment-Warteschlange",active:"Aktiv",recent:"Ergebnisse",working:"Läuft",waiting:"Wartet",idle:"Keine aktiven Builds.",empty:"Verfolge hier dein erstes Deployment.",loading:"Status wird geladen…",unavailable:"Status nicht verfügbar.",refresh:"Deployment-Warteschlange aktualisieren",all:"Alle Deployments",open:"Build und Logs ansehen",scope:"Warteposition in deinem Konto",global:"Warteposition",cancelled:"Abgebrochen",failed:"Letzter Build fehlgeschlagen",previous:"Vorherige Version weiter live",request:"Angefordert",queued:"Eingereiht",result:"Letzter Vorgang",create:"Erste Anwendung hinzufügen"},
 fr:{title:"File de déploiement",active:"Actifs",recent:"Résultats",working:"En cours",waiting:"En attente",idle:"Aucun build actif.",empty:"Suivez votre premier déploiement ici.",loading:"Chargement du statut…",unavailable:"Statut indisponible.",refresh:"Actualiser la file de déploiement",all:"Tous les déploiements",open:"Voir le build et les logs",scope:"Ordre d’attente de votre compte",global:"Ordre d’attente",cancelled:"Annulé",failed:"Dernier build en échec",previous:"Version précédente en ligne",request:"Demandé",queued:"Mis en file",result:"Dernière tentative",create:"Ajouter une première application"},
 zh:{title:"部署队列",active:"活动任务",recent:"结果",working:"运行中",waiting:"等待中",idle:"没有活动构建。",empty:"在这里跟踪首次部署。",loading:"正在获取状态…",unavailable:"无法获取状态。",refresh:"刷新部署队列",all:"全部部署",open:"查看构建和日志",scope:"此帐户内的等待顺序",global:"等待顺序",cancelled:"已取消",failed:"上次构建失败",previous:"上一版本仍在线",request:"已请求",queued:"已排队",result:"上次操作",create:"添加首个应用"},
};

  const state = useApi<QueueDeployment[]>(
    () => admin ? api.adminDeployments().then(result=>result.deployments) : api.deployments().then(result=>result.deployments), [admin],
  );
  useEffect(() => onDeploymentUpdates((updates, path) => {
    if (path === (admin ? "/admin/deployments" : "/deployments")) {state.setData(updates);return;}
  }), [admin, state.data, state.setData]);
  return <DeploymentQueuePanel state={state} admin={admin} placement={compact ? "compact" : "rail"} />;
}

  state: QueueState;
  admin?: boolean;
  placement: "rail" | "compact" | "dashboard";
}) {
  const { lang, pick } = usePreferences();const c=copy[lang];
  const location = useLocation();const bodyId=useId();
  const titleId = useId();
  const statusId = useId();
  const rail = placement === "rail";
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
  const base=admin?"/tiramisu":"/clientarea";
  usePolling(() => void state.refresh(), active.length ? 8_000 : 30_000);
  useEffect(() => {setOpen(null);setTab(null);}, [location.pathname]);
  const lead=state.error?c.unavailable:state.loading&&!state.data?c.loading:active.length?`${running.length} ${c.working.toLocaleLowerCase()} · ${waiting.length} ${c.waiting.toLocaleLowerCase()}`:sorted.length?c.idle:c.empty;
  const surface = dashboard
      </div>
      {selectedTab==="active"&&waiting.length>0&&<p className="px-4 pt-3 text-[11px] text-panel-muted">{admin?c.global:c.scope}</p>}
        {state.error && <div role="alert" className="px-4 py-3 text-xs text-danger"><ApiErrorText error={state.error} onUnlocked={()=>void state.reload()}/></div>}
        <ul>{rows.map((deployment,index)=>{
          const working=attemptActive(deployment),cancelled=attemptCancelled(deployment),failed=attemptFailed(deployment);
          const position=waiting.findIndex(item=>item.id===deployment.id)+1;
          const group=working?(deployment.status==='QUEUED'?c.waiting:c.working):null;
          const previousGroup=index>0?(rows[index-1].status==='QUEUED'?c.waiting:c.working):null;
          const commit=deployment.latest_build?.commit;
          const observedTime=working?deployment.latest_build?.createdAt:queueTime(deployment);
            {group&&group!==previousGroup&&<p className="px-4 pt-3 text-[11px] font-medium uppercase tracking-wider text-panel-muted">{group}</p>}
            <Link to={`${base}/deployments/${deployment.id}`} className="block px-4 py-3 hover:bg-panel-hover/60">
              <span className="flex items-start justify-between gap-2"><span className="min-w-0 truncate text-sm font-medium text-fg">{deployment.name}</span>
                {position>0&&<span data-queue-position={position} title={admin?c.global:c.scope} className="shrink-0 text-xs text-warning">#{position}</span>}
              </span>
              {admin&&'user_email' in deployment&&deployment.user_email&&<span className="mt-1 block truncate text-xs text-panel-muted">{deployment.user_email}</span>}
              <span className="mt-1 block truncate font-mono text-xs text-panel-muted">{deployment.branch}{commit&&/^[a-f\d]{7,40}$/i.test(commit)&&` · ${commit.slice(0,7)}`}</span>
              <span className="mt-2 flex flex-wrap items-center gap-2">
                {observedTime&&<span className="text-[11px] text-panel-muted">{working?(position?c.queued:c.request):c.result} · <TimeAgo value={observedTime}/></span>}
              </span>
              {(cancelled||failed)&&deployment.status==='LIVE'&&<span className="mt-1 block text-xs text-panel-muted">{c.previous}</span>}
              {working&&<span className="mt-2 inline-flex items-center gap-1 text-xs text-accent">{c.open}<ArrowRight size={12}/></span>}
            </Link>
          </li>;
        })}</ul>
        {!rows.length&&!state.error&&<p className="px-4 py-5 text-xs leading-relaxed text-panel-muted">{state.loading&&!state.data?c.loading:selectedTab==='active'?c.idle:c.empty}</p>}
      </div>
  </aside>;
}
