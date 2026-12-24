import {useEffect,useState} from 'react';
import {Copy,Network} from 'lucide-react';
import {api,HostingApiError,type PublicPortProtocol} from '../../api/client';
import {useApi} from '../../api/use-api';
import {usePreferences} from '../../i18n/context';
import {Card} from '../ui';
import {internalMode} from '../../lib/internal-mode';
import {UpgradeLink} from '../upgrade-link';

// Genel IP'de ayrılmış TCP/UDP port yuvası. Trafik host'ta DNAT ile konteynere
// iletilir; uygulama istemcinin gerçek IP'sini bağlantının kaynak adresinde görür.
const copy={
 tr:{title:'Doğrudan port (gerçek IP)',lead:'Minecraft, oyun sunucusu veya HTTP dışı servisler için genel bir port al. Uygulaman bağlanan istemcinin gerçek IP adresini doğrudan görür; header okumana gerek yok.',none:'Port yuvası yok',address:'Bağlantı adresi',target:'Uygulamanın dinlediği port',protocol:'Protokol',assign:'Port yuvası al',update:'Ayarları güncelle',release:'Port yuvasını bırak',releaseHint:'Bırakılan port 24 saat boyunca başka birine verilmez.',copied:'Kopyalandı',copy:'Adresi kopyala',ddos:'Bu port web DDoS korumasının arkasından geçmez; trafik doğrudan sunucuya gelir.',apply:'Kurallar en geç 15 saniye içinde uygulanır. Uygulama çalışmıyorsa port kapalı görünür.',both:'TCP ve UDP',errors:{PUBLIC_PORT_QUOTA:'Hesap başına en fazla 10 port yuvası alınabilir.',PUBLIC_PORT_POOL_EXHAUSTED:'Şu anda boş port yuvası yok. Lütfen destek ile görüşün.',PUBLIC_PORT_TARGET_INVALID:'Port 1 ile 65535 arasında olmalı.',PUBLIC_PORT_PRIVATE:'Özel erişimli uygulamaya port yuvası verilemez.',PUBLIC_PORT_UNSUPPORTED:'Bu kaynak türüne port yuvası verilemez.',SERVICE_SUSPENDED:'Hizmet etkin değil.',FAILED:'İşlem uygulanamadı. Lütfen yeniden deneyin.'}},
 en:{title:'Direct port (real IP)',lead:'Get a public port for Minecraft, game servers or non-HTTP services. Your app sees the connecting client’s real IP address directly; no header parsing needed.',none:'No port slot',address:'Connection address',target:'Port your app listens on',protocol:'Protocol',assign:'Get a port slot',update:'Update settings',release:'Release port slot',releaseHint:'A released port is not given to anyone else for 24 hours.',copied:'Copied',copy:'Copy address',ddos:'This port does not go through web DDoS protection; traffic reaches the server directly.',apply:'Rules apply within 15 seconds. If the app is not running the port appears closed.',both:'TCP and UDP',errors:{PUBLIC_PORT_QUOTA:'Up to 10 port slots per account.',PUBLIC_PORT_POOL_EXHAUSTED:'No free port slots right now. Please contact support.',PUBLIC_PORT_TARGET_INVALID:'Port must be between 1 and 65535.',PUBLIC_PORT_PRIVATE:'Private apps cannot get a port slot.',PUBLIC_PORT_UNSUPPORTED:'This resource type cannot get a port slot.',SERVICE_SUSPENDED:'The service is not active.',FAILED:'Could not apply the change. Please try again.'}},
 de:{title:'Direkter Port (echte IP)',lead:'Öffentlichen Port für Minecraft, Spieleserver oder Nicht-HTTP-Dienste erhalten. Ihre App sieht die echte IP des Clients direkt; kein Header-Parsing nötig.',none:'Kein Port-Slot',address:'Verbindungsadresse',target:'Port, auf dem Ihre App lauscht',protocol:'Protokoll',assign:'Port-Slot anfordern',update:'Einstellungen aktualisieren',release:'Port-Slot freigeben',releaseHint:'Ein freigegebener Port wird 24 Stunden lang nicht neu vergeben.',copied:'Kopiert',copy:'Adresse kopieren',ddos:'Dieser Port läuft nicht über den Web-DDoS-Schutz; der Verkehr erreicht den Server direkt.',apply:'Regeln greifen innerhalb von 15 Sekunden. Läuft die App nicht, erscheint der Port geschlossen.',both:'TCP und UDP',errors:{PUBLIC_PORT_QUOTA:'Höchstens 10 Port-Slots pro Konto.',PUBLIC_PORT_POOL_EXHAUSTED:'Derzeit keine freien Port-Slots. Bitte Support kontaktieren.',PUBLIC_PORT_TARGET_INVALID:'Port muss zwischen 1 und 65535 liegen.',PUBLIC_PORT_PRIVATE:'Private Apps erhalten keinen Port-Slot.',PUBLIC_PORT_UNSUPPORTED:'Dieser Ressourcentyp erhält keinen Port-Slot.',SERVICE_SUSPENDED:'Der Dienst ist nicht aktiv.',FAILED:'Änderung fehlgeschlagen. Bitte erneut versuchen.'}},
 fr:{title:'Port direct (IP réelle)',lead:'Obtenez un port public pour Minecraft, un serveur de jeu ou un service non HTTP. Votre application voit directement l’IP réelle du client ; aucun en-tête à analyser.',none:'Aucun port attribué',address:'Adresse de connexion',target:'Port écouté par votre application',protocol:'Protocole',assign:'Obtenir un port',update:'Mettre à jour',release:'Libérer le port',releaseHint:'Un port libéré n’est réattribué à personne pendant 24 heures.',copied:'Copié',copy:'Copier l’adresse',ddos:'Ce port ne passe pas par la protection DDoS web ; le trafic arrive directement sur le serveur.',apply:'Les règles s’appliquent sous 15 secondes. Si l’application est arrêtée, le port apparaît fermé.',both:'TCP et UDP',errors:{PUBLIC_PORT_QUOTA:'10 ports au maximum par compte.',PUBLIC_PORT_POOL_EXHAUSTED:'Aucun port libre pour le moment. Contactez le support.',PUBLIC_PORT_TARGET_INVALID:'Le port doit être compris entre 1 et 65535.',PUBLIC_PORT_PRIVATE:'Une application privée ne peut pas obtenir de port.',PUBLIC_PORT_UNSUPPORTED:'Ce type de ressource ne peut pas obtenir de port.',SERVICE_SUSPENDED:'Le service n’est pas actif.',FAILED:'Échec de la modification. Réessayez.'}},
 zh:{title:'直连端口（真实 IP）',lead:'为 Minecraft、游戏服务器或非 HTTP 服务获取公网端口。应用可直接看到连接客户端的真实 IP，无需解析请求头。',none:'暂无端口',address:'连接地址',target:'应用监听的端口',protocol:'协议',assign:'获取端口',update:'更新设置',release:'释放端口',releaseHint:'释放的端口在 24 小时内不会分配给他人。',copied:'已复制',copy:'复制地址',ddos:'此端口不经过网站 DDoS 防护，流量直接到达服务器。',apply:'规则将在 15 秒内生效。应用未运行时端口显示为关闭。',both:'TCP 和 UDP',errors:{PUBLIC_PORT_QUOTA:'每个账户最多 10 个端口。',PUBLIC_PORT_POOL_EXHAUSTED:'当前没有可用端口，请联系支持。',PUBLIC_PORT_TARGET_INVALID:'端口必须在 1 到 65535 之间。',PUBLIC_PORT_PRIVATE:'私有应用无法获取端口。',PUBLIC_PORT_UNSUPPORTED:'此资源类型无法获取端口。',SERVICE_SUSPENDED:'服务未激活。',FAILED:'无法应用更改，请重试。'}}
};

export default function PublicPort({deploymentId,defaultPort,disabled,locked}:{deploymentId:string;defaultPort?:number|null;disabled?:boolean;locked?:boolean}){
 const {lang,t}=usePreferences(),c=copy[lang];
 // API varsayılan olarak kapalı (PUBLIC_PORTS_ENABLED). Kapalıyken yalnız mevcut
 // bir yuvayı bırakmak için kart görünür; yeni yuva alınamaz.
 const state=useApi(()=>api.deploymentPublicPort(deploymentId),[deploymentId]);
 const slot=state.data?.publicPort;
 const available=state.data?.available===true;
 const [target,setTarget]=useState(String(defaultPort||25565)),[protocol,setProtocol]=useState<PublicPortProtocol>('TCP');
 const [busy,setBusy]=useState(false),[failed,setFailed]=useState<string|null>(null),[copied,setCopied]=useState(false);
 useEffect(()=>{if(slot){setTarget(String(slot.targetPort));setProtocol(slot.protocol)}},[slot?.targetPort,slot?.protocol]);
 const targetNumber=Number(target),targetValid=/^\d{1,5}$/.test(target)&&targetNumber>=1&&targetNumber<=65535;
 const run=async(action:()=>Promise<unknown>)=>{setBusy(true);setFailed(null);try{await action();await state.refresh()}catch(error){const code=error instanceof HostingApiError?error.code??'FAILED':'FAILED';setFailed(code in c.errors||code==='PUBLIC_PORT_FREE_FORBIDDEN'?code:'FAILED')}finally{setBusy(false)}};
 const shown=slot?.address??(slot?`:${slot.publicPort}`:'');
 if(state.loading&&!state.data)return null;
 if(state.error||(!available&&!slot))return null;
 const releaseButton=(<button type="button" disabled={busy} onClick={()=>{if(window.confirm(`${c.release}? ${c.releaseHint}`))void run(()=>api.releaseDeploymentPublicPort(deploymentId))}} className="nv-btn nv-btn-ghost panel-btn-sm">{c.release}</button>);
 return (
  <Card className="p-4 sm:p-5">
   <div className="flex items-center gap-2">
    <Network size={16} className="shrink-0 text-accent" aria-hidden="true" />
    <h2 className="text-sm font-medium text-fg">{c.title}</h2>
   </div>
   <p className="mt-1 text-xs leading-relaxed text-panel-muted">{c.lead}</p>
   <>
     {slot ? (
      <div className="mt-3 rounded-xl border border-panel-border p-3">
       <p className="panel-eyebrow">{c.address}</p>
       <div className="mt-1.5 flex flex-wrap items-center gap-2">
        <code className="break-all font-mono text-sm font-medium tabular-nums text-fg">{shown}</code>
        <span data-tone="blue" className="status-pill font-mono tabular-nums">{slot.protocol==='TCP_UDP'?c.both:slot.protocol} → {slot.targetPort}</span>
        {slot.address && <button type="button" onClick={async()=>{await navigator.clipboard.writeText(slot.address!);setCopied(true);setTimeout(()=>setCopied(false),1500)}} className="nv-btn nv-btn-ghost panel-btn-sm inline-flex items-center gap-1.5" aria-label={c.copy}><Copy size={12} aria-hidden="true" />{copied?c.copied:c.copy}</button>}
       </div>
      </div>
     ) : !locked && <p role="status" className="mt-2 text-sm text-panel-muted">{c.none}</p>}
     {!internalMode && locked && !slot && <div className="mt-3"><p className="text-sm text-panel-muted">{t('err.publicPortFree')}</p><UpgradeLink className="nv-btn nv-btn-ghost panel-btn-sm mt-3 inline-flex">{t('dp.domainCard.upgrade')}</UpgradeLink></div>}
     {available && !locked && <form noValidate className="mt-3 grid gap-3 sm:grid-cols-2" onSubmit={event=>{event.preventDefault();if(!targetValid){setFailed('PUBLIC_PORT_TARGET_INVALID');return}void run(()=>api.assignDeploymentPublicPort(deploymentId,{targetPort:targetNumber,protocol}))}}>
      <label className="panel-eyebrow">{c.target}
       <input inputMode="numeric" value={target} onChange={event=>setTarget(event.target.value.trim())} className="mt-1.5 w-full px-3 py-2 font-mono text-sm normal-case tracking-normal tabular-nums text-fg focus:border-accent" aria-invalid={!targetValid} />
      </label>
      <label className="panel-eyebrow">{c.protocol}
       <select value={protocol} onChange={event=>setProtocol(event.target.value as PublicPortProtocol)} className="mt-1.5 w-full px-3 py-2 font-mono text-sm normal-case tracking-normal text-fg focus:border-accent">
        <option value="TCP">TCP</option><option value="UDP">UDP</option><option value="TCP_UDP">{c.both}</option>
       </select>
      </label>
      <div className="flex flex-wrap gap-2 sm:col-span-2">
       <button type="submit" disabled={busy||disabled||!targetValid} className="nv-btn nv-btn-ghost panel-btn-sm">{slot?c.update:c.assign}</button>
       {slot && releaseButton}
      </div>
     </form>}
     {(!available || locked) && slot && <div className="mt-3">{releaseButton}</div>}
     {(!locked || slot) && <p className="mt-3 text-xs leading-relaxed text-panel-muted">{c.apply} {c.ddos}{slot?` ${c.releaseHint}`:''}</p>}
    </>
   {failed && <p role="alert" className="mt-3 text-sm text-danger">{!internalMode&&failed==='PUBLIC_PORT_FREE_FORBIDDEN'?t('err.publicPortFree'):c.errors[failed as keyof typeof c.errors]??c.errors.FAILED}</p>}
  </Card>
 );
}
