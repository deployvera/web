import { usePreferences } from "../../i18n/context";
import type { ApiManagedDatabase } from "../../api/client";

export function DatabaseConnectionHelp({engine,copied,disabled,onCopy}:{engine:ApiManagedDatabase["engine"];copied:boolean;disabled:boolean;onCopy:()=>void}) {
 const {pick}=usePreferences();
  <div className="flex flex-wrap items-center justify-between gap-3">
   <button type="button" disabled={disabled} onClick={onCopy} className="nv-btn nv-btn-ghost panel-btn-sm inline-flex items-center gap-2 disabled:opacity-40">{copied?<Check size={14}/>:<Copy size={14}/>} {copied?pick({tr:"Tam bağlantı kopyalandı",en:"Full connection copied",de:"Vollständige Verbindung kopiert",fr:"Connexion complète copiée",zh:"已复制完整连接"}):pick({tr:"Tam bağlantıyı kopyala",en:"Copy full connection",de:"Vollständige Verbindung kopieren",fr:"Copier la connexion complète",zh:"复制完整连接"})}</button>
  </div>
  <ol className="mt-3 list-decimal space-y-2 pl-4 text-xs leading-relaxed text-panel-muted">
   <li>{pick({tr:"Tam bağlantıyı kopyalayın. Kullanıcı, şifre, sunucu, port ve veritabanı adı otomatik eklenir.",en:"Copy the full connection. Username, password, host, port and database are included automatically.",de:"Kopieren Sie die vollständige Verbindung mit Benutzer, Passwort, Host, Port und Datenbank.",fr:"Copiez la connexion complète : utilisateur, mot de passe, hôte, port et base sont inclus.",zh:"复制完整连接，用户名、密码、主机、端口和数据库名将自动包含。"})}</li>
   <li>{pick({tr:"Kaydedin, ardından panelde gösterilen uygulama düğmesiyle etkinleştirin. Uygulama ve veritabanı aynı hizmette olmalıdır.",en:"Save, then use the apply button shown in the panel. The app and database must belong to the same service.",de:"Speichern und über die angezeigte Schaltfläche anwenden. App und Datenbank müssen zum selben Dienst gehören.",fr:"Enregistrez puis appliquez avec le bouton indiqué. Application et base doivent appartenir au même service.",zh:"保存后点击面板中的应用按钮。应用和数据库必须属于同一服务。"})}</li>
  </ol>
  <p className="mt-3 text-xs text-panel-muted">{pick({tr:"Biçim örneği — bu satırı kopyalamayın:",en:"Format example — do not copy this placeholder:",de:"Formatbeispiel – diesen Platzhalter nicht kopieren:",fr:"Exemple de format — ne copiez pas cet exemple :",zh:"格式示例，请勿复制此占位内容："})}</p>
  <p className="mt-2 text-xs leading-relaxed text-panel-muted">{pick({tr:"Başına http:// veya https:// eklemeyin. Kopyalanan değer şifre içerir; paylaşmayın.",en:"Do not add http:// or https://. The copied value contains a password; keep it private.",de:"Kein http:// oder https:// hinzufügen. Der kopierte Wert enthält ein Passwort und ist vertraulich.",fr:"N’ajoutez pas http:// ni https://. La valeur copiée contient un mot de passe ; gardez-la privée.",zh:"不要添加 http:// 或 https://。复制的值含密码，请勿分享。"})}</p>
 </section>;
}
