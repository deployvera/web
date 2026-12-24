import {PreviewCredentials,previewCredentialIssue,usePreviewCopy} from './preview-credentials';
import {useEffect,useState} from 'react';
import {LockKeyhole,ShieldCheck} from 'lucide-react';
import {api,HostingApiError} from '../../api/client';
import {useApi,usePolling} from '../../api/use-api';
import {usePreferences} from '../../i18n/context';
import {Card} from '../ui';
import {internalMode} from '../../lib/internal-mode';
import {UpgradeLink} from '../upgrade-link';
import {DatabaseReauthDialog} from '../databases/database-reauth';
const copy={
 tr:{title:'Projeye giriş şifresi',lead:'Müşterinle paylaşacağın önizlemeyi kullanıcı adı ve şifreyle koru.',user:'Ziyaretçi kullanıcı adı',password:'Yeni ziyaretçi şifresi',hint:'En az 12 karakter. Değişiklik uygulamayı yeniden başlatır ve bu projenin bağlı alan adlarına uygulanır.',save:'Şifreyi kaydet ve uygula',remove:'Şifre korumasını kaldır',protected:'Şifre isteği doğrulandı',pending:'Şifre uygulanıyor; henüz doğrulanmadı',removing:'Şifre kaldırılıyor',off:'Şifre koruması kapalı',unsupported:'Bu seçenek HTTPS kullanan tek uygulamalı projelerde kullanılabilir. Çok servisli Compose projeleri henüz desteklenmiyor.',failed:'İşlem uygulanamadı. Bilgileri kontrol edip yeniden deneyin.',generate:'Şifre oluştur'},
 en:{title:'Project access password',lead:'Protect a client preview with a visitor username and password.',user:'Visitor username',password:'New visitor password',hint:'At least 12 characters. Applying restarts the application and covers its attached domains.',save:'Save and apply password',remove:'Remove password protection',protected:'Password challenge verified',pending:'Applying; protection not verified yet',removing:'Removing protection',off:'Password protection off',unsupported:'Available for single applications using HTTPS. Multi-service Compose projects are not supported yet.',failed:'Could not apply the change. Check the details and try again.',generate:'Generate password'},
 de:{title:'Projekt-Zugangspasswort',lead:'Eine Kundenvorschau mit Benutzername und Passwort schützen.',user:'Besucher-Benutzername',password:'Neues Besucher-Passwort',hint:'Mindestens 12 Zeichen. Die Anwendung wird neu gestartet; alle verbundenen Domains sind eingeschlossen.',save:'Passwort speichern und anwenden',remove:'Passwortschutz entfernen',protected:'Passwortabfrage bestätigt',pending:'Wird angewendet; noch nicht bestätigt',removing:'Schutz wird entfernt',off:'Passwortschutz aus',unsupported:'Für einzelne HTTPS-Anwendungen verfügbar. Compose-Projekte mit mehreren Diensten werden noch nicht unterstützt.',failed:'Änderung fehlgeschlagen. Angaben prüfen und erneut versuchen.',generate:'Passwort erzeugen'},
 fr:{title:'Mot de passe du projet',lead:'Protégez un aperçu client par un identifiant et un mot de passe.',user:'Identifiant visiteur',password:'Nouveau mot de passe visiteur',hint:'Au moins 12 caractères. L’application redémarre et la protection couvre ses domaines liés.',save:'Enregistrer et appliquer',remove:'Retirer la protection',protected:'Demande de mot de passe vérifiée',pending:'Application en cours ; protection non vérifiée',removing:'Suppression de la protection',off:'Protection désactivée',unsupported:'Disponible pour les applications HTTPS uniques. Les projets Compose à plusieurs services ne sont pas encore pris en charge.',failed:'Échec de la modification. Vérifiez les informations et réessayez.',generate:'Générer un mot de passe'},
 zh:{title:'项目访问密码',lead:'使用访问用户名和密码保护客户预览。',user:'访问用户名',password:'新的访问密码',hint:'至少12个字符。应用更改会重启应用，并保护其绑定的域名。',save:'保存并应用密码',remove:'移除密码保护',protected:'密码验证已确认',pending:'正在应用，保护尚未确认',removing:'正在移除保护',off:'密码保护已关闭',unsupported:'目前适用于使用 HTTPS 的单个应用，暂不支持多服务 Compose 项目。',failed:'无法应用更改，请检查信息后重试。',generate:'生成密码'}
};
export default function PreviewProtection({deploymentId,locked}:{deploymentId:string;locked?:boolean}){
 const {lang,t,pick}=usePreferences(),c=copy[lang];
 const policy=usePreviewCopy();
 const state=useApi(()=>api.deploymentPreviewAuth(deploymentId).then(r=>r.previewAuth),[deploymentId]);
 const [username,setUsername]=useState('preview'),[password,setPassword]=useState(''),[auth,setAuth]=useState<'save'|'remove'|null>(null),[busy,setBusy]=useState(false),[failed,setFailed]=useState<string|null>(null);
 useEffect(()=>{if(state.data?.username)setUsername(state.data.username)},[state.data?.username]);
 const pending=Boolean(state.data?.configured&&state.data.liveProtected!==true||!state.data?.configured&&state.data?.liveProtected===true);
 usePolling(()=>void state.refresh(),15000,pending);
 const save=async(token:string)=>{setBusy(true);setFailed(null);try{await api.setDeploymentPreviewAuth(deploymentId,{enabled:auth==='save',username,password},token);setPassword('');setAuth(null);await state.refresh()}catch(error){setFailed(error instanceof HostingApiError?error.code??'FAILED':'FAILED');if(error instanceof HostingApiError&&error.code==='BUILD_BUSY')await state.refresh();throw error}finally{setBusy(false)}};
 const s=state.data;
 return (
  <Card className="p-4 sm:p-5">
   <div className="flex items-center gap-2">
    <LockKeyhole size={16} className="shrink-0 text-accent" aria-hidden="true" />
    <h2 className="text-sm font-semibold text-fg">{c.title}</h2>
   </div>
   {state.loading && !s ? <p className="mt-2 text-sm text-panel-muted">{t('common.loading')}</p>
    : state.error ? <p role="alert" className="mt-2 text-sm text-warning">{c.failed}</p>
    : s && !s.supported ? <p className="mt-2 text-sm leading-relaxed text-panel-muted">{c.unsupported}</p>
    : s && <>
     <p role="status" className={`mt-2 flex items-center gap-2 text-sm ${pending ? 'text-warning' : s.configured ? 'text-accent' : 'text-panel-muted'}`}>
      <ShieldCheck size={15} className="shrink-0" aria-hidden="true" />
      {s.configured ? (s.liveProtected === true ? c.protected : c.pending) : (s.liveProtected === true ? c.removing : c.off)}
     </p>
     {!internalMode && locked ? <div className="mt-2">
      <p className="text-sm text-panel-muted">{t('err.previewAuthFree')}</p>
      <div className="mt-3 flex flex-wrap gap-2">
       <UpgradeLink className="nv-btn nv-btn-ghost panel-btn-sm inline-flex">{t('dp.domainCard.upgrade')}</UpgradeLink>
       {s.configured && <button type="button" disabled={busy} onClick={() => setAuth('remove')} className="rounded-lg border border-panel-border px-4 py-2.5 text-sm text-fg">{c.remove}</button>}
      </div>
     </div> : <details className="mt-2 border-t border-panel-border pt-1">
      <summary className="cursor-pointer rounded-lg py-2.5 text-sm font-medium text-fg focus-visible:outline focus-visible:outline-accent">
       {pick({tr:'Şifre ayarları',en:'Password settings',de:'Passworteinstellungen',fr:'Paramètres du mot de passe',zh:'密码设置'})}
      </summary>
      <form noValidate className="mt-2 space-y-3" onSubmit={event => {
       event.preventDefault();
       if (previewCredentialIssue(username, password)) {
        setFailed('PREVIEW_AUTH_INVALID');
        return;
       }
       setAuth('save');
      }}>
       <p className="text-sm text-panel-muted">{c.lead}</p>
       <PreviewCredentials username={username} password={password} onUsername={setUsername} onPassword={setPassword} />
       <p className="text-xs leading-relaxed text-panel-muted">{policy.restart}</p>
       <div className="flex flex-wrap gap-2">
        <button type="submit" disabled={busy || Boolean(previewCredentialIssue(username, password))} className="nv-btn nv-btn-ghost panel-btn-sm disabled:opacity-40">{c.save}</button>
        {s.configured && <button type="button" disabled={busy} onClick={() => setAuth('remove')} className="rounded-lg border border-panel-border px-4 py-2.5 text-sm text-fg">{c.remove}</button>}
       </div>
      </form>
     </details>}
    </>}
   {failed && <p role="alert" className="mt-3 text-sm text-warning">{failed === 'BUILD_BUSY' ? policy.busy : failed === 'PREVIEW_AUTH_INVALID' ? policy.invalid : !internalMode && failed === 'PREVIEW_AUTH_FREE_FORBIDDEN' ? t('err.previewAuthFree') : c.failed}</p>}
   {auth && <DatabaseReauthDialog purpose="security" intent={{method:'PATCH',path:`/deployments/${deploymentId}/preview-auth`}} onAuthorized={save} onClose={() => setAuth(null)} />}
  </Card>
 );
}
