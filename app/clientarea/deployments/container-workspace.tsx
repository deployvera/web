import {createTerminalInputQueue} from "./terminal-input";
import {createPortal} from "react-dom";
import {useEffect,useRef,useState} from 'react';
import type {Terminal} from '@xterm/xterm';
import '@xterm/xterm/css/xterm.css';
import {Download,FileUp,Folder,FolderPlus,LoaderCircle,TerminalSquare,Trash2,X} from 'lucide-react';
import {api,databaseReauthIntent,type ApiDeployment,type HostingApiError} from '../../api/client';
import {DatabaseReauthDialog} from '../databases/database-reauth';
import {confirmAction,promptAction} from '../../components/confirmation-dialog';
import {usePreferences} from '../../i18n/context';
import {Card} from '../ui';

type Entry={name:string;kind:'directory'|'file'|'other';size:number};
type Listing={path:string;root:string;entries:Entry[]};
function bytesToBase64(bytes:Uint8Array){let text='';for(let i=0;i<bytes.length;i+=8192)text+=String.fromCharCode(...bytes.subarray(i,i+8192));return btoa(text);}
function fromBase64(value:string){return Uint8Array.from(atob(value),x=>x.charCodeAt(0));}
export function ContainerWorkspace({deployment}:{deployment:ApiDeployment}){
 const {pick}=usePreferences();
 const [authorize,setAuthorize]=useState(false),[grant,setGrant]=useState<{token:string;expires:number}|null>(null),[tab,setTab]=useState<'terminal'|'files'>('terminal');
 const [error,setError]=useState(''),[busy,setBusy]=useState(false),[listing,setListing]=useState<Listing|null>(null),[path,setPath]=useState('.');
 const terminalHost=useRef<HTMLDivElement>(null),terminal=useRef<Terminal|null>(null),session=useRef<string|null>(null),fileInput=useRef<HTMLInputElement>(null);
 const connected=grant&&grant.expires>Date.now();
 const brokerMissing=deployment.workspace_broker_configured===false;
 const available=!brokerMissing&&deployment.status==='LIVE'&&deployment.coolify_resource_kind!=='SERVICE'&&deployment.service_status==='ACTIVE'&&!deployment.service_payment_overdue;
 const unavailableKey=brokerMissing?'broker':deployment.coolify_resource_kind==='SERVICE'?'service':deployment.service_status!=='ACTIVE'||deployment.service_payment_overdue?'inactive':deployment.status!=='LIVE'?'notRunning':null;
 const copy={
  title:pick({tr:'Terminal ve dosyalar',en:'Terminal and files',de:'Terminal und Dateien',fr:'Terminal et fichiers',zh:'终端和文件'}),
  connect:pick({tr:'Bağlan',en:'Connect',de:'Verbinden',fr:'Connecter',zh:'连接'}),
  terminal:pick({tr:'Terminal',en:'Terminal',de:'Terminal',fr:'Terminal',zh:'终端'}),
  files:pick({tr:'Dosya yöneticisi',en:'File manager',de:'Dateimanager',fr:'Gestionnaire de fichiers',zh:'文件管理器'}),
  lead:pick({tr:'Çalışan uygulamanıza bağlanın. Dosya değişiklikleri yeniden dağıtımda kaybolabilir; kalıcı verileri bağlı depolamada tutun.',en:'Connect to your running app. File changes may be lost on redeployment; keep persistent data in mounted storage.',de:'Mit der laufenden App verbinden. Dateiänderungen können bei Bereitstellungen verloren gehen; dauerhafte Daten in eingebundenem Speicher halten.',fr:'Connectez-vous à l’application active. Les modifications peuvent disparaître au redéploiement ; utilisez un stockage persistant.',zh:'连接正在运行的应用。重新部署可能丢失文件更改；持久数据请存于挂载存储。'}),
  close:pick({tr:'Bağlantıyı kapat',en:'Disconnect',de:'Trennen',fr:'Déconnecter',zh:'断开连接'}),
  expired:pick({tr:'Oturum kapandı. Yeniden bağlanın.',en:'Session closed. Connect again.',de:'Sitzung beendet. Erneut verbinden.',fr:'Session fermée. Reconnectez-vous.',zh:'会话已关闭，请重新连接。'}),
  failed:pick({tr:'İşlem tamamlanamadı. Uygulama durumunu, dosya yolunu ve izinleri kontrol edin. Yüklemede aynı adlı dosyanın bulunmadığından emin olun.',en:'Could not complete the operation. Check app status, path and permissions. Uploads require a new filename.',de:'Vorgang fehlgeschlagen. App-Status, Pfad und Berechtigungen prüfen. Uploads benötigen einen neuen Dateinamen.',fr:'Opération impossible. Vérifiez l’état, le chemin et les permissions. Utilisez un nouveau nom pour les envois.',zh:'操作失败。请检查应用状态、路径和权限。上传需使用新文件名。'}),
  upload:pick({tr:'Dosya yükle',en:'Upload file',de:'Datei hochladen',fr:'Envoyer un fichier',zh:'上传文件'}),
  mkdir:pick({tr:'Yeni klasör',en:'New folder',de:'Neuer Ordner',fr:'Nouveau dossier',zh:'新建文件夹'}),
  unavailable:{
   broker:pick({tr:'Terminal ve dosya erişimi bu kurulumda henüz etkinleştirilmemiştir. Etkinleştirilmesi için yöneticiye başvurulabilir.',en:'Terminal and file access has not been enabled on this installation yet. Ask an administrator to enable it.',de:'Terminal- und Dateizugriff ist in dieser Installation noch nicht aktiviert. Bitte einen Administrator um Aktivierung.',fr:'L’accès au terminal et aux fichiers n’est pas encore activé sur cette installation. Demandez à un administrateur de l’activer.',zh:'此安装尚未启用终端和文件访问。请联系管理员启用。'}),
   service:pick({tr:'Terminal ve dosyalar yalnız tek uygulamalarda kullanılabilir; Compose kaynakları desteklenmez.',en:'Terminal and files are only available for single apps; Compose resources are not supported.',de:'Terminal und Dateien sind nur für einzelne Apps verfügbar; Compose-Ressourcen werden nicht unterstützt.',fr:'Le terminal et les fichiers ne sont disponibles que pour les applications simples ; les ressources Compose ne sont pas prises en charge.',zh:'终端和文件仅适用于单个应用，不支持 Compose 资源。'}),
   inactive:pick({tr:'Hizmet etkin olmadığı için terminal ve dosyalar kullanılamıyor.',en:'Terminal and files are unavailable because the service is not active.',de:'Terminal und Dateien sind nicht verfügbar, da der Dienst nicht aktiv ist.',fr:'Le terminal et les fichiers sont indisponibles car le service n’est pas actif.',zh:'服务未处于活动状态，终端和文件不可用。'}),
   notRunning:pick({tr:'Terminal ve dosyalar yalnız çalışan (Canlı) uygulamalarda kullanılabilir.',en:'Terminal and files are only available while the app is running (Live).',de:'Terminal und Dateien sind nur verfügbar, solange die App läuft (Live).',fr:'Le terminal et les fichiers ne sont disponibles que lorsque l’application est en cours d’exécution (En ligne).',zh:'仅当应用正在运行（在线）时才可使用终端和文件。'}),
  },
  parent:pick({tr:'Üst klasör',en:'Parent folder',de:'Übergeordneter Ordner',fr:'Dossier parent',zh:'上级目录'}),
 };
 const report=(caught:unknown)=>{const code=(caught as HostingApiError)?.code;if(code==='WORKSPACE_SESSION_EXPIRED'||code==='ACCOUNT_REAUTH_REQUIRED'){setGrant(null);setError(copy.expired);}else if(code==='WORKSPACE_UNAVAILABLE')setError(copy.unavailable.broker);else setError(copy.failed);};
 async function action<T=Record<string,unknown>>(name:string,payload:Record<string,unknown>={}){if(!grant||grant.expires<=Date.now())throw {code:'WORKSPACE_SESSION_EXPIRED'};return api.workspaceAction<T>(deployment.id,grant.token,name,payload);}
 useEffect(()=>{
  if(!grant)return;
  const timeout=setTimeout(()=>{setGrant(null);setError(copy.expired);},Math.max(0,grant.expires-Date.now()));
  return()=>clearTimeout(timeout);
 },[grant]);
 useEffect(()=>{if(!available)setGrant(null);},[available]);
 useEffect(()=>{
  if(!connected||tab!=='terminal'||!terminalHost.current)return;
  let disposed=false,timer:ReturnType<typeof setTimeout>|undefined,inputTimer:ReturnType<typeof setTimeout>|undefined,resize:ResizeObserver|undefined,cursor=0,pending='';
  let localSession:string|null=null,term:Terminal|null=null;
  const token=grant!.token;
  const send=async(name:string,payload:Record<string,unknown>={})=>api.workspaceAction<any>(deployment.id,token,name,payload);
  const poll=async()=>{
   if(disposed||!localSession)return;
   try{const result=await send('terminalRead',{session:localSession,cursor});if(disposed)return;cursor=result.cursor;term?.write(fromBase64(result.data));if(result.exited){term?.writeln('\r\n'+copy.expired);return;}}
   catch(e){if(!disposed)report(e);return;}
   if(!disposed)timer=setTimeout(poll,700);
  };
  void (async()=>{
   try{
    const [{Terminal},{FitAddon}]=await Promise.all([import('@xterm/xterm'),import('@xterm/addon-fit')]);if(disposed)return;
    term=new Terminal({cursorBlink:true,fontSize:13,scrollback:2000,convertEol:false,theme:{background:'#06080b',foreground:'#d7dde3',cursor:'#c6f35c',green:'#c6f35c',brightGreen:'#c6f35c',blue:'#4d9bff',brightBlue:'#4d9bff',red:'#f87171',brightRed:'#f87171'}});terminal.current=term;
    const fit=new FitAddon();term.loadAddon(fit);term.open(terminalHost.current!);fit.fit();
    const result=await send('terminalOpen');localSession=result.session;session.current=localSession;
    if(disposed){await send('terminalClose',{session:localSession});return;}
    const queueInput=createTerminalInputQueue(data=>send('terminalWrite',{session:localSession,data}),()=>!disposed);
    term.onData(data=>{pending+=data;if(!inputTimer)inputTimer=setTimeout(()=>{const data=pending;pending='';inputTimer=undefined;void queueInput(data).catch(report);},60);});
    let resizeTimer:ReturnType<typeof setTimeout>|undefined;
    resize=new ResizeObserver(()=>{if(resizeTimer)clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{if(disposed)return;fit.fit();void send('terminalResize',{session:localSession,rows:Math.min(200,Math.max(2,term!.rows)),cols:Math.min(400,Math.max(10,term!.cols))}).catch(report);},150);});resize.observe(terminalHost.current!);term.focus();void poll();
   }catch(e){if(!disposed)report(e);}
  })();
  return()=>{disposed=true;if(timer)clearTimeout(timer);if(inputTimer)clearTimeout(inputTimer);resize?.disconnect();term?.dispose();terminal.current=null;if(localSession)void send('terminalClose',{session:localSession}).catch(()=>{});session.current=null;};
 },[grant?.token,tab,available,deployment.id]);
 const refresh=async(next=path)=>{setBusy(true);setError('');try{setListing(await action<Listing>('list',{path:next}));setPath(next);}catch(e){report(e);}finally{setBusy(false);}};
 useEffect(()=>{if(connected&&tab==='files')void refresh('.');},[grant?.token,tab]);
 const join=(name:string)=>path==='.'?name:`${path}/${name}`;
 const upload=async(file:File)=>{if(file.size>5*1024*1024){setError('5 MB '+pick({tr:'dosya sınırı aşıldı.',en:'file limit exceeded.',de:'Dateigrenze überschritten.',fr:'limite dépassée.',zh:'文件超限。'}));return;}setBusy(true);setError('');try{await action('upload',{path:join(file.name),data:bytesToBase64(new Uint8Array(await file.arrayBuffer()))});await refresh();}catch(e){report(e);}finally{setBusy(false);}};
 return <Card className="min-w-0 p-5 sm:p-6" data-testid="container-workspace">
  <div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="flex items-center gap-2 text-sm font-semibold"><TerminalSquare size={17}/>{copy.title}</h3><p className="mt-2 max-w-3xl text-xs leading-relaxed text-panel-muted">{copy.lead}</p></div>
  {connected?<button type="button" onClick={()=>{setGrant(null);setListing(null);}} className="inline-flex items-center gap-2 rounded-full border border-panel-border px-4 py-2 text-xs"><X size={14}/>{copy.close}</button>:<button type="button" disabled={!available} onClick={()=>{setError('');setAuthorize(true);}} className="nv-btn nv-btn-ghost panel-btn-sm disabled:opacity-50">{copy.connect}</button>}</div>
  {!connected&&unavailableKey&&<p data-testid="workspace-unavailable" className="mt-3 text-xs leading-relaxed text-panel-muted">{copy.unavailable[unavailableKey]}</p>}
  {error&&<p role="alert" className="mt-3 text-sm text-danger">{error}</p>}
  {connected&&<><div className="my-4 flex gap-2">{(['terminal','files'] as const).map(value=><button key={value} type="button" aria-pressed={tab===value} onClick={()=>setTab(value)} className={`rounded-full border px-4 py-2 text-xs ${tab===value?'border-accent text-accent':'border-panel-border text-panel-muted'}`}>{value==='terminal'?copy.terminal:copy.files}</button>)}</div>
  {tab==='terminal'?<div ref={terminalHost} className="h-[360px] min-w-0 overflow-hidden panel-terminal rounded-xl p-2" aria-label={copy.terminal}/>:<div className="space-y-3">
   <div className="flex flex-wrap items-center gap-2"><span className="mr-auto max-w-full truncate font-mono text-xs" title={listing?.root}>{path==='.'?'/':`/${path}`}</span>
   <button type="button" disabled={busy||path==='.'} onClick={()=>void refresh(path.includes('/')?path.split('/').slice(0,-1).join('/')||'.':'.')} className="rounded-full border border-panel-border px-3 py-2 text-xs">{copy.parent}</button>
   <button type="button" disabled={busy} onClick={()=>void (async()=>{const name=await promptAction(copy.mkdir);if(!name)return;setBusy(true);try{await action('mkdir',{path:join(name)});await refresh();}catch(e){report(e);}finally{setBusy(false);}})()} className="inline-flex items-center gap-1 rounded-full border border-panel-border px-3 py-2 text-xs"><FolderPlus size={13}/>{copy.mkdir}</button>
   <button type="button" disabled={busy} onClick={()=>fileInput.current?.click()} className="inline-flex items-center gap-1 rounded-full border border-panel-border px-3 py-2 text-xs"><FileUp size={13}/>{copy.upload}</button>
   <input ref={fileInput} type="file" className="hidden" aria-label={copy.upload} onChange={e=>{const f=e.target.files?.[0];e.target.value='';if(f)void upload(f);}}/></div>
   {busy&&<LoaderCircle size={18} className="motion-safe:animate-spin"/>}
   <ul className="max-h-96 divide-y divide-panel-border overflow-auto rounded-xl border border-panel-border">{listing?.entries.map(entry=><li key={entry.name} className="flex min-w-0 items-center gap-3 px-3 py-2 text-xs">
    {entry.kind==='directory'?<button type="button" disabled={busy} className="flex min-w-0 flex-1 items-center gap-2 text-left" onClick={()=>void refresh(join(entry.name))}><Folder size={14}/><span className="truncate">{entry.name}</span></button>:<span className="min-w-0 flex-1 truncate font-mono">{entry.name}</span>}
    <span className="shrink-0 text-panel-muted">{entry.kind==='file'?`${Math.ceil(entry.size/1024)} KB`:''}</span>
    {entry.kind==='file'&&<><button type="button" aria-label={`${copy.files}: ${entry.name}`} disabled={busy||entry.size>5*1024*1024} title={pick({tr:'İndir',en:'Download',de:'Herunterladen',fr:'Télécharger',zh:'下载'})} onClick={()=>void (async()=>{setBusy(true);try{const result=await action<{data:string;name:string}>('download',{path:join(entry.name)});const url=URL.createObjectURL(new Blob([fromBase64(result.data)],{type:'application/octet-stream'}));const a=document.createElement('a');a.href=url;a.download=result.name;a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);}catch(e){report(e);}finally{setBusy(false);}})()} className="rounded-lg p-2 hover:bg-panel-hover"><Download size={14}/></button>
    <button type="button" disabled={busy} aria-label={pick({tr:'Sil',en:'Delete',de:'Löschen',fr:'Supprimer',zh:'删除'})+`: ${entry.name}`} onClick={()=>void(async()=>{if(!await confirmAction(pick({tr:`${entry.name} dosyası silinsin mi?`,en:`Delete ${entry.name}?`,de:`${entry.name} löschen?`,fr:`Supprimer ${entry.name} ?`,zh:`删除 ${entry.name}？`})))return;setBusy(true);try{await action('delete',{path:join(entry.name)});await refresh();}catch(e){report(e);}finally{setBusy(false);}})()} className="rounded-lg p-2 text-danger hover:bg-panel-hover"><Trash2 size={14}/></button></>}
   </li>)}</ul><p className="text-xs text-panel-muted">{pick({tr:'Yükleme/indirme sınırı: 5 MB. Mevcut dosyaların üzerine yazılmaz.',en:'Upload/download limit: 5 MB. Existing files are not overwritten.',de:'Upload/Download: maximal 5 MB. Vorhandene Dateien werden nicht überschrieben.',fr:'Limite : 5 Mo. Les fichiers existants ne sont pas remplacés.',zh:'上传/下载上限：5 MB。不覆盖已有文件。'})}</p>
  </div>}</>}
  {authorize&&createPortal(<DatabaseReauthDialog intent={databaseReauthIntent.workspace(deployment.id)} purpose="security" onClose={()=>setAuthorize(false)} onAuthorized={async token=>{const result=await api.workspaceAuthorize(deployment.id,token);setGrant({token:result.token,expires:Date.now()+result.expiresInSeconds*1000});}}/>,document.body)}
 </Card>;
}
