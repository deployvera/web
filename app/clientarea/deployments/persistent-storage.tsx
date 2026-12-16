import {useEffect,useState} from 'react';
import {HardDrive} from 'lucide-react';
import {api,HostingApiError} from '../../api/client';
import {useApi} from '../../api/use-api';
import {usePreferences} from '../../i18n/context';
import {Card} from '../ui';

// Tek bir kalıcı klasör (Docker volume): yeniden dağıtımda ve yeniden başlatmada dosyalar korunur.
// Değişiklik bir sonraki dağıtımda uygulanır; kaldırmak klasördeki dosyaları siler.
const copy={
 tr:{title:'Kalıcı depolama',lead:'Bu klasördeki dosyalar yeniden dağıtımda ve yeniden başlatmada silinmez. Uygulamanın geri kalan dosya sistemi geçicidir.',path:'Klasör yolu',none:'Kalıcı depolama kapalı.',active:'Bağlı klasör',enable:'Etkinleştir',update:'Yolu değiştir',remove:'Kaldır',removeAsk:'Kalıcı depolama kaldırılsın mı? Klasördeki tüm dosyalar silinir.',redeploy:'Değişiklik bir sonraki dağıtımda uygulanır. Dağıtımı yenilemek için "Yeniden dağıt" düğmesine basın.',quota:'Dosyalar hizmetinizin disk kotasına dahildir.',errors:{FAILED:'İşlem tamamlanamadı. Daha sonra tekrar deneyin.',STORAGE_PATH_INVALID:'Yol / ile başlamalı; harf, rakam, nokta, tire ve alt çizgi içermeli (ör. /app/data).',STORAGE_PATH_FORBIDDEN:'Bu sistem veya uygulama klasörüdür. /app/data gibi bir alt klasör seçin.',STORAGE_UNSUPPORTED:'Bu kaynakta kalıcı depolama kullanılamıyor.',STORAGE_UNAVAILABLE:'Kalıcı depolama şu an kapalı.',SERVICE_SUSPENDED:'Hizmet etkin değil.'}},
 en:{title:'Persistent storage',lead:'Files in this folder survive redeploys and restarts. The rest of the app’s file system is temporary.',path:'Folder path',none:'Persistent storage is off.',active:'Mounted folder',enable:'Enable',update:'Change path',remove:'Remove',removeAsk:'Remove persistent storage? All files in the folder will be deleted.',redeploy:'The change applies on the next deploy. Press “Redeploy” to apply it now.',quota:'Files count toward your service’s disk quota.',errors:{FAILED:'Could not complete the action. Try again later.',STORAGE_PATH_INVALID:'The path must start with / and use letters, digits, dots, dashes and underscores (e.g. /app/data).',STORAGE_PATH_FORBIDDEN:'This is a system or app folder. Pick a subfolder such as /app/data.',STORAGE_UNSUPPORTED:'Persistent storage is not available for this resource.',STORAGE_UNAVAILABLE:'Persistent storage is currently off.',SERVICE_SUSPENDED:'The service is not active.'}},
 de:{title:'Dauerhafter Speicher',lead:'Dateien in diesem Ordner bleiben bei Redeploys und Neustarts erhalten. Das übrige Dateisystem der App ist temporär.',path:'Ordnerpfad',none:'Dauerhafter Speicher ist aus.',active:'Eingebundener Ordner',enable:'Aktivieren',update:'Pfad ändern',remove:'Entfernen',removeAsk:'Dauerhaften Speicher entfernen? Alle Dateien im Ordner werden gelöscht.',redeploy:'Die Änderung gilt ab dem nächsten Deploy. Mit „Erneut bereitstellen“ übernehmen Sie sie sofort.',quota:'Dateien zählen zum Speicherkontingent Ihres Dienstes.',errors:{FAILED:'Aktion fehlgeschlagen. Bitte später erneut versuchen.',STORAGE_PATH_INVALID:'Der Pfad muss mit / beginnen und Buchstaben, Ziffern, Punkte, Bindestriche und Unterstriche enthalten (z. B. /app/data).',STORAGE_PATH_FORBIDDEN:'Das ist ein System- oder App-Ordner. Wählen Sie einen Unterordner wie /app/data.',STORAGE_UNSUPPORTED:'Für diese Ressource ist kein dauerhafter Speicher verfügbar.',STORAGE_UNAVAILABLE:'Dauerhafter Speicher ist derzeit aus.',SERVICE_SUSPENDED:'Der Dienst ist nicht aktiv.'}},
 fr:{title:'Stockage persistant',lead:'Les fichiers de ce dossier survivent aux redéploiements et aux redémarrages. Le reste du système de fichiers de l’application est temporaire.',path:'Chemin du dossier',none:'Le stockage persistant est désactivé.',active:'Dossier monté',enable:'Activer',update:'Changer le chemin',remove:'Supprimer',removeAsk:'Supprimer le stockage persistant ? Tous les fichiers du dossier seront effacés.',redeploy:'La modification s’applique au prochain déploiement. Cliquez sur « Redéployer » pour l’appliquer maintenant.',quota:'Les fichiers comptent dans le quota de disque de votre service.',errors:{FAILED:'Action impossible. Réessayez plus tard.',STORAGE_PATH_INVALID:'Le chemin doit commencer par / et contenir lettres, chiffres, points, tirets et underscores (ex. /app/data).',STORAGE_PATH_FORBIDDEN:'Il s’agit d’un dossier système ou de l’application. Choisissez un sous-dossier comme /app/data.',STORAGE_UNSUPPORTED:'Le stockage persistant n’est pas disponible pour cette ressource.',STORAGE_UNAVAILABLE:'Le stockage persistant est actuellement désactivé.',SERVICE_SUSPENDED:'Le service n’est pas actif.'}},
 zh:{title:'持久化存储',lead:'此文件夹中的文件在重新部署和重启后仍会保留。应用的其余文件系统是临时的。',path:'文件夹路径',none:'持久化存储未开启。',active:'已挂载的文件夹',enable:'启用',update:'更改路径',remove:'移除',removeAsk:'确定移除持久化存储吗？文件夹中的所有文件都会被删除。',redeploy:'更改将在下次部署时生效。点击“重新部署”即可立即应用。',quota:'文件计入您服务的磁盘配额。',errors:{FAILED:'操作失败，请稍后再试。',STORAGE_PATH_INVALID:'路径必须以 / 开头，只能包含字母、数字、点、短横线和下划线（如 /app/data）。',STORAGE_PATH_FORBIDDEN:'这是系统或应用目录，请选择 /app/data 这样的子目录。',STORAGE_UNSUPPORTED:'此资源不支持持久化存储。',STORAGE_UNAVAILABLE:'持久化存储当前已关闭。',SERVICE_SUSPENDED:'服务未处于活动状态。'}},
};

export default function PersistentStorage({deploymentId,disabled}:{deploymentId:string;disabled?:boolean}){
 const {lang}=usePreferences(),c=copy[lang];
 const state=useApi(()=>api.deploymentStorage(deploymentId),[deploymentId]);
 const storage=state.data?.storage;
 const [path,setPath]=useState(''),[busy,setBusy]=useState(false),[failed,setFailed]=useState<string|null>(null),[pending,setPending]=useState(false);
 useEffect(()=>{if(storage)setPath(storage.mountPath??storage.defaultMountPath)},[storage?.mountPath,storage?.defaultMountPath]);
 const run=async(action:()=>Promise<{storage:{needsRedeploy:boolean}}>)=>{setBusy(true);setFailed(null);try{const result=await action();setPending(result.storage.needsRedeploy);await state.refresh()}catch(error){setFailed(error instanceof HostingApiError?error.code??'FAILED':'FAILED')}finally{setBusy(false)}};
 if(state.loading&&!state.data)return null;
 if(state.error||!storage?.available)return null;
 return (
  <Card className="p-4 sm:p-5">
   <div className="flex items-center gap-2">
    <HardDrive size={16} className="shrink-0 text-accent" aria-hidden="true" />
    <h2 className="text-sm font-medium text-fg">{c.title}</h2>
   </div>
   <p className="mt-1 text-xs leading-relaxed text-panel-muted">{c.lead}</p>
   {storage.mountPath ? <p className="mt-3 text-sm text-fg">{c.active}: <code className="break-all font-mono font-medium">{storage.mountPath}</code></p> : <p role="status" className="mt-3 text-sm text-panel-muted">{c.none}</p>}
   <form noValidate className="mt-3 flex flex-wrap items-end gap-3" onSubmit={event=>{event.preventDefault();void run(()=>api.setDeploymentStorage(deploymentId,path.trim()))}}>
    <label className="panel-eyebrow min-w-[14rem] flex-1">{c.path}
     <input value={path} onChange={event=>setPath(event.target.value)} spellCheck={false} autoCapitalize="none" className="mt-1.5 w-full px-3 py-2 font-mono text-sm normal-case tracking-normal text-fg focus:border-accent" />
    </label>
    <button type="submit" disabled={busy||disabled||!path.trim()||path.trim().replace(/\/+$/,'')===storage.mountPath} className="nv-btn nv-btn-ghost panel-btn-sm">{storage.mountPath?c.update:c.enable}</button>
    {storage.mountPath && <button type="button" disabled={busy||disabled} onClick={()=>{if(window.confirm(c.removeAsk))void run(()=>api.removeDeploymentStorage(deploymentId))}} className="nv-btn nv-btn-ghost panel-btn-sm text-danger">{c.remove}</button>}
   </form>
   {pending && <p role="status" className="mt-3 text-sm text-fg">{c.redeploy}</p>}
   <p className="mt-3 text-xs leading-relaxed text-panel-muted">{c.quota}</p>
   {failed && <p role="alert" className="mt-3 text-sm text-danger">{c.errors[failed as keyof typeof c.errors]??c.errors.FAILED}</p>}
  </Card>
 );
}
