import {useState} from 'react';
import {usePreferences} from '../../i18n/context';
import {generatePreviewPassword} from './preview-password';
export function previewCredentialIssue(username:string,password:string){
 if(!/^[a-zA-Z0-9_.-]{3,40}$/.test(username))return 'username';
 if(password.length<12)return 'short';
 if(new TextEncoder().encode(password).length>72)return 'long';
 if(/[\x00-\x1f\x7f]/.test(password))return 'control';
 return null;
}
export function usePreviewCopy(){const {pick}=usePreferences();return {
 choice:pick({tr:'Kendi şifreni belirle veya güvenli bir şifre oluştur.',en:'Choose your own password or generate a secure one.',de:'Eigenes Passwort wählen oder ein sicheres erzeugen.',fr:'Choisissez votre mot de passe ou générez-en un.',zh:'自行设置密码或生成安全密码。'}),
 rules:pick({tr:'En az 12 karakter, en fazla 72 UTF-8 bayt. Türkçe harfler ve emojiler birden fazla bayt kullanabilir.',en:'At least 12 characters, up to 72 UTF-8 bytes. Accented letters and emoji can use multiple bytes.',de:'Mindestens 12 Zeichen, maximal 72 UTF-8-Bytes. Sonderzeichen können mehrere Bytes belegen.',fr:'Au moins 12 caractères, au maximum 72 octets UTF-8. Les accents et emojis peuvent occuper plusieurs octets.',zh:'至少12个字符，最多72个UTF-8字节。中文和表情可能占用多个字节。'}),
 username:pick({tr:'Ziyaretçi kullanıcı adı',en:'Visitor username',de:'Besucher-Benutzername',fr:'Nom d’utilisateur visiteur',zh:'访问用户名'}),
 userHint:pick({tr:'3–40 karakter: harf, rakam, nokta, tire veya alt çizgi.',en:'3–40 letters, digits, dots, hyphens or underscores.',de:'3–40 Buchstaben, Ziffern, Punkte, Bindestriche oder Unterstriche.',fr:'3–40 lettres, chiffres, points, tirets ou traits de soulignement.',zh:'3–40个英文字母、数字、点、连字符或下划线。'}),
 password:pick({tr:'Ziyaretçi şifresi',en:'Visitor password',de:'Besucher-Passwort',fr:'Mot de passe visiteur',zh:'访问密码'}),
 generate:pick({tr:'Şifre oluştur',en:'Generate password',de:'Passwort erzeugen',fr:'Générer un mot de passe',zh:'生成密码'}),
 invalid:pick({tr:'Şifreyi ve kullanıcı adını aşağıdaki koşullara göre düzenleyin.',en:'Update the password and username to meet the requirements below.',de:'Passwort und Benutzername müssen die folgenden Bedingungen erfüllen.',fr:'Adaptez le mot de passe et le nom aux conditions ci-dessous.',zh:'请按照下方要求修改密码和用户名。'}),
 busy:pick({tr:'Bu projenin derlemesi sürüyor veya sırada. Derleme bittikten sonra şifreyi uygulayabilirsin.',en:'This project is building or queued. Apply the password after its build finishes.',de:'Das Projekt wird erstellt oder wartet. Das Passwort kann danach angewendet werden.',fr:'Le projet est en cours de build ou en attente. Appliquez le mot de passe ensuite.',zh:'此项目正在构建或排队，请在构建完成后应用密码。'}),
 restart:pick({tr:'Kaydetme, şifreyi bağlı alan adlarına uygulamak için projeyi yeniden başlatır. “Doğrulandı” görünene kadar önizlemeyi korumalı kabul etme.',en:'Saving restarts the project to apply protection to its domains. Wait for “Verified” before sharing it as protected.',de:'Speichern startet das Projekt neu. Erst nach „Bestätigt“ gilt die Vorschau als geschützt.',fr:'L’enregistrement redémarre le projet. Attendez la confirmation avant de partager l’aperçu protégé.',zh:'保存后项目将重启以应用保护。在显示已验证前，请勿视为已受保护。'}),
 initial:pick({tr:'İlk yayından itibaren şifreyle koru',en:'Require a password from the first deployment',de:'Ab der ersten Bereitstellung mit Passwort schützen',fr:'Protéger par mot de passe dès le premier déploiement',zh:'从首次部署起启用密码保护'}),
 initialHint:pick({tr:'İsteğe bağlıdır. Koruma kurulamazsa ilk derleme başlatılmaz.',en:'Optional. The first build will not start if protection cannot be configured.',de:'Optional. Ohne eingerichteten Schutz startet der erste Build nicht.',fr:'Facultatif. Le premier build ne démarre pas si la protection ne peut pas être configurée.',zh:'可选。如果无法配置保护，将不会启动首次构建。'})
};}
export function PreviewCredentials({username,password,onUsername,onPassword}:{username:string;password:string;onUsername:(v:string)=>void;onPassword:(v:string)=>void}){
 const c=usePreviewCopy();const {t}=usePreferences();const [show,setShow]=useState(false);const issue=previewCredentialIssue(username,password);const bytes=new TextEncoder().encode(password).length;
 return <div className="space-y-4"><p className="text-sm text-panel-muted">{c.choice}</p>
 <label className="block text-sm text-panel-muted">{c.username}<input name="previewUsername" value={username} onChange={e=>onUsername(e.target.value)} autoComplete="off" aria-describedby="preview-user-hint" aria-invalid={issue==='username'} className="mt-2 block w-full rounded-lg border border-panel-border bg-panel-bg px-3 py-2.5 text-sm text-fg"/><span id="preview-user-hint" className="mt-2 block text-xs">{c.userHint}</span></label>
 <label className="block text-sm text-panel-muted">{c.password}<input name="previewPassword" type={show?'text':'password'} value={password} onChange={e=>onPassword(e.target.value)} autoComplete="new-password" aria-describedby="preview-password-rules" aria-invalid={Boolean(password&&issue&&issue!=='username')} className="mt-2 block w-full rounded-lg border border-panel-border bg-panel-bg px-3 py-2.5 text-sm text-fg"/></label>
 <p id="preview-password-rules" className={`text-xs leading-relaxed ${password&&issue&&issue!=='username'?'text-warning':'text-panel-muted'}`}>{c.rules} <span className="whitespace-nowrap tabular-nums">({bytes}/72)</span></p>
 <div className="flex flex-wrap gap-4"><button type="button" onClick={()=>setShow(v=>!v)} className="text-xs text-accent underline underline-offset-4">{t(show?'auth.hidePassword':'auth.showPassword')}</button><button type="button" onClick={()=>{onPassword(generatePreviewPassword());setShow(true)}} className="text-xs text-accent underline underline-offset-4">{c.generate}</button></div></div>;
}
