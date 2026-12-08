import {useState} from 'react';
import { internalMode } from "../lib/internal-mode";
import { UpgradeCta } from "./upgrade-link";
import {Link} from 'react-router';
import {Activity,RefreshCw} from 'lucide-react';
import {api,type ResourceUsagePoint} from '../api/client';
import {useApi,usePolling} from '../api/use-api';
import {usePreferences} from '../i18n/context';
import {TimeAgo} from '../components/datetime';
import {Card} from './ui';
import {sustainedResourceAlerts} from './resource-alerts';

const sumKnown=(values:Array<number|null|undefined>)=>values.some(v=>v!=null)?values.reduce<number>((sum,v)=>sum+(v??0),0):null;
const n=(value:number|null|undefined)=>value==null?'—':new Intl.NumberFormat(undefined,{maximumFractionDigits:2}).format(value);
function History({points,field,factor=1,label,unit}:{points:ResourceUsagePoint[];field:'cpuPercent'|'memoryMb';factor?:number;label:string;unit:string}){
 const values=points.map(p=>p[field]==null?null:p[field]!*factor),known=values.filter((v):v is number=>v!==null),max=Math.max(...known,0.01);
 let previous=false;const path=values.map((v,i)=>{if(v===null){previous=false;return '';}const command=previous?'L':'M';previous=true;return `${command}${8+i*284/Math.max(1,points.length-1)},${64-v/max*56}`;}).join(' ');
 return <div className="min-w-0 rounded-xl border border-panel-border p-4"><div className="flex justify-between gap-3 text-xs text-panel-muted"><span>{label}</span><span>{known.length?n(max):'—'} {unit}</span></div><svg viewBox="0 0 300 76" className="mt-3 h-20 w-full text-accent" role="img" aria-label={`${label} (${unit})`}><path d="M8 64H292" stroke="currentColor" opacity=".15"/>{path&&<path d={path} fill="none" stroke="currentColor" strokeWidth="2" vectorEffect="non-scaling-stroke"/>}{known.length===1&&<circle cx="8" cy={64-known[0]/max*56} r="3" fill="currentColor"/>}</svg><div className="flex justify-between text-[11px] text-panel-muted">{[points[0]?.at,points.at(-1)?.at].map((at,i)=><time key={i} dateTime={at??undefined}>{at?new Date(at).toLocaleString(undefined,{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'}):'—'}</time>)}</div></div>;
}
export function ResourceSummary({resourceId,serviceId,collapsibleHistory=false}:{resourceId?:string;serviceId?:string;collapsibleHistory?:boolean}){
 const {pick}=usePreferences(),[range,setRange]=useState('1h'),[historyOpen,setHistoryOpen]=useState(false);
 const state=useApi(()=>api.resourceUsage(range).then(r=>r.report),[range]);
 usePolling(()=>void state.refresh(),30_000,!state.loading);
 const report=state.data;
 const resources=report?.resources.filter(r=>(!resourceId||r.id===resourceId)&&(!serviceId||r.serviceId===serviceId))??[];
 const services=report?.services.filter(s=>(!serviceId||s.id===serviceId)&&(!resourceId||resources.some(r=>r.serviceId===s.id)))??[];
 const active=services.filter(s=>s.status==='ACTIVE');
 const cores=(value:number|null|undefined)=>value!=null&&report?.cpuCount?value*report.cpuCount/100:null;
 const cpu=cores(sumKnown(resources.map(r=>r.current.cpuPercent))),memory=sumKnown(resources.map(r=>r.current.memoryMb));
 const cpuLimit=sumKnown((resourceId||serviceId?services:active).map(s=>s.cpuLimit)),memoryLimit=sumKnown((resourceId||serviceId?services:active).map(s=>s.memoryLimitMb));
 const recent=useApi(()=>range==='1h'?Promise.resolve(null):api.resourceUsage('1h').then(r=>r.report),[range]);
 usePolling(()=>void recent.refresh(),60_000,range!=='1h'&&!recent.loading);
 const notices=sustainedResourceAlerts(range==='1h'?(state.error?null:report):(recent.error?null:recent.data))
  .filter(notice=>!serviceId&&!resourceId||services.some(service=>service.id===notice.id));
 const incomplete=resources.some(r=>r.current.cpuPercent==null||r.current.memoryMb==null);
 const timeline:ResourceUsagePoint[]=resources.reduce<ResourceUsagePoint[]>((all,r)=>{
  r.timeline.forEach((point,i)=>{all[i]??={at:point.at,cpuPercent:null,memoryMb:null};for(const key of ['cpuPercent','memoryMb'] as const)if(point[key]!=null)all[i][key]=(all[i][key]??0)+point[key]!;});return all;
 },[]);
 const loading=state.loading&&!report;
 const unavailable=!!state.error||!report?.latestAt||report.stale||cpu==null||memory==null;
 const title=pick({tr:'Kaynak kullanımı',en:'Resource usage',de:'Ressourcennutzung',fr:'Utilisation des ressources',zh:'资源使用情况'});
 const charts=<div className={`mt-5 grid gap-3 ${collapsibleHistory?'':'sm:grid-cols-2'}`}>{report?.cpuCount&&<History points={timeline} field="cpuPercent" factor={report.cpuCount/100} label="CPU" unit="vCPU"/>}<History points={timeline} field="memoryMb" label="RAM" unit="MB"/></div>;
 return <Card className="min-w-0 p-5 sm:p-6" data-testid="resource-usage" aria-busy={loading}>
  <div className="flex flex-wrap items-start justify-between gap-4"><div><h2 className="text-base font-medium text-fg">{title}</h2><p className="mt-1 text-sm text-panel-muted">{pick({tr:resourceId?'Bu uygulamanın son ölçülen tüketimi.':serviceId?'Bu hizmetteki uygulama ve veritabanlarının toplam tüketimi.':'Uygulama ve veritabanlarının son ölçülen toplam tüketimi.',en:resourceId?'Latest measured usage for this application.':serviceId?'Combined usage of this service’s apps and databases.':'Latest combined usage of your apps and databases.',de:'Zuletzt gemessener Verbrauch deiner Anwendungen und Datenbanken.',fr:'Dernière consommation mesurée de vos applications et bases de données.',zh:'应用与数据库的最新采样使用量。'})}</p></div><div className="flex items-center gap-2"><label className="sr-only" htmlFor={`resource-range-${resourceId??serviceId??'all'}`}>{pick({tr:'Ölçüm aralığı',en:'Measurement range',de:'Messzeitraum',fr:'Période de mesure',zh:'统计时间范围'})}</label><select id={`resource-range-${resourceId??serviceId??'all'}`} value={range} onChange={e=>setRange(e.target.value)} className="min-h-10 rounded-lg border border-panel-border bg-panel-bg px-3 text-sm text-fg">{['1h','24h','7d'].map(value=><option key={value} value={value}>{value}</option>)}</select><button type="button" disabled={state.loading} onClick={()=>void state.refresh()} aria-label={pick({tr:'Ölçümleri yenile',en:'Refresh measurements',de:'Messwerte aktualisieren',fr:'Actualiser les mesures',zh:'刷新数据'})} className="flex min-h-10 min-w-10 items-center justify-center rounded-lg border border-panel-border text-panel-muted hover:text-fg disabled:opacity-50"><RefreshCw size={15}/></button></div></div>
  {notices.length>0&&<section aria-label={pick({tr:'Kaynak uyarıları',en:'Resource alerts',de:'Ressourcenwarnungen',fr:'Alertes de ressources',zh:'资源使用提醒'})} className="mt-5 space-y-2" data-testid="resource-alerts">
   {notices.map(notice=><div key={notice.id} className="flex gap-3 rounded-xl border border-warning/30 bg-warning/[0.07] p-4">
    <Activity size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-warning dark:text-warning"/>
    <div className="min-w-0">
     <p className="text-sm font-medium text-fg">{notice.metrics.join(' / ')} · {pick({tr:'Yüksek kullanım',en:'High usage',de:'Hohe Auslastung',fr:'Utilisation élevée',zh:'使用率较高'})}</p>
     <p className="mt-1 text-sm text-panel-muted">{pick({tr:'Hizmetin kullanımı son beş ölçümde kaynak limitinin en az %85’ine ulaştı.',en:'Usage reached at least 85% of the service limit in the last five samples.',de:'Die Nutzung erreichte in den letzten fünf Messungen mindestens 85 % des Dienstlimits.',fr:'Les cinq derniers relevés atteignent au moins 85 % de la limite du service.',zh:'最近五次采样的使用量均达到服务限额的至少 85%。'})}</p>
     <div className="mt-2 flex flex-wrap items-center gap-3">
      <Link to={`/clientarea/services/${notice.id}`} className="inline-block break-words text-sm text-accent hover:underline">{notice.label||pick({tr:'Hizmeti incele',en:'Review service',de:'Dienst ansehen',fr:'Voir le service',zh:'查看服务'})}</Link>
      {!internalMode && <UpgradeCta className="inline-block text-sm font-medium text-brand hover:underline" withNote={false} source="limit_warning" />}
     </div>
    </div>
   </div>)}
  </section>}
  <div className="mt-5 grid grid-cols-2 gap-5">
   {[{label:'CPU',value:cpu,limit:cpuLimit,unit:'vCPU'},{label:'RAM',value:memory,limit:memoryLimit,unit:'MB'}].map(m=><div key={m.label} className="min-w-0"><p className="text-sm text-panel-muted">{m.label}</p><p className="mt-1 text-2xl font-medium tabular-nums text-fg">{n(m.value)} <span className="text-sm text-panel-muted">{m.unit}</span></p>{m.limit!=null&&<p className="mt-1 text-xs text-panel-muted">{pick({tr:'Paket limiti',en:'Plan limit',de:'Tariflimit',fr:'Limite du forfait',zh:'套餐限额'})}: {n(m.limit)} {m.unit}</p>}{m.value!=null&&m.limit!=null&&m.limit>0&&<div role="meter" aria-label={`${m.label} / ${m.limit} ${m.unit}`} aria-valuemin={0} aria-valuemax={m.limit} aria-valuenow={Math.min(m.value,m.limit)} aria-valuetext={`${n(m.value)} / ${n(m.limit)} ${m.unit}`} className="mt-3 h-1.5 overflow-hidden rounded-full bg-panel-border"><div className="h-full rounded-full bg-brand" style={{width:`${Math.min(100,m.value/m.limit*100)}%`}}/></div>}</div>)}
  </div>
  <p role="status" className="mt-4 text-xs leading-5 text-panel-muted">{loading?pick({tr:'Ölçümler yükleniyor…',en:'Loading measurements…',de:'Messwerte werden geladen…',fr:'Chargement des mesures…',zh:'正在加载数据…'}):unavailable?pick({tr:'Güncel ölçüm alınamadı. Varsa son kayıt gösteriliyor; — sıfır tüketim anlamına gelmez.',en:'Fresh measurements are unavailable. The last sample is shown when available; — does not mean zero usage.',de:'Aktuelle Messwerte fehlen. Falls vorhanden, wird die letzte Messung gezeigt; — bedeutet nicht null Verbrauch.',fr:'Mesures récentes indisponibles. Le dernier relevé est affiché si disponible ; — ne signifie pas zéro.',zh:'暂无最新测量，若有则显示上次记录；—不表示零用量。'}):<>{pick({tr:'Son ölçüm',en:'Last sample',de:'Letzte Messung',fr:'Dernier relevé',zh:'上次采样'})}: <TimeAgo value={report!.latestAt!}/></>}{incomplete&&' '+pick({tr:'Bazı kaynakların ölçümü eksik; toplam kısmi olabilir.',en:'Some resources have no sample; totals may be partial.',de:'Einige Messwerte fehlen; Summen können unvollständig sein.',fr:'Certaines mesures manquent ; le total peut être partiel.',zh:'部分资源无数据，合计可能不完整。'})}</p>
  {resources.length>0&&<>{collapsibleHistory?<details className="mt-4" onToggle={event=>setHistoryOpen(event.currentTarget.open)}><summary className="cursor-pointer rounded-lg py-2 text-sm font-medium text-fg focus-visible:outline focus-visible:outline-accent">{historyOpen?pick({tr:'Grafikleri gizle',en:'Hide charts',de:'Diagramme ausblenden',fr:'Masquer les graphiques',zh:'隐藏图表'}):pick({tr:'Grafikleri göster',en:'Show charts',de:'Diagramme anzeigen',fr:'Afficher les graphiques',zh:'显示图表'})}</summary>{historyOpen&&charts}</details>:charts}{resourceId?<p className="mt-4 text-xs leading-5 text-panel-muted">{pick({tr:'Kaynak limiti bu hizmetteki tüm uygulama ve veritabanları arasında paylaşılır. Grafik seçilen aralıktaki örnekleri gösterir.',en:'The resource limit is shared by all apps and databases in this service. Charts show samples in the selected period.',de:'Das Ressourcenlimit wird von allen Apps und Datenbanken dieses Dienstes geteilt. Diagramme zeigen Stichproben.',fr:'La limite est partagée entre toutes les applications et bases du service. Les graphiques montrent les relevés.',zh:'资源限额由此服务的所有应用与数据库共享，图表显示所选时段的采样。'})}</p>:<details className="mt-5"><summary className="cursor-pointer text-sm font-medium text-fg">{pick({tr:'Projelere göre kullanım',en:'Usage by project',de:'Verbrauch nach Projekt',fr:'Utilisation par projet',zh:'各项目使用量'})} ({resources.length})</summary><div className="mt-3 divide-y divide-panel-border">{resources.map(r=><div key={r.id} className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-3 py-3 text-xs"><Link className="min-w-0 truncate text-sm text-accent hover:underline" to={r.kind==='APPLICATION'||r.kind==='SERVICE'?`/clientarea/deployments/${r.id}`:`/clientarea/databases`}>{r.name}</Link><span className="tabular-nums text-panel-muted">{n(cores(r.current.cpuPercent))} vCPU</span><span className="tabular-nums text-panel-muted">{n(r.current.memoryMb)} MB</span></div>)}</div></details>}</>}
  <p className="mt-4 text-xs leading-5 text-panel-muted">{pick({tr:'Yaklaşık dakikalık CPU/RAM örnekleri; açık sekmede 30 sn’de bir kontrol edilir. Disk kullanımı bu ölçüme dahil değildir.',en:'CPU/RAM samples arrive about once a minute; this tab checks every 30 seconds. Disk usage is not included.',de:'CPU/RAM ungefähr minütlich; Prüfung im sichtbaren Tab alle 30 Sekunden. Festplattenverbrauch ist nicht enthalten.',fr:'Relevés CPU/RAM environ chaque minute ; contrôle toutes les 30 secondes dans l’onglet visible. Le disque est exclu.',zh:'CPU/RAM约每分钟采样，可见标签页每30秒刷新；不含磁盘用量。'})}</p>
 </Card>;
}
