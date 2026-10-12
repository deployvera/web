import type { ApiBuild } from "../../api/client";
import { usePreferences } from "../../i18n/context";

type Diagnosis = NonNullable<ApiBuild["failureDiagnosis"]>;
const COPY = {
  source_transfer: {
    title: {"tr": "Repo çekilirken bağlantı koptu", "en": "The connection dropped while fetching the repository", "de": "Die Verbindung wurde beim Abrufen des Repositorys unterbrochen", "fr": "La connexion a été interrompue pendant la récupération du dépôt", "zh": "拉取仓库时连接中断"},
    body: {"tr": "DeployVera bu tür geçici Git aktarım hatalarında bir kez otomatik yeniden dener. Derleme hâlâ başarısız görünüyorsa aşağıdan tekrar başlatabilirsiniz.", "en": "DeployVera automatically retries this kind of temporary Git transfer failure once. If the build still appears failed, you can start it again below.", "de": "DeployVera wiederholt diesen vorübergehenden Git-Übertragungsfehler einmal automatisch. Falls der Build weiterhin fehlgeschlagen ist, können Sie ihn unten erneut starten.", "fr": "DeployVera réessaie automatiquement une fois ce type d’échec temporaire de transfert Git. Si la compilation reste en échec, vous pouvez la relancer ci-dessous.", "zh": "DeployVera 会对此类临时 Git 传输错误自动重试一次。如果构建仍显示失败，您可以在下方重新启动。"},
  },
  native_dependency: {
  },
  missing_start: {
    title: {"tr": "Başlatma komutu bulunamadı", "en": "No start command was found", "de": "Kein Startbefehl gefunden", "fr": "Commande de démarrage introuvable", "zh": "未找到启动命令"},
    body: {"tr": "package.json içindeki start betiğini ve yayın başlangıç komutunu kontrol edin. Sunucu uygulaması üretim komutuyla başlamalı; statik site seçeneği yalnız uygun statik çıktılar için kullanılmalı.", "en": "Check the start script in package.json and the deployment start command. Server apps need a production start command; use static-site mode only for suitable static output.", "de": "Prüfen Sie das Startskript in package.json und den Deployment-Startbefehl. Serveranwendungen brauchen einen Produktionsstart; statischen Modus nur für passende statische Ausgaben verwenden.", "fr": "Vérifiez le script start dans package.json et la commande de démarrage. Une application serveur nécessite une commande de production ; le mode statique convient uniquement aux sorties statiques.", "zh": "请检查 package.json 中的 start 脚本和部署启动命令。服务端应用需要生产启动命令；静态站点模式仅适用于静态构建产物。"},
  },
  node_version: {
    title: {"tr": "Node sürümü uyumsuzluğu görüldü", "en": "A Node version incompatibility was reported", "de": "Node-Versionskonflikt gemeldet", "fr": "Incompatibilité de version Node signalée", "zh": "检测到 Node 版本不兼容"},
    body: {"tr": "Loglarda desteklenmeyen Node sürümü uyarısı var. package.json engines, Dockerfile ve derleme ortamındaki Node sürümlerini projenizin gereksinimleriyle eşleştirin.", "en": "The logs report an unsupported Node version. Match package.json engines, the Dockerfile and the build environment to your project’s Node requirements.", "de": "Das Protokoll meldet eine nicht unterstützte Node-Version. Stimmen Sie package.json engines, Dockerfile und Build-Umgebung auf die Projektanforderungen ab.", "fr": "Les journaux signalent une version Node non prise en charge. Alignez engines dans package.json, le Dockerfile et l’environnement de compilation sur les exigences du projet.", "zh": "日志提示 Node 版本不受支持。请将 package.json 的 engines、Dockerfile 和构建环境中的 Node 版本与项目要求保持一致。"},
  },
  memory: {
    title: {"tr": "Derlemede bellek yetersizliği belirtisi var", "en": "The build shows signs of memory exhaustion", "de": "Hinweise auf Speichermangel beim Build", "fr": "Signes de mémoire insuffisante pendant la compilation", "zh": "构建出现内存不足迹象"},
  },
  source_access: {
    title: {"tr": "Kaynak depoya erişim sağlanamadı", "en": "The source repository could not be accessed", "de": "Zugriff auf das Quellrepository fehlgeschlagen", "fr": "Accès au dépôt source impossible", "zh": "无法访问源代码仓库"},
    body: {"tr": "Depo yetkisi veya Git bağlantısı başarısız görünüyor. Depo adresini, dalı ve GitHub/GitLab uygulamasının erişim iznini kontrol edip gerekirse bağlantıyı yenileyin.", "en": "The repository permission or Git connection appears to have failed. Check the repository URL, branch and GitHub/GitLab app permissions, and reconnect if needed.", "de": "Repository-Berechtigung oder Git-Verbindung scheint fehlgeschlagen. Prüfen Sie URL, Branch und GitHub/GitLab-App-Berechtigungen; verbinden Sie gegebenenfalls neu.", "fr": "Les permissions du dépôt ou la connexion Git semblent avoir échoué. Vérifiez l’URL, la branche et les permissions GitHub/GitLab ; reconnectez si nécessaire.", "zh": "仓库权限或 Git 连接似乎失败。请检查仓库地址、分支及 GitHub/GitLab 应用权限，必要时重新连接。"},
  },
  dependencies: {
    title: {"tr": "Bağımlılık kurulumu başarısız oldu", "en": "Dependency installation failed", "de": "Installation der Abhängigkeiten fehlgeschlagen", "fr": "Installation des dépendances échouée", "zh": "依赖安装失败"},
    body: {"tr": "Paket sürümleri veya kilit dosyası uyuşmuyor olabilir. package.json ile kilit dosyasını aynı kurulumda güncelleyin; doğru paket yöneticisini ve sürümünü kullanın.", "en": "Package versions or the lockfile may be inconsistent. Update package.json and the lockfile together, using the correct package manager and version.", "de": "Paketversionen oder Lockdatei könnten inkonsistent sein. Aktualisieren Sie package.json und Lockdatei zusammen mit dem passenden Paketmanager und seiner Version.", "fr": "Les versions des paquets ou le fichier de verrouillage peuvent être incohérents. Mettez à jour package.json et le verrouillage ensemble avec le bon gestionnaire et sa version.", "zh": "依赖版本或锁文件可能不一致。请使用正确的包管理器及版本，同时更新 package.json 和锁文件。"},
  },
  configuration: {
    title: {"tr": "Gerekli yapılandırma eksik veya geçersiz", "en": "Required configuration is missing or invalid", "de": "Benötigte Konfiguration fehlt oder ist ungültig", "fr": "Configuration requise absente ou invalide", "zh": "必需配置缺失或无效"},
    body: {"tr": "Gerekli ortam değişkenlerinin tanımlı olduğunu ve adlarının projeyle eşleştiğini kontrol edin. Bazı değişkenler uygulama başlamadan, derleme sırasında da gerekir. Gizli değerleri herkese açık log veya destek mesajlarına koymayın.", "en": "Check that required environment variables exist and their names match the project. Some are needed during the build, before startup. Do not paste secret values into public logs or support messages.", "de": "Prüfen Sie Namen und Werte der erforderlichen Umgebungsvariablen. Manche werden schon beim Build benötigt. Keine geheimen Werte in öffentliche Protokolle oder Supportnachrichten kopieren.", "fr": "Vérifiez la présence et les noms des variables requises ; certaines sont nécessaires dès la compilation. Ne publiez pas de valeurs secrètes dans les journaux ou messages de support.", "zh": "请检查必需环境变量是否存在且名称与项目一致；某些变量在构建阶段就需要。不要在公开日志或支持消息中粘贴秘密值。"},
  },
  compile: {
    title: {"tr": "Proje derlenirken kod hatası görüldü", "en": "A code error was reported during compilation", "de": "Codefehler bei der Kompilierung gemeldet", "fr": "Erreur de code signalée à la compilation", "zh": "编译时检测到代码错误"},
    body: {"tr": "Logdaki ilk TypeScript, sözdizimi veya çözülemeyen import hatasını düzeltin. Aynı commit için üretim derlemesini yerelde deneyip düzeltmeyi depoya gönderin.", "en": "Fix the first TypeScript, syntax or unresolved import error in the log. Try a production build of the same commit locally, then push the fix.", "de": "Beheben Sie den ersten TypeScript-, Syntax- oder Importfehler im Protokoll. Testen Sie denselben Commit lokal mit einem Produktionsbuild und pushen Sie die Korrektur.", "fr": "Corrigez la première erreur TypeScript, de syntaxe ou d’import du journal. Testez localement une compilation de production du même commit, puis envoyez la correction.", "zh": "请修复日志中的首个 TypeScript、语法或无法解析的导入错误。在本地对同一提交进行生产构建测试，然后推送修复。"},
  },
  unknown: {
    title: {"tr": "Olası nedenleri kontrol edin", "en": "Check possible causes", "de": "Mögliche Ursachen prüfen", "fr": "Vérifiez les causes possibles", "zh": "请检查可能的原因"},
    body: {"tr": "Loglardan tek bir neden belirlenemedi. Paket kurulumu, derleme komutu, Node sürümü ve gerekli ortam değişkenlerini kontrol edin; ayrıntı için derleme günlüğünü açın.", "en": "The logs did not identify a single cause. Check dependency installation, the build command, Node version and required environment variables; open the build log for details.", "de": "Keine eindeutige Ursache im Protokoll erkannt. Prüfen Sie Installation, Build-Befehl, Node-Version und Umgebungsvariablen; öffnen Sie das Build-Protokoll für Details.", "fr": "Aucune cause unique n’a été identifiée. Vérifiez les dépendances, la commande de compilation, Node et les variables requises ; consultez le journal pour les détails.", "zh": "日志无法确定单一原因。请检查依赖安装、构建命令、Node 版本和必需环境变量，并打开构建日志查看详情。"},
  },
} satisfies Record<Diagnosis["code"], { title: Record<"tr"|"en"|"de"|"fr"|"zh", string>; body: Record<"tr"|"en"|"de"|"fr"|"zh", string> }>;

  const { pick } = usePreferences();
  return (
      <p className="mt-2 leading-relaxed text-panel-muted">{pick(copy.body)}</p>
    </details>
  );
}
