import type { Language } from "../../i18n/config";
import type { BlogPost } from "../blog-posts";

type Post = Pick<BlogPost, "title" | "description" | "keyword" | "intro" | "sections">;

const run = `docker build -t my-shop .
docker run --rm -p 3000:3000 my-shop

# new terminal
curl -i http://localhost:3000`;

export const dockerPost: Record<Language, Post> = {
  tr: {
    title: "Docker Projesi Nasıl Yayınlanır? GitHub’dan Canlıya",
    description: "Dockerfile’lı bir projeyi adım adım yayına alın: yerelde deneme komutları, panel ekranları, port, ortam değişkenleri ve derleme günlüğü.",
    keyword: "docker uygulama yayınlama",
    intro: "Elinizde Dockerfile’lı bir proje varsa yayına almak için dört şey gerekir: yerelde çalışan bir konteyner, erişilebilir bir depo, doğru port ve gizli değerler. Aşağıda sırayla komutlar ve panelde göreceğiniz ekranlar var.",
    sections: [
      { heading: "1. Konteyneri önce kendi bilgisayarınızda çalıştırın", body: [
        { code: run, label: "Terminal (3000 yerine uygulamanızın portu)" },
        { p: "curl bir yanıt döndürmelidir. Yanıt yoksa sunucuda da olmaz. En sık neden, uygulamanın yalnız localhost üzerinde dinlemesidir; çözümü Node.js yazımızda anlattık." },
      ], links: [{ label: "Konteyner neden yanıt vermiyor?", href: "/tr/blog/nodejs-docker-ile-yayinlama" }] },
      { heading: "2. Depoyu gösterin, algılanan ayarları kontrol edin", body: [
        { p: "Panelde yeni dağıtım açın. GitHub veya GitLab hesabınızı bağlayın ya da herkese açık bir deponun HTTPS adresini yapıştırın, sonra dalı seçin." },
        { p: "Depo incelenir. Dockerfile bulunursa yöntem olarak o seçilir ve EXPOSE satırındaki port alana yazılır. Portu uygulamanızın gerçekten dinlediği değerle karşılaştırın." },
        { shot: "wizard-settings", alt: "Panelin ayar adımı: Dockerfile bulundu kartı, uygulama adı my-shop, servis portu 3000, erişim modu internete açık", caption: "Ayar adımı, örnek bir depoyla. Port Dockerfile’daki EXPOSE satırından gelmiş." },
        { p: "Dockerfile yoksa otomatik derleme (Railpack) ya da statik site yöntemi kullanılır. docker-compose.yml olduğu gibi çalıştırılmaz; her servis ayrı bir uygulama veya yönetilen veritabanı olur." },
      ], links: [{ label: "Compose projesini taşıma rehberi", href: "/docs/tr/compose-migration" }] },
      { heading: "3. Gizli değerleri ekleyin ve gözden geçirin", body: [
        { p: "API anahtarları ve bağlantı adresleri Dockerfile’a yazılmaz. “Gelişmiş ayarlar” altındaki ortam değişkeni alanına KEY=value biçiminde girin. Son adımda kaynak, dal, yöntem ve port tek listede görünür; ortam değişkeni değerleri gösterilmez." },
        { shot: "wizard-review", alt: "Gözden geçirme listesi: herkese açık depo, main dalı, my-shop, Dockerfile yöntemi, port 3000, internete açık", caption: "Dağıtımı oluşturmadan önceki son liste." },
      ] },
      { heading: "4. Derlemeyi izleyin", body: [
        { diagram: { kind: "flow", nodes: [
          { title: "Depo ve dal", note: "Son commit’inizi push etmiş olun; derleme depodaki koddan yapılır." },
          { title: "İmaj derlemesi", note: "Dockerfile satırları sırayla çalışır. Bağımlılık kurulumu burada görünür." },
          { title: "Yeni konteyner ve sağlık kontrolü", note: "Konteyner sağlıklı olmazsa eski sürüme dönülür." },
          { title: "Uygulama adresi", note: "Sağlıklı konteyner geçici DeployVera adresinde açılır." },
        ] }, caption: "Push’tan çalışan adrese giden yol." },
        { p: "Derleme günlüğünü açarken panel parolanızı yeniden ister. Günlüğün üstündeki çubuk hangi adımda olduğunuzu gösterir." },
        { shot: "build-running", alt: "Derleme ilerleme çubuğu: bağımlılıklar yükleniyor, 7 adımın 2.si", caption: "Süren bir derleme." },
        { p: "Derleme düşerse günlükte ilk gerçek hata satırını arayın. En alttaki “exit code: 1” yalnız özettir." },
      ], links: [{ label: "Sık derleme hataları ve çözümleri", href: "/docs/tr/build-errors" }] },
      { heading: "5. Adres açıldıktan sonra", body: [
        { steps: [
          "Ana sayfayı ve en az bir kritik API ucunu çağırın.",
          "Küçük bir değişiklik gönderip yeniden dağıtın. Ücretli paketlerde push sonrası otomatik dağıtım açılabilir; ücretsiz pakette dağıtımı panelden başlatırsınız.",
          "Kendi alan adınızı bağlayın (ücretli paketlerde).",
          "Dosya yükleme varsa kalıcı depolama tanımlayın; konteynerin kendi dosya sistemi yeni dağıtımda korunmaz.",
        ] },
      ] },
    ],
  },
  en: {
    title: "Deploy a Docker Project from GitHub to Production",
    description: "Put a project with a Dockerfile online step by step: local test commands, panel screens, port, environment variables and the build log.",
    keyword: "deploy a Docker application",
    intro: "To put a project with a Dockerfile online you need four things: a container that runs on your machine, a repository we can read, the right port and your secrets. Below are the commands and the panel screens, in order.",
    sections: [
      { heading: "1. Run the container on your own machine first", body: [
        { code: run, label: "Terminal (replace 3000 with your app's port)" },
        { p: "curl should get a response. If it does not here, it will not on the server either. The usual cause is an app that listens only on localhost; our Node.js post shows the fix." },
      ], links: [{ label: "Why is my container not responding?", href: "/blog/deploy-nodejs-with-docker" }] },
      { heading: "2. Point to the repository and check what was detected", body: [
        { p: "Start a new deployment in the panel. Connect GitHub or GitLab, or paste the HTTPS address of a public repository, then pick the branch." },
        { p: "The repository is inspected. If there is a Dockerfile, it becomes the build method and the port from its EXPOSE line fills the field. Compare that port with the one your app really listens on." },
        { shot: "wizard-settings", alt: "Settings step: Dockerfile found card, app name my-shop, service port 3000, access mode public", caption: "The settings step with a sample repository. The port came from the EXPOSE line." },
        { p: "Without a Dockerfile, the automatic build (Railpack) or the static site method is used. A docker-compose.yml is not run as written; each service becomes its own application or managed database." },
      ], links: [{ label: "Moving a Compose project", href: "/docs/en/compose-migration" }] },
      { heading: "3. Add secrets and review", body: [
        { p: "API keys and connection strings do not belong in the Dockerfile. Enter them as KEY=value in the environment variable box under “Advanced settings”. The last step lists source, branch, method and port; variable values are never shown." },
        { shot: "wizard-review", alt: "Review list: public repository, branch main, my-shop, Dockerfile method, port 3000, public access", caption: "The last list before you create the deployment." },
      ] },
      { heading: "4. Watch the build", body: [
        { diagram: { kind: "flow", nodes: [
          { title: "Repository and branch", note: "Push your latest commit; the build uses the code in the repository." },
          { title: "Image build", note: "The Dockerfile lines run in order. Dependency installation shows up here." },
          { title: "New container and health check", note: "If the container is not healthy, the previous version is restored." },
          { title: "Application address", note: "A healthy container opens on a temporary DeployVera address." },
        ] }, caption: "From push to a running address." },
        { p: "The panel asks for your password again when you open a build log. The bar above the log shows which step you are on." },
        { shot: "build-running", alt: "Build progress bar: installing dependencies, step 2 of 7", caption: "A build in progress." },
        { p: "If the build fails, look for the first real error line. The final “exit code: 1” is only a summary." },
      ], links: [{ label: "Common build errors and fixes", href: "/docs/en/build-errors" }] },
      { heading: "5. After the address opens", body: [
        { steps: [
          "Call the home page and at least one critical API endpoint.",
          "Push a small change and deploy again. Paid plans can deploy automatically on push; on the free plan you start the deployment from the panel.",
          "Attach your own domain (paid plans).",
          "If users upload files, set up persistent storage; the container's own file system does not survive a new deployment.",
        ] },
      ] },
    ],
  },
  de: {
    title: "Docker-Projekt deployen: von GitHub in die Produktion",
    description: "Ein Projekt mit Dockerfile Schritt für Schritt online stellen: lokale Testbefehle, Ansichten im Panel, Port, Umgebungsvariablen und Build-Protokoll.",
    keyword: "Docker-Anwendung deployen",
    intro: "Um ein Projekt mit Dockerfile online zu stellen, brauchen Sie vier Dinge: einen Container, der auf Ihrem Rechner läuft, ein lesbares Repository, den richtigen Port und Ihre Geheimnisse. Unten folgen Befehle und Ansichten im Panel in dieser Reihenfolge.",
    sections: [
      { heading: "1. Den Container zuerst lokal starten", body: [
        { code: run, label: "Terminal (statt 3000 den Port Ihrer Anwendung)" },
        { p: "curl sollte eine Antwort bekommen. Klappt das hier nicht, klappt es auch auf dem Server nicht. Meist lauscht die Anwendung nur auf localhost; die Lösung steht in unserem Node.js-Beitrag." },
      ], links: [{ label: "Warum antwortet mein Container nicht?", href: "/blog/deploy-nodejs-with-docker" }] },
      { heading: "2. Repository angeben und die erkannten Werte prüfen", body: [
        { p: "Starten Sie im Panel ein neues Deployment. Verbinden Sie GitHub oder GitLab oder fügen Sie die HTTPS-Adresse eines öffentlichen Repositorys ein, dann wählen Sie den Branch." },
        { p: "Das Repository wird untersucht. Gibt es ein Dockerfile, wird es zur Build-Methode, und der Port aus der EXPOSE-Zeile landet im Feld. Vergleichen Sie ihn mit dem Port, auf dem Ihre Anwendung wirklich lauscht." },
        { shot: "wizard-settings", alt: "Einstellungsschritt: Karte mit gefundenem Dockerfile, Name my-shop, Port 3000, Zugriff öffentlich", caption: "Der Einstellungsschritt mit einem Beispiel-Repository. Der Port stammt aus der EXPOSE-Zeile." },
        { p: "Ohne Dockerfile greift der automatische Build (Railpack) oder die Methode für statische Seiten. Eine docker-compose.yml wird nicht unverändert ausgeführt; jeder Dienst wird zu einer eigenen Anwendung oder verwalteten Datenbank." },
      ], links: [{ label: "Compose-Projekt umziehen", href: "/docs/en/compose-migration" }] },
      { heading: "3. Geheimnisse eintragen und prüfen", body: [
        { p: "API-Schlüssel und Verbindungsadressen gehören nicht ins Dockerfile. Tragen Sie sie als KEY=value im Feld für Umgebungsvariablen unter „Erweiterte Einstellungen“ ein. Der letzte Schritt listet Quelle, Branch, Methode und Port; Werte von Variablen werden nicht angezeigt." },
        { shot: "wizard-review", alt: "Prüfliste: öffentliches Repository, Branch main, my-shop, Methode Dockerfile, Port 3000, öffentlicher Zugriff", caption: "Die letzte Liste vor dem Anlegen des Deployments." },
      ] },
      { heading: "4. Den Build beobachten", body: [
        { diagram: { kind: "flow", nodes: [
          { title: "Repository und Branch", note: "Pushen Sie den letzten Commit; gebaut wird der Code im Repository." },
          { title: "Image-Build", note: "Die Zeilen des Dockerfiles laufen nacheinander. Hier sehen Sie die Installation der Abhängigkeiten." },
          { title: "Neuer Container und Health-Check", note: "Ist der Container nicht gesund, wird die vorherige Version wiederhergestellt." },
          { title: "Adresse der Anwendung", note: "Ein gesunder Container ist unter einer vorläufigen DeployVera-Adresse erreichbar." },
        ] }, caption: "Vom Push zur laufenden Adresse." },
        { p: "Beim Öffnen eines Build-Protokolls fragt das Panel erneut nach Ihrem Passwort. Der Balken darüber zeigt den aktuellen Schritt." },
        { shot: "build-running", alt: "Fortschrittsbalken des Builds: Abhängigkeiten werden installiert, Schritt 2 von 7", caption: "Ein laufender Build." },
        { p: "Schlägt der Build fehl, suchen Sie die erste echte Fehlerzeile. „exit code: 1“ ganz unten ist nur die Zusammenfassung." },
      ], links: [{ label: "Häufige Build-Fehler und Lösungen", href: "/docs/en/build-errors" }] },
      { heading: "5. Wenn die Adresse erreichbar ist", body: [
        { steps: [
          "Rufen Sie die Startseite und mindestens einen wichtigen API-Endpunkt auf.",
          "Pushen Sie eine kleine Änderung und deployen Sie neu. Kostenpflichtige Tarife können beim Push automatisch deployen; im kostenlosen Tarif starten Sie das Deployment im Panel.",
          "Verbinden Sie Ihre eigene Domain (kostenpflichtige Tarife).",
          "Laden Nutzer Dateien hoch, richten Sie persistenten Speicher ein; das Dateisystem des Containers überlebt kein neues Deployment.",
        ] },
      ] },
    ],
  },
  fr: {
    title: "Déployer un projet Docker : de GitHub à la production",
    description: "Mettre en ligne un projet avec Dockerfile pas à pas : commandes de test en local, écrans du panneau, port, variables d’environnement et journal de build.",
    keyword: "déployer une application Docker",
    intro: "Pour mettre en ligne un projet avec un Dockerfile, il faut quatre choses : un conteneur qui tourne sur votre machine, un dépôt lisible, le bon port et vos secrets. Voici les commandes et les écrans du panneau, dans l’ordre.",
    sections: [
      { heading: "1. Lancez d’abord le conteneur chez vous", body: [
        { code: run, label: "Terminal (remplacez 3000 par le port de votre application)" },
        { p: "curl doit obtenir une réponse. S’il n’en obtient pas ici, il n’en obtiendra pas non plus sur le serveur. La cause habituelle est une application qui n’écoute que sur localhost ; notre article Node.js montre la correction." },
      ], links: [{ label: "Pourquoi mon conteneur ne répond-il pas ?", href: "/blog/deploy-nodejs-with-docker" }] },
      { heading: "2. Indiquez le dépôt et vérifiez ce qui est détecté", body: [
        { p: "Créez un déploiement dans le panneau. Connectez GitHub ou GitLab, ou collez l’adresse HTTPS d’un dépôt public, puis choisissez la branche." },
        { p: "Le dépôt est inspecté. S’il contient un Dockerfile, celui-ci devient la méthode de build et le port de la ligne EXPOSE remplit le champ. Comparez-le au port sur lequel votre application écoute réellement." },
        { shot: "wizard-settings", alt: "Étape des réglages : Dockerfile trouvé, nom my-shop, port 3000, accès public", caption: "L’étape des réglages avec un dépôt d’exemple. Le port vient de la ligne EXPOSE." },
        { p: "Sans Dockerfile, on utilise le build automatique (Railpack) ou la méthode site statique. Un docker-compose.yml n’est pas exécuté tel quel : chaque service devient une application ou une base de données gérée." },
      ], links: [{ label: "Migrer un projet Compose", href: "/docs/en/compose-migration" }] },
      { heading: "3. Ajoutez les secrets et relisez", body: [
        { p: "Les clés d’API et les chaînes de connexion n’ont pas leur place dans le Dockerfile. Saisissez-les au format KEY=value dans le champ des variables d’environnement, sous « Réglages avancés ». La dernière étape récapitule source, branche, méthode et port ; les valeurs des variables ne sont jamais affichées." },
        { shot: "wizard-review", alt: "Récapitulatif : dépôt public, branche main, my-shop, méthode Dockerfile, port 3000, accès public", caption: "La dernière liste avant de créer le déploiement." },
      ] },
      { heading: "4. Suivez le build", body: [
        { diagram: { kind: "flow", nodes: [
          { title: "Dépôt et branche", note: "Poussez votre dernier commit : le build part du code du dépôt." },
          { title: "Build de l’image", note: "Les lignes du Dockerfile s’exécutent dans l’ordre. L’installation des dépendances apparaît ici." },
          { title: "Nouveau conteneur et contrôle de santé", note: "Si le conteneur n’est pas sain, la version précédente est rétablie." },
          { title: "Adresse de l’application", note: "Un conteneur sain répond sur une adresse DeployVera provisoire." },
        ] }, caption: "Du push à une adresse en ligne." },
        { p: "Le panneau redemande votre mot de passe à l’ouverture d’un journal de build. La barre au-dessus indique l’étape en cours." },
        { shot: "build-running", alt: "Barre de progression du build : installation des dépendances, étape 2 sur 7", caption: "Un build en cours." },
        { p: "Si le build échoue, cherchez la première vraie ligne d’erreur. Le « exit code: 1 » final n’est qu’un résumé." },
      ], links: [{ label: "Erreurs de build courantes et solutions", href: "/docs/en/build-errors" }] },
      { heading: "5. Une fois l’adresse ouverte", body: [
        { steps: [
          "Appelez la page d’accueil et au moins un point d’API essentiel.",
          "Poussez une petite modification et redéployez. Les forfaits payants peuvent déployer automatiquement à chaque push ; avec l’offre gratuite, vous lancez le déploiement depuis le panneau.",
          "Branchez votre propre domaine (forfaits payants).",
          "Si vos utilisateurs envoient des fichiers, configurez un stockage persistant : le système de fichiers du conteneur ne survit pas à un nouveau déploiement.",
        ] },
      ] },
    ],
  },
  zh: {
    title: "从 GitHub 将 Docker 项目部署到生产环境",
    description: "按步骤上线一个带 Dockerfile 的项目：本地测试命令、面板界面、端口、环境变量和构建日志。",
    keyword: "部署 Docker 应用",
    intro: "带 Dockerfile 的项目要上线，需要四样东西：在你电脑上能运行的容器、可读取的代码仓库、正确的端口和密钥。下面按顺序给出命令和面板界面。",
    sections: [
      { heading: "1. 先在自己电脑上运行容器", body: [
        { code: run, label: "终端（把 3000 换成你的应用端口）" },
        { p: "curl 应该能收到响应。本地收不到，服务器上也收不到。最常见的原因是应用只监听 localhost，解决办法见我们的 Node.js 文章。" },
      ], links: [{ label: "容器为什么没有响应？", href: "/blog/deploy-nodejs-with-docker" }] },
      { heading: "2. 指定仓库，核对识别结果", body: [
        { p: "在面板中新建部署。连接 GitHub 或 GitLab，或者粘贴公开仓库的 HTTPS 地址，然后选择分支。" },
        { p: "系统会检查仓库。如果有 Dockerfile，就用它作为构建方式，并把 EXPOSE 行里的端口填入字段。请对照应用实际监听的端口。" },
        { shot: "wizard-settings", alt: "设置步骤：已找到 Dockerfile，应用名 my-shop，服务端口 3000，公开访问", caption: "使用示例仓库的设置步骤。端口来自 EXPOSE 行。" },
        { p: "没有 Dockerfile 时，使用自动构建（Railpack）或静态网站方式。docker-compose.yml 不会原样运行，每个服务要拆成单独的应用或托管数据库。" },
      ], links: [{ label: "迁移 Compose 项目", href: "/docs/en/compose-migration" }] },
      { heading: "3. 添加密钥并复核", body: [
        { p: "API 密钥和连接串不要写进 Dockerfile。在“高级设置”下的环境变量框里按 KEY=value 填写。最后一步会列出来源、分支、构建方式和端口，变量的值不会显示。" },
        { shot: "wizard-review", alt: "复核清单：公开仓库、main 分支、my-shop、Dockerfile 方式、端口 3000、公开访问", caption: "创建部署前的最后清单。" },
      ] },
      { heading: "4. 查看构建过程", body: [
        { diagram: { kind: "flow", nodes: [
          { title: "仓库与分支", note: "先推送最新提交，构建使用仓库中的代码。" },
          { title: "构建镜像", note: "Dockerfile 的指令依次执行，依赖安装就在这一步。" },
          { title: "新容器与健康检查", note: "如果新容器不健康，会回退到上一个版本。" },
          { title: "应用地址", note: "健康的容器通过临时的 DeployVera 地址访问。" },
        ] }, caption: "从推送代码到可访问的地址。" },
        { p: "打开构建日志时，面板会要求你再次输入密码。日志上方的进度条显示当前步骤。" },
        { shot: "build-running", alt: "构建进度条：正在安装依赖，第 2 步，共 7 步", caption: "进行中的构建。" },
        { p: "构建失败时，找第一行真正的错误。最后的“exit code: 1”只是总结。" },
      ], links: [{ label: "常见构建错误及解决办法", href: "/docs/en/build-errors" }] },
      { heading: "5. 地址能打开之后", body: [
        { steps: [
          "访问首页和至少一个关键 API 接口。",
          "推送一个小改动并重新部署。付费套餐可以在推送后自动部署；免费套餐需要在面板中手动启动。",
          "绑定自己的域名（付费套餐）。",
          "如果用户会上传文件，请配置持久化存储；容器自身的文件系统在重新部署后不会保留。",
        ] },
      ] },
    ],
  },
};
