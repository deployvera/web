import type { Language } from "../../i18n/config";
import type { BlogPost } from "../blog-posts";

type Post = Pick<BlogPost, "title" | "description" | "keyword" | "intro" | "sections">;

// Built and run on 2026-12-22 with Docker 29 (node:22-alpine); the curl output below is from that run.
const dockerfile = `FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .
USER node
EXPOSE 3000
CMD ["node", "server.js"]`;

const server = `const http = require("node:http");
const port = Number(process.env.PORT) || 3000;

http
  .createServer((req, res) => res.end("ok\\n"))
  .listen(port, "0.0.0.0");`;

const demo = (first: string, second: string) => `# ${first}
$ curl http://127.0.0.1:3999
curl: (56) Recv failure: Connection reset by peer

# ${second}
$ curl http://127.0.0.1:3999
ok`;

export const nodejsPost: Record<Language, Post> = {
  tr: {
    title: "Node.js Uygulamasını Docker ile Yayınlama Rehberi",
    description: "Çalışan bir Node.js Dockerfile’ı ve en sık takılınan yer: konteyner ayakta ama yanıt vermiyor. Belirti, neden ve çözüm.",
    keyword: "Node.js hosting",
    intro: "Uygulama bilgisayarınızda çalışıyor, derleme de geçiyor, ama yayındaki konteyner yanıt vermiyor. Bu yazı o durumu çözer: önce denenmiş bir Dockerfile, sonra port ve adres hatası, en sonda diğer sık belirtiler.",
    sections: [
      { heading: "Kopyalayabileceğiniz Dockerfile", body: [
        { code: dockerfile, label: "Dockerfile" },
        { p: "package-lock.json dosyasını depoya ekleyin; yoksa npm ci “EUSAGE” hatasıyla durur. TypeScript gibi bir derleme adımınız varsa geliştirme bağımlılıkları gerekir: derlemeyi ayrı bir aşamada yapıp yalnız çıktıyı bu imaja kopyalayın. USER node satırı süreci root yerine imajla gelen node kullanıcısıyla çalıştırır." },
      ] },
      { heading: "Adres 0.0.0.0, port ayarla aynı", body: [
        { code: server, label: "server.js" },
        { diagram: { kind: "port", path: ["İnternet", "HTTPS proxy", "Konteyner :3000"], cases: [
          { code: "listen(3000, \"127.0.0.1\")", note: "Yalnız konteynerin içinden gelen bağlantı kabul edilir. Proxy ulaşamaz.", ok: false },
          { code: "listen(3000, \"0.0.0.0\")", note: "Dışarıdan gelen bağlantı da kabul edilir.", ok: true },
        ] }, caption: "İstek konteynere dışarıdan gelir." },
        { p: "Bunu yukarıdaki imajla denedik. Yalnız dinlenen adresi değiştirdik; uygulama iki durumda da “listening” yazıp ayakta kaldı, konteyner içinden yapılan istek de iki durumda çalıştı." },
        { code: demo("listen(port, \"127.0.0.1\")", "listen(port, \"0.0.0.0\")"), label: "docker run -p 3999:3000" },
        { p: "Panelde Port alanı, PORT değişkeni ve kodun dinlediği sayı aynı olmalı." },
      ] },
      { heading: "DeployVera’da bu hata nasıl görünür?", body: [
        { p: "Derleme günlüğünün sonunda “New container is not healthy, rolling back to the old container” satırı çıkar ve eski sürüme dönülür. İlerleme çubuğu uygulamanın başlatılamadığını söyler." },
        { shot: "build-port", alt: "Derleme durumu: uygulama başlatılamadı, başlangıç komutunu, portu ve ortam değişkenlerini kontrol edin, 7 adımın 6.sı", caption: "Derleme geçmiş, başlatma adımı düşmüş (örnek günlükle)." },
        { table: { head: ["Günlükte ne yazıyor?", "Neden", "Ne yapmalı?"], rows: [
          ["not healthy, rolling back", "localhost’ta dinliyor, port farklı ya da süreç açılışta kapanıyor", "0.0.0.0 ve aynı port; bu satırın üstündeki ilk hatayı okuyun"],
          ["Missing script: \"start\"", "package.json’da start yok", "start ekleyin ya da CMD ile dosyayı doğrudan çalıştırın"],
          ["npm error code EUSAGE", "npm ci kilit dosyası bulamadı", "package-lock.json dosyasını commit edin"],
          ["Node.js v22.11.0 is not supported", "Otomatik derlemedeki Node sürümü yetmiyor", "RAILPACK_NODE_VERSION değerini yükseltin ya da Dockerfile’da sürümü sabitleyin"],
          ["EACCES veya EROFS", "Yazılamayan bir dizine yazılıyor", "Geçici dosya için /tmp, kalıcı dosya için volume"],
        ] } },
      ], links: [{ label: "Derleme hatalarının tamamı", href: "/docs/tr/build-errors" }] },
      { heading: "Gizli değerler imaja girmez", body: [
        { p: "DATABASE_URL gibi değerleri dağıtım oluştururken “Gelişmiş ayarlar” içindeki alana yazın. .env dosyasını .dockerignore’a ekleyin ki COPY . . satırıyla imaja kopyalanmasın." },
        { shot: "wizard-advanced", alt: "Gelişmiş ayarlar: derleme dizini, Dockerfile yolu, şifre koruması ve ortam değişkeni alanı", caption: "Ortam değişkenleri en alttaki alana girilir. Şifre koruması ücretli paketlerdedir." },
        { p: "Konteynerin yazdığı dosyalar yeni dağıtımda korunmaz. Yüklenen dosyalar için volume, kayıtlar için yönetilen veritabanı kullanın." },
      ] },
    ],
  },
  en: {
    title: "Deploy a Node.js Application with Docker",
    description: "A working Node.js Dockerfile and the most common trap: the container is up but does not respond. Symptom, cause and fix.",
    keyword: "Node.js hosting",
    intro: "The app runs on your machine and the build passes, yet the deployed container does not respond. This post fixes that: a tested Dockerfile first, then the port and address mistake, then other common symptoms.",
    sections: [
      { heading: "A Dockerfile you can copy", body: [
        { code: dockerfile, label: "Dockerfile" },
        { p: "Commit package-lock.json, or npm ci stops with an “EUSAGE” error. If you have a build step such as TypeScript you need dev dependencies: build in a separate stage and copy only the output into this image. USER node runs the process as the image's node user instead of root." },
      ] },
      { heading: "Address 0.0.0.0, port matching the setting", body: [
        { code: server, label: "server.js" },
        { diagram: { kind: "port", path: ["Internet", "HTTPS proxy", "Container :3000"], cases: [
          { code: "listen(3000, \"127.0.0.1\")", note: "Only connections from inside the container are accepted. The proxy cannot reach it.", ok: false },
          { code: "listen(3000, \"0.0.0.0\")", note: "Connections from outside are accepted too.", ok: true },
        ] }, caption: "The request reaches the container from outside." },
        { p: "We tried this with the image above. We changed only the listening address; in both cases the app printed “listening” and stayed up, and a request from inside the container worked." },
        { code: demo("listen(port, \"127.0.0.1\")", "listen(port, \"0.0.0.0\")"), label: "docker run -p 3999:3000" },
        { p: "The Port field in the panel, the PORT variable and the number your code listens on must be the same." },
      ] },
      { heading: "What this looks like on DeployVera", body: [
        { p: "The build log ends with “New container is not healthy, rolling back to the old container” and the previous version is restored. The progress bar says the application could not start." },
        { shot: "build-port", alt: "Build status: the application could not start, check start command, port and environment variables, step 6 of 7", caption: "The build passed and the start step failed (sample log)." },
        { table: { head: ["What the log says", "Cause", "Fix"], rows: [
          ["not healthy, rolling back", "Listening on localhost, wrong port, or the process exits on start", "0.0.0.0 and the same port; read the first error above that line"],
          ["Missing script: \"start\"", "No start script in package.json", "Add start, or run the file directly with CMD"],
          ["npm error code EUSAGE", "npm ci found no lockfile", "Commit package-lock.json"],
          ["Node.js v22.11.0 is not supported", "The automatic build's Node version is too old", "Raise RAILPACK_NODE_VERSION or pin the version in a Dockerfile"],
          ["EACCES or EROFS", "Writing to a directory that is not writable", "/tmp for temporary files, a volume for files that must stay"],
        ] } },
      ], links: [{ label: "All build errors", href: "/docs/en/build-errors" }] },
      { heading: "Secrets stay out of the image", body: [
        { p: "Enter values such as DATABASE_URL in the box under “Advanced settings” when you create the deployment. Add .env to .dockerignore so that COPY . . does not put it in the image." },
        { shot: "wizard-advanced", alt: "Advanced settings: build directory, Dockerfile path, password protection and environment variable box", caption: "Environment variables go in the last box. Password protection is a paid feature." },
        { p: "Files written by the container do not survive a new deployment. Use a volume for uploads and a managed database for records." },
      ] },
    ],
  },
  de: {
    title: "Node.js-Anwendung mit Docker deployen",
    description: "Ein funktionierendes Node.js-Dockerfile und die häufigste Falle: Der Container läuft, antwortet aber nicht. Symptom, Ursache und Lösung.",
    keyword: "Node.js Hosting",
    intro: "Die Anwendung läuft auf Ihrem Rechner, der Build geht durch, doch der deployte Container antwortet nicht. Darum geht es hier: zuerst ein getestetes Dockerfile, dann der Fehler bei Port und Adresse, danach weitere typische Symptome.",
    sections: [
      { heading: "Ein Dockerfile zum Kopieren", body: [
        { code: dockerfile, label: "Dockerfile" },
        { p: "Committen Sie package-lock.json, sonst bricht npm ci mit „EUSAGE“ ab. Bei einem Build-Schritt wie TypeScript brauchen Sie die Entwicklungsabhängigkeiten: Bauen Sie in einer eigenen Stufe und kopieren Sie nur das Ergebnis in dieses Image. USER node startet den Prozess mit dem Benutzer node statt als root." },
      ] },
      { heading: "Adresse 0.0.0.0, Port wie eingestellt", body: [
        { code: server, label: "server.js" },
        { diagram: { kind: "port", path: ["Internet", "HTTPS-Proxy", "Container :3000"], cases: [
          { code: "listen(3000, \"127.0.0.1\")", note: "Nur Verbindungen aus dem Container selbst werden angenommen. Der Proxy kommt nicht durch.", ok: false },
          { code: "listen(3000, \"0.0.0.0\")", note: "Auch Verbindungen von außen werden angenommen.", ok: true },
        ] }, caption: "Die Anfrage erreicht den Container von außen." },
        { p: "Wir haben das mit dem Image oben ausprobiert und nur die Adresse geändert. In beiden Fällen meldete die Anwendung „listening“ und lief weiter, und eine Anfrage aus dem Container heraus funktionierte." },
        { code: demo("listen(port, \"127.0.0.1\")", "listen(port, \"0.0.0.0\")"), label: "docker run -p 3999:3000" },
        { p: "Das Feld Port im Panel, die Variable PORT und die Zahl in Ihrem Code müssen übereinstimmen." },
      ] },
      { heading: "So sieht der Fehler bei DeployVera aus", body: [
        { p: "Das Build-Protokoll endet mit „New container is not healthy, rolling back to the old container“, und die vorherige Version wird wiederhergestellt. Der Fortschrittsbalken meldet, dass die Anwendung nicht starten konnte." },
        { shot: "build-port", alt: "Build-Status: Anwendung konnte nicht starten, Startbefehl, Port und Umgebungsvariablen prüfen, Schritt 6 von 7", caption: "Der Build ging durch, der Start schlug fehl (Beispielprotokoll)." },
        { table: { head: ["Im Protokoll steht", "Ursache", "Lösung"], rows: [
          ["not healthy, rolling back", "Lauscht auf localhost, falscher Port oder der Prozess endet beim Start", "0.0.0.0 und derselbe Port; die erste Fehlermeldung darüber lesen"],
          ["Missing script: \"start\"", "Kein Start-Skript in package.json", "start ergänzen oder die Datei direkt per CMD starten"],
          ["npm error code EUSAGE", "npm ci findet kein Lockfile", "package-lock.json committen"],
          ["Node.js v22.11.0 is not supported", "Node-Version des automatischen Builds ist zu alt", "RAILPACK_NODE_VERSION erhöhen oder die Version im Dockerfile festlegen"],
          ["EACCES oder EROFS", "Schreiben in ein nicht beschreibbares Verzeichnis", "/tmp für temporäre Dateien, ein Volume für dauerhafte"],
        ] } },
      ], links: [{ label: "Alle Build-Fehler", href: "/docs/en/build-errors" }] },
      { heading: "Geheimnisse gehören nicht ins Image", body: [
        { p: "Tragen Sie Werte wie DATABASE_URL beim Anlegen des Deployments im Feld unter „Erweiterte Einstellungen“ ein. Nehmen Sie .env in .dockerignore auf, damit COPY . . die Datei nicht ins Image kopiert." },
        { shot: "wizard-advanced", alt: "Erweiterte Einstellungen: Build-Verzeichnis, Dockerfile-Pfad, Passwortschutz und Feld für Umgebungsvariablen", caption: "Umgebungsvariablen kommen ins unterste Feld. Der Passwortschutz ist kostenpflichtig." },
        { p: "Vom Container geschriebene Dateien überleben kein neues Deployment. Nutzen Sie ein Volume für Uploads und eine verwaltete Datenbank für Datensätze." },
      ] },
    ],
  },
  fr: {
    title: "Déployer une application Node.js avec Docker",
    description: "Un Dockerfile Node.js qui fonctionne et le piège le plus courant : le conteneur tourne mais ne répond pas. Symptôme, cause et correction.",
    keyword: "hébergement Node.js",
    intro: "L’application tourne chez vous, le build passe, mais le conteneur déployé ne répond pas. Cet article règle ce cas : un Dockerfile testé, puis l’erreur de port et d’adresse, puis les autres symptômes fréquents.",
    sections: [
      { heading: "Un Dockerfile à copier", body: [
        { code: dockerfile, label: "Dockerfile" },
        { p: "Committez package-lock.json, sinon npm ci s’arrête avec une erreur « EUSAGE ». Avec une étape de compilation comme TypeScript, il vous faut les dépendances de développement : compilez dans une étape séparée et ne copiez que le résultat dans cette image. USER node exécute le processus avec l’utilisateur node plutôt qu’en root." },
      ] },
      { heading: "Adresse 0.0.0.0, port identique au réglage", body: [
        { code: server, label: "server.js" },
        { diagram: { kind: "port", path: ["Internet", "Proxy HTTPS", "Conteneur :3000"], cases: [
          { code: "listen(3000, \"127.0.0.1\")", note: "Seules les connexions venant du conteneur lui-même sont acceptées. Le proxy ne l’atteint pas.", ok: false },
          { code: "listen(3000, \"0.0.0.0\")", note: "Les connexions venant de l’extérieur sont aussi acceptées.", ok: true },
        ] }, caption: "La requête arrive au conteneur depuis l’extérieur." },
        { p: "Nous l’avons essayé avec l’image ci-dessus en ne changeant que l’adresse. Dans les deux cas l’application affichait « listening » et restait debout, et une requête lancée depuis le conteneur passait." },
        { code: demo("listen(port, \"127.0.0.1\")", "listen(port, \"0.0.0.0\")"), label: "docker run -p 3999:3000" },
        { p: "Le champ Port du panneau, la variable PORT et le numéro utilisé dans le code doivent être identiques." },
      ] },
      { heading: "Comment l’erreur apparaît sur DeployVera", body: [
        { p: "Le journal de build se termine par « New container is not healthy, rolling back to the old container » et la version précédente est rétablie. La barre de progression indique que l’application n’a pas pu démarrer." },
        { shot: "build-port", alt: "État du build : l’application n’a pas pu démarrer, vérifiez la commande de démarrage, le port et les variables, étape 6 sur 7", caption: "Le build a réussi, le démarrage a échoué (journal d’exemple)." },
        { table: { head: ["Ce que dit le journal", "Cause", "Correction"], rows: [
          ["not healthy, rolling back", "Écoute sur localhost, mauvais port, ou le processus s’arrête au démarrage", "0.0.0.0 et le même port ; lisez la première erreur au-dessus"],
          ["Missing script: \"start\"", "Pas de script start dans package.json", "Ajoutez start ou lancez le fichier avec CMD"],
          ["npm error code EUSAGE", "npm ci ne trouve pas de fichier de verrouillage", "Committez package-lock.json"],
          ["Node.js v22.11.0 is not supported", "Version de Node trop ancienne dans le build automatique", "Augmentez RAILPACK_NODE_VERSION ou fixez la version dans un Dockerfile"],
          ["EACCES ou EROFS", "Écriture dans un répertoire non inscriptible", "/tmp pour le temporaire, un volume pour ce qui doit rester"],
        ] } },
      ], links: [{ label: "Toutes les erreurs de build", href: "/docs/en/build-errors" }] },
      { heading: "Les secrets restent hors de l’image", body: [
        { p: "Saisissez des valeurs comme DATABASE_URL dans le champ sous « Réglages avancés » au moment de créer le déploiement. Ajoutez .env à .dockerignore pour que COPY . . ne l’embarque pas dans l’image." },
        { shot: "wizard-advanced", alt: "Réglages avancés : répertoire de build, chemin du Dockerfile, protection par mot de passe et variables d’environnement", caption: "Les variables d’environnement vont dans le dernier champ. La protection par mot de passe est payante." },
        { p: "Les fichiers écrits par le conteneur ne survivent pas à un nouveau déploiement. Prévoyez un volume pour les envois et une base gérée pour les enregistrements." },
      ] },
    ],
  },
  zh: {
    title: "使用 Docker 部署 Node.js 应用",
    description: "一个可用的 Node.js Dockerfile，以及最常见的问题：容器在运行却没有响应。现象、原因和解决办法。",
    keyword: "Node.js 托管",
    intro: "应用在你电脑上能跑，构建也通过了，部署后的容器却没有响应。本文解决这个问题：先给出实测过的 Dockerfile，再讲端口和地址的错误，最后是其他常见现象。",
    sections: [
      { heading: "可以直接复制的 Dockerfile", body: [
        { code: dockerfile, label: "Dockerfile" },
        { p: "请把 package-lock.json 提交到仓库，否则 npm ci 会以“EUSAGE”错误停止。如果有 TypeScript 这类编译步骤，就需要开发依赖：在单独的阶段编译，只把产物复制到这个镜像。USER node 让进程用镜像自带的 node 用户运行，而不是 root。" },
      ] },
      { heading: "地址用 0.0.0.0，端口与设置一致", body: [
        { code: server, label: "server.js" },
        { diagram: { kind: "port", path: ["互联网", "HTTPS 代理", "容器 :3000"], cases: [
          { code: "listen(3000, \"127.0.0.1\")", note: "只接受容器内部发起的连接，代理访问不到。", ok: false },
          { code: "listen(3000, \"0.0.0.0\")", note: "也接受来自外部的连接。", ok: true },
        ] }, caption: "请求是从容器外部进来的。" },
        { p: "我们用上面的镜像试过，只改监听地址。两种情况下应用都打印“listening”并保持运行，从容器内部发请求也都成功。" },
        { code: demo("listen(port, \"127.0.0.1\")", "listen(port, \"0.0.0.0\")"), label: "docker run -p 3999:3000" },
        { p: "面板中的端口字段、PORT 变量和代码监听的端口号必须一致。" },
      ] },
      { heading: "在 DeployVera 上是什么样子", body: [
        { p: "构建日志末尾出现“New container is not healthy, rolling back to the old container”，并回退到上一个版本。进度条显示应用无法启动。" },
        { shot: "build-port", alt: "构建状态：应用无法启动，请检查启动命令、端口和环境变量，第 6 步，共 7 步", caption: "构建通过，启动步骤失败（示例日志）。" },
        { table: { head: ["日志内容", "原因", "处理办法"], rows: [
          ["not healthy, rolling back", "只监听 localhost、端口不对，或进程启动时退出", "改用 0.0.0.0 和相同端口；查看该行之前的第一条错误"],
          ["Missing script: \"start\"", "package.json 没有 start 脚本", "添加 start，或用 CMD 直接运行文件"],
          ["npm error code EUSAGE", "npm ci 找不到锁文件", "提交 package-lock.json"],
          ["Node.js v22.11.0 is not supported", "自动构建使用的 Node 版本过旧", "提高 RAILPACK_NODE_VERSION，或在 Dockerfile 中固定版本"],
          ["EACCES 或 EROFS", "写入了不可写的目录", "临时文件用 /tmp，需要保留的文件用 volume"],
        ] } },
      ], links: [{ label: "全部构建错误", href: "/docs/en/build-errors" }] },
      { heading: "密钥不要打进镜像", body: [
        { p: "创建部署时，在“高级设置”的输入框里填写 DATABASE_URL 之类的值。把 .env 写进 .dockerignore，避免 COPY . . 把它复制进镜像。" },
        { shot: "wizard-advanced", alt: "高级设置：构建目录、Dockerfile 路径、密码保护和环境变量输入框", caption: "环境变量填在最下面的框里。密码保护属于付费功能。" },
        { p: "容器写入的文件在重新部署后不会保留。上传文件用 volume，记录数据用托管数据库。" },
      ] },
    ],
  },
};
