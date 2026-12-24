import { useState } from "react";
import { Copy, Check, Info } from "lucide-react";
import { usePreferences } from "../../i18n/context";
import type { ApiManagedDatabase } from "../../api/client";

// Redis has no user or database name: it authenticates the "default" user with the password and uses database 0.
const CONNECTION_FACTS:Record<ApiManagedDatabase["engine"],{example:string;variable:string}>={
 POSTGRESQL:{example:"postgresql://USER:PASSWORD@HOST:5432/DATABASE",variable:"DATABASE_URL"},
 MYSQL:{example:"mysql://USER:PASSWORD@HOST:3306/DATABASE",variable:"DATABASE_URL"},
 MONGODB:{example:"mongodb://USER:PASSWORD@HOST:27017/DATABASE",variable:"DATABASE_URL"},
 REDIS:{example:"redis://default:PASSWORD@HOST:6379/0",variable:"REDIS_URL"},
};

export function DatabaseConnectionHelp({engine,copied,disabled,onCopy}:{engine:ApiManagedDatabase["engine"];copied:boolean;disabled:boolean;onCopy:()=>void}) {
 const {pick}=usePreferences();
 const [open,setOpen]=useState(false);
 const {example,variable}=CONNECTION_FACTS[engine];
 const named=(text:string)=>text.replaceAll("DATABASE_URL",variable);
 return <section className="mt-3 rounded-xl border border-accent/25 bg-accent/5 px-4 py-2.5" aria-label={pick({tr:"Uygulamaya bağla",en:"Connect your application",de:"Anwendung verbinden",fr:"Connecter l’application",zh:"连接应用"})}>
  <div className="flex flex-wrap items-center justify-between gap-3">
   <div className="flex items-center gap-2"><h3 className="text-sm font-medium text-fg">{pick({tr:"Uygulamaya bağla",en:"Connect your application",de:"Anwendung verbinden",fr:"Connecter l’application",zh:"连接应用"})}</h3>
   <button type="button" onClick={()=>setOpen(v=>!v)} aria-expanded={open} aria-label={pick({tr:"Adım adım açıklama",en:"Step-by-step help",de:"Schritt-für-Schritt-Hilfe",fr:"Aide pas à pas",zh:"分步说明"})} title={pick({tr:"Adım adım açıklama",en:"Step-by-step help",de:"Schritt-für-Schritt-Hilfe",fr:"Aide pas à pas",zh:"分步说明"})} className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-accent/30 text-accent hover:bg-accent/10"><Info size={13}/></button>
</div>
   <button type="button" disabled={disabled} onClick={onCopy} className="nv-btn nv-btn-ghost panel-btn-sm inline-flex items-center gap-2 disabled:opacity-40">{copied?<Check size={14}/>:<Copy size={14}/>} {copied?pick({tr:"Tam bağlantı kopyalandı",en:"Full connection copied",de:"Vollständige Verbindung kopiert",fr:"Connexion complète copiée",zh:"已复制完整连接"}):pick({tr:"Tam bağlantıyı kopyala",en:"Copy full connection",de:"Vollständige Verbindung kopieren",fr:"Copier la connexion complète",zh:"复制完整连接"})}</button>
  </div>
  {open&&<div className="mt-1">
  <p className="mt-2 text-xs text-panel-muted">{named(pick({tr:"Tam bağlantıyı kopyalayıp uygulamanızda DATABASE_URL ortam değişkenine yapıştırın.",en:"Copy the full connection and paste it into the DATABASE_URL environment variable of your app.",de:"Kopieren Sie die vollständige Verbindung in die Umgebungsvariable DATABASE_URL Ihrer Anwendung.",fr:"Copiez la connexion complète dans la variable d’environnement DATABASE_URL de votre application.",zh:"复制完整连接，粘贴到应用的 DATABASE_URL 环境变量中。"}))}</p>
  <ol className="mt-3 list-decimal space-y-2 pl-4 text-xs leading-relaxed text-panel-muted">
   <li>{pick({tr:"Tam bağlantıyı kopyalayın. Kullanıcı, şifre, sunucu, port ve veritabanı adı otomatik eklenir.",en:"Copy the full connection. Username, password, host, port and database are included automatically.",de:"Kopieren Sie die vollständige Verbindung mit Benutzer, Passwort, Host, Port und Datenbank.",fr:"Copiez la connexion complète : utilisateur, mot de passe, hôte, port et base sont inclus.",zh:"复制完整连接，用户名、密码、主机、端口和数据库名将自动包含。"})}</li>
   <li>{named(pick({tr:"Uygulamanızda Teknik ayarlar → Ortam değişkenleri bölümünü açın. Ad alanına DATABASE_URL, Değer alanına kopyaladığınız bağlantıyı yapıştırın.",en:"Open Technical settings → Environment variables in your app. Set the name to DATABASE_URL and paste the copied connection into Value.",de:"Öffnen Sie Technische Einstellungen → Umgebungsvariablen. Name: DATABASE_URL. Fügen Sie die Verbindung unter Wert ein.",fr:"Ouvrez Paramètres techniques → Variables d’environnement. Nom : DATABASE_URL. Collez la connexion dans Valeur.",zh:"打开应用的技术设置 → 环境变量。名称填写 DATABASE_URL，将复制的连接粘贴到值中。"}))}</li>
   <li>{pick({tr:"Kaydedin, ardından panelde gösterilen uygulama düğmesiyle etkinleştirin. Uygulama ve veritabanı aynı hizmette olmalıdır.",en:"Save, then use the apply button shown in the panel. The app and database must belong to the same service.",de:"Speichern und über die angezeigte Schaltfläche anwenden. App und Datenbank müssen zum selben Dienst gehören.",fr:"Enregistrez puis appliquez avec le bouton indiqué. Application et base doivent appartenir au même service.",zh:"保存后点击面板中的应用按钮。应用和数据库必须属于同一服务。"})}</li>
  </ol>
  <p className="mt-3 text-xs text-panel-muted">{pick({tr:"Biçim örneği — bu satırı kopyalamayın:",en:"Format example — do not copy this placeholder:",de:"Formatbeispiel – diesen Platzhalter nicht kopieren:",fr:"Exemple de format — ne copiez pas cet exemple :",zh:"格式示例，请勿复制此占位内容："})}</p>
  <code className="mt-1 block break-all text-xs text-fg">{example}</code>
  <p className="mt-2 text-xs leading-relaxed text-panel-muted">{pick({tr:"Başına http:// veya https:// eklemeyin. Kopyalanan değer şifre içerir; paylaşmayın.",en:"Do not add http:// or https://. The copied value contains a password; keep it private.",de:"Kein http:// oder https:// hinzufügen. Der kopierte Wert enthält ein Passwort und ist vertraulich.",fr:"N’ajoutez pas http:// ni https://. La valeur copiée contient un mot de passe ; gardez-la privée.",zh:"不要添加 http:// 或 https://。复制的值含密码，请勿分享。"})}</p>
  </div>}
  {copied && <p role="status" className="mt-2 text-xs font-medium text-fg">{named(pick({tr:"Panodaki tam değeri DATABASE_URL değişkeninin Değer alanına yapıştırın.",en:"Paste the full clipboard value into DATABASE_URL’s Value field.",de:"Fügen Sie den vollständigen Wert unter DATABASE_URL → Wert ein.",fr:"Collez la valeur complète dans le champ Valeur de DATABASE_URL.",zh:"将剪贴板中的完整内容粘贴到 DATABASE_URL 的值中。"}))}</p>}
 </section>;
}
