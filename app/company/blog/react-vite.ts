import type { Language } from "../../i18n/config";
import type { BlogPost } from "../blog-posts";

type Post = Pick<BlogPost, "title" | "description" | "keyword" | "intro" | "sections">;

// Run in nginx:alpine against a Vite build; the status codes are what curl returned.
const nginx = `server {
  listen 80;
  root /usr/share/nginx/html;

  location /assets/ {
    try_files $uri =404;
  }

  location / {
    try_files $uri $uri/ /index.html;
  }
}`;

const dockerfile = `FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
ARG VITE_API_URL
RUN npm run build

FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html`;

const before = `$ curl -s -o /dev/null -w "%{http_code}\\n" http://localhost:3998/
200
$ curl -s -o /dev/null -w "%{http_code}\\n" http://localhost:3998/about
404`;

const after = `/              200
/about         200
/assets/nope.js 404`;

const leak = `# src/main.js
console.log(import.meta.env.VITE_API_URL, import.meta.env.VITE_API_KEY,
            import.meta.env.DATABASE_URL);

$ VITE_API_URL=https://api.example.test \\
  VITE_API_KEY=sk_test_DEMO123 \\
  DATABASE_URL=postgres://user:pass@db/app npx vite build

$ grep -o "sk_test_DEMO123" dist/assets/*.js
sk_test_DEMO123
$ grep -c "postgres://" dist/assets/*.js
0`;

const viteEnv = "https://vite.dev/guide/env-and-mode";

export const reactVitePost: Record<Language, Post> = {
  tr: {
    title: "React ve Vite Sitesini Yayınlama: 404 ve Ortam Değişkenleri",
    description: "Vite projesini GitHub’dan statik site olarak yayınlayın, yenilemede çıkan 404’ü düzeltin ve hangi ortam değişkenlerinin tarayıcıya gittiğini görün.",
    keyword: "React Vite site yayınlama",
    intro: "Vite ile yazılmış bir arayüz derlendiğinde elinizde HTML, CSS ve JavaScript dosyaları kalır. Yayınlamak kolaydır. Sorun çoğu zaman sonra çıkar: alt sayfa yenilenince 404 gelir ya da gizli sanılan bir anahtar tarayıcıda görünür.",
    sections: [
      { heading: "Statik site olarak yayınlamak", body: [
        { p: "Panelde yeni dağıtım açıp depoyu ve dalı seçin. İnceleme projeyi statik site olarak bulursa yayın klasörü /dist gelir. Bulmazsa “Yöntemi değiştir” ile statik siteyi siz seçin." },
        { shot: "static-settings", alt: "Panelde Projenizi bulduk kartı: statik site, yayın klasörü /dist", caption: "Örnek bir depoyla algılama sonucu." },
        { p: "vite.config dosyasında build.outDir değiştirdiyseniz “Gelişmiş ayarlar” altındaki yayın klasörünü de aynı yapın." },
        { shot: "static-publish", alt: "Gelişmiş ayarlarda Yayın klasörü alanı, değeri /dist", caption: "Yayın klasörü, derlemenin dosya ürettiği yerdir." },
      ] },
      { heading: "Alt sayfayı yenileyince neden 404 gelir?", body: [
        { p: "React Router gibi bir istemci yönlendiricide /about diye bir dosya yoktur; o sayfayı tarayıcıdaki JavaScript çizer. Sunucudan doğrudan /about istendiğinde dosya arar ve bulamaz. dist klasörünü varsayılan ayarlı bir Nginx’e koyup denedik:" },
        { code: before, label: "Varsayılan nginx:alpine" },
        { p: "Çözüm, bulunamayan sayfa isteklerine index.html döndürmektir. /assets/ altını ayrı tuttuk: olmayan bir JavaScript dosyası HTML dönerse hatayı bulmak zorlaşır." },
        { code: nginx, label: "nginx.conf" },
        { code: after, label: "Aynı istekler, yeni ayarla" },
        { p: "DeployVera’nın statik site modu bulunamayan yolları zaten index.html’e yönlendirir, yani bu 404’ü orada görmezsiniz. Bunun öbür yüzü, eksik bir sayfanın da ana sayfayı döndürmesidir. Gerçek 404 istiyorsanız veya sunucu ayarını siz yazmak istiyorsanız Dockerfile yöntemini seçin ve portu 80 yapın:" },
        { code: dockerfile, label: "Dockerfile" },
      ], links: [{ label: "Statik site belgesi", href: "/docs/tr/static-html" }] },
      { heading: "Hangi ortam değişkeni tarayıcıya gider?", body: [
        { p: "Vite, VITE_ ile başlayan değişkenleri derleme sırasında JavaScript paketinin içine yazar. Küçük bir projede denedik:" },
        { code: leak, label: "Terminal (sahte değerler)" },
        { table: { head: ["Değişken", "Pakette var mı?", "Ne konur?"], rows: [
          ["VITE_API_URL", "Evet", "Herkesin görebileceği API adresi"],
          ["VITE_API_KEY", "Evet", "Gizli anahtar konmaz"],
          ["DATABASE_URL", "Hayır, kodda undefined", "Arayüzde değil, sunucu tarafında kullanılır"],
        ] } },
        { p: "Gizli anahtar isteyen bir servisi arayüzden çağırmayın; çağrıyı kendi API’niz yapsın. VITE_ değerlerini ilk derlemeden önce “Başlangıç ortam değişkenleri” alanına yazın." },
        { shot: "static-env", alt: "Başlangıç ortam değişkenleri alanında VITE_API_URL=https://api.example.test", caption: "Değer derlemeden önce kaydedilir." },
        { p: "Değer derleme anında gömüldüğü için sonradan değiştirirseniz yeniden derlemeniz gerekir. Dockerfile kullanıyorsanız değeri yukarıdaki gibi ARG ile içeri alın ve yayındaki sitede doğru geldiğini kontrol edin." },
      ], links: [{ label: "Vite: ortam değişkenleri ve modlar", href: viteEnv }] },
      { heading: "Yayından sonra üç kontrol", body: [
        { steps: [
          "Bir alt sayfayı doğrudan adres çubuğuna yazıp açın, sonra yenileyin.",
          "Tarayıcının geliştirici araçlarında Ağ sekmesine bakın; API istekleri localhost’a gitmemeli.",
          "Derlenen JavaScript’te gizli bir değer arayın. Bulursanız o anahtarı iptal edip yenisini üretin.",
        ] },
      ] },
    ],
  },
  en: {
    title: "Deploy a React and Vite Site: 404s and Environment Variables",
    description: "Publish a Vite project from GitHub as a static site, fix the 404 on refresh and see which environment variables end up in the browser.",
    keyword: "deploy React Vite site",
    intro: "Building a Vite front end leaves you with HTML, CSS and JavaScript files. Publishing them is easy. The trouble usually comes later: a subpage returns 404 on refresh, or a key you thought was secret shows up in the browser.",
    sections: [
      { heading: "Publishing as a static site", body: [
        { p: "Open a new deployment in the panel and pick the repository and branch. If the inspection finds a static site, the publish folder is set to /dist. If it does not, choose static site yourself under “Change method”." },
        { shot: "static-settings", alt: "Panel card saying the project was found: static site, publish folder /dist", caption: "Detection result with a sample repository." },
        { p: "If you changed build.outDir in vite.config, set the same publish folder under “Advanced settings”." },
        { shot: "static-publish", alt: "Publish folder field in advanced settings with the value /dist", caption: "The publish folder is where the build writes its files." },
      ] },
      { heading: "Why does a subpage return 404 on refresh?", body: [
        { p: "With a client router such as React Router there is no file called /about; JavaScript in the browser draws that page. When the server is asked for /about directly, it looks for a file and finds none. We put a dist folder into an Nginx with default settings:" },
        { code: before, label: "Default nginx:alpine" },
        { p: "The fix is to answer unknown page requests with index.html. We kept /assets/ separate: a missing JavaScript file that returns HTML is hard to track down." },
        { code: nginx, label: "nginx.conf" },
        { code: after, label: "Same requests, new configuration" },
        { p: "DeployVera’s static site mode already sends unknown paths to index.html, so you will not see this 404 there. The flip side is that a missing page also returns the home page. If you need real 404s or want to write the server configuration yourself, choose the Dockerfile method and set port 80:" },
        { code: dockerfile, label: "Dockerfile" },
      ], links: [{ label: "Static site documentation", href: "/docs/en/static-html" }] },
      { heading: "Which environment variables reach the browser?", body: [
        { p: "Vite writes variables that start with VITE_ into the JavaScript bundle at build time. We tried it on a small project:" },
        { code: leak, label: "Terminal (fake values)" },
        { table: { head: ["Variable", "In the bundle?", "What goes in it"], rows: [
          ["VITE_API_URL", "Yes", "An API address anyone may see"],
          ["VITE_API_KEY", "Yes", "Never a secret key"],
          ["DATABASE_URL", "No, undefined in the code", "Used on the server, not in the front end"],
        ] } },
        { p: "Do not call a service that needs a secret key from the front end; let your own API make that call. Enter VITE_ values in “Initial environment variables” before the first build." },
        { shot: "static-env", alt: "Initial environment variables field containing VITE_API_URL=https://api.example.test", caption: "The value is saved before the build." },
        { p: "Because the value is baked in at build time, changing it later means building again. With a Dockerfile, pass it in with ARG as above and check on the live site that it arrived." },
      ], links: [{ label: "Vite: env variables and modes", href: viteEnv }] },
      { heading: "Three checks after publishing", body: [
        { steps: [
          "Type a subpage straight into the address bar, then refresh it.",
          "Open the Network tab in the browser tools; API requests must not go to localhost.",
          "Search the built JavaScript for secrets. If you find one, revoke that key and create a new one.",
        ] },
      ] },
    ],
  },
  de: {
    title: "React- und Vite-Seite veröffentlichen: 404 und Umgebungsvariablen",
    description: "Veröffentlichen Sie ein Vite-Projekt aus GitHub als statische Website, beheben Sie den 404 beim Neuladen und sehen Sie, welche Variablen im Browser landen.",
    keyword: "React Vite Website veröffentlichen",
    intro: "Nach dem Build eines Vite-Frontends bleiben HTML-, CSS- und JavaScript-Dateien übrig. Sie zu veröffentlichen ist einfach. Probleme zeigen sich meist später: Eine Unterseite liefert beim Neuladen 404, oder ein vermeintlich geheimer Schlüssel ist im Browser sichtbar.",
    sections: [
      { heading: "Als statische Website veröffentlichen", body: [
        { p: "Legen Sie im Panel ein neues Deployment an und wählen Sie Repository und Branch. Erkennt die Prüfung eine statische Website, steht der Veröffentlichungsordner auf /dist. Andernfalls wählen Sie die statische Website selbst über „Methode ändern“." },
        { shot: "static-settings", alt: "Karte im Panel: Projekt gefunden, statische Website, Veröffentlichungsordner /dist", caption: "Erkennungsergebnis mit einem Beispiel-Repository." },
        { p: "Haben Sie build.outDir in vite.config geändert, tragen Sie unter „Erweiterte Einstellungen“ denselben Ordner ein." },
        { shot: "static-publish", alt: "Feld Veröffentlichungsordner in den erweiterten Einstellungen mit dem Wert /dist", caption: "In diesen Ordner schreibt der Build seine Dateien." },
      ] },
      { heading: "Warum liefert eine Unterseite beim Neuladen 404?", body: [
        { p: "Bei einem Client-Router wie React Router gibt es keine Datei /about; das JavaScript im Browser zeichnet diese Seite. Wird /about direkt angefragt, sucht der Server eine Datei und findet keine. Wir haben einen dist-Ordner in ein Nginx mit Standardeinstellungen gelegt:" },
        { code: before, label: "nginx:alpine mit Standardeinstellungen" },
        { p: "Die Lösung: Unbekannte Seitenanfragen mit index.html beantworten. /assets/ bleibt getrennt, denn eine fehlende JavaScript-Datei, die HTML liefert, ist schwer zu finden." },
        { code: nginx, label: "nginx.conf" },
        { code: after, label: "Dieselben Anfragen, neue Konfiguration" },
        { p: "Der statische Modus von DeployVera leitet unbekannte Pfade bereits auf index.html um, dort sehen Sie diesen 404 also nicht. Die Kehrseite: Auch eine fehlende Seite liefert die Startseite. Brauchen Sie echte 404-Antworten oder eine eigene Serverkonfiguration, wählen Sie die Methode Dockerfile und Port 80:" },
        { code: dockerfile, label: "Dockerfile" },
      ], links: [{ label: "Dokumentation zu statischen Websites", href: "/docs/en/static-html" }] },
      { heading: "Welche Umgebungsvariablen erreichen den Browser?", body: [
        { p: "Vite schreibt Variablen, die mit VITE_ beginnen, beim Build in das JavaScript-Bundle. Wir haben es an einem kleinen Projekt ausprobiert:" },
        { code: leak, label: "Terminal (erfundene Werte)" },
        { table: { head: ["Variable", "Im Bundle?", "Was gehört hinein"], rows: [
          ["VITE_API_URL", "Ja", "Eine API-Adresse, die jeder sehen darf"],
          ["VITE_API_KEY", "Ja", "Kein geheimer Schlüssel"],
          ["DATABASE_URL", "Nein, im Code undefined", "Wird auf dem Server genutzt, nicht im Frontend"],
        ] } },
        { p: "Rufen Sie Dienste, die einen geheimen Schlüssel verlangen, nicht aus dem Frontend auf; das übernimmt Ihre eigene API. Tragen Sie VITE_-Werte vor dem ersten Build unter „Anfängliche Umgebungsvariablen“ ein." },
        { shot: "static-env", alt: "Feld für anfängliche Umgebungsvariablen mit VITE_API_URL=https://api.example.test", caption: "Der Wert wird vor dem Build gespeichert." },
        { p: "Da der Wert beim Build eingebaut wird, müssen Sie nach einer Änderung neu bauen. Mit Dockerfile übergeben Sie ihn wie oben per ARG und prüfen auf der Live-Seite, ob er angekommen ist." },
      ], links: [{ label: "Vite: Umgebungsvariablen und Modi", href: viteEnv }] },
      { heading: "Drei Prüfungen nach der Veröffentlichung", body: [
        { steps: [
          "Geben Sie eine Unterseite direkt in die Adresszeile ein und laden Sie sie neu.",
          "Sehen Sie im Netzwerk-Tab der Entwicklertools nach: API-Anfragen dürfen nicht an localhost gehen.",
          "Durchsuchen Sie das gebaute JavaScript nach Geheimnissen. Finden Sie eines, sperren Sie den Schlüssel und erzeugen Sie einen neuen.",
        ] },
      ] },
    ],
  },
  fr: {
    title: "Publier un site React et Vite : erreurs 404 et variables",
    description: "Publiez un projet Vite depuis GitHub en site statique, corrigez le 404 au rechargement et voyez quelles variables d’environnement arrivent dans le navigateur.",
    keyword: "déployer un site React Vite",
    intro: "Une fois compilé, un front-end Vite se résume à des fichiers HTML, CSS et JavaScript. Les publier est simple. Les ennuis arrivent souvent après : une sous-page renvoie 404 au rechargement, ou une clé que vous pensiez secrète apparaît dans le navigateur.",
    sections: [
      { heading: "Publier en site statique", body: [
        { p: "Ouvrez un nouveau déploiement dans le panneau et choisissez le dépôt et la branche. Si l’analyse détecte un site statique, le dossier publié est /dist. Sinon, choisissez vous-même le site statique avec « Changer de méthode »." },
        { shot: "static-settings", alt: "Carte du panneau : projet détecté, site statique, dossier publié /dist", caption: "Résultat de la détection avec un dépôt d’exemple." },
        { p: "Si vous avez modifié build.outDir dans vite.config, indiquez le même dossier dans « Paramètres avancés »." },
        { shot: "static-publish", alt: "Champ du dossier publié dans les paramètres avancés, valeur /dist", caption: "C’est le dossier dans lequel le build écrit ses fichiers." },
      ] },
      { heading: "Pourquoi une sous-page renvoie-t-elle 404 au rechargement ?", body: [
        { p: "Avec un routeur côté client comme React Router, aucun fichier ne s’appelle /about : c’est le JavaScript du navigateur qui affiche la page. Quand on demande /about directement, le serveur cherche un fichier et n’en trouve pas. Nous avons placé un dossier dist dans un Nginx aux réglages par défaut :" },
        { code: before, label: "nginx:alpine par défaut" },
        { p: "La correction consiste à répondre index.html aux pages inconnues. Nous avons traité /assets/ à part : un fichier JavaScript manquant qui renvoie du HTML est difficile à repérer." },
        { code: nginx, label: "nginx.conf" },
        { code: after, label: "Mêmes requêtes, nouvelle configuration" },
        { p: "Le mode site statique de DeployVera redirige déjà les chemins inconnus vers index.html : vous n’y verrez pas ce 404. En contrepartie, une page manquante renvoie aussi l’accueil. Si vous voulez de vrais 404 ou écrire vous-même la configuration du serveur, choisissez la méthode Dockerfile avec le port 80 :" },
        { code: dockerfile, label: "Dockerfile" },
      ], links: [{ label: "Documentation des sites statiques", href: "/docs/en/static-html" }] },
      { heading: "Quelles variables d’environnement arrivent dans le navigateur ?", body: [
        { p: "Au moment du build, Vite écrit dans le bundle JavaScript les variables qui commencent par VITE_. Nous l’avons vérifié sur un petit projet :" },
        { code: leak, label: "Terminal (valeurs fictives)" },
        { table: { head: ["Variable", "Dans le bundle ?", "Que mettre dedans"], rows: [
          ["VITE_API_URL", "Oui", "Une adresse d’API que tout le monde peut voir"],
          ["VITE_API_KEY", "Oui", "Jamais de clé secrète"],
          ["DATABASE_URL", "Non, undefined dans le code", "Utilisée côté serveur, pas dans le front-end"],
        ] } },
        { p: "N’appelez pas depuis le front-end un service qui exige une clé secrète ; laissez votre propre API le faire. Saisissez les valeurs VITE_ dans « Variables d’environnement initiales » avant le premier build." },
        { shot: "static-env", alt: "Champ des variables d’environnement initiales contenant VITE_API_URL=https://api.example.test", caption: "La valeur est enregistrée avant le build." },
        { p: "Comme la valeur est figée au build, la modifier impose de reconstruire. Avec un Dockerfile, transmettez-la par ARG comme ci-dessus et vérifiez sur le site en ligne qu’elle est bien arrivée." },
      ], links: [{ label: "Vite : variables d’environnement et modes", href: viteEnv }] },
      { heading: "Trois vérifications après la publication", body: [
        { steps: [
          "Saisissez une sous-page directement dans la barre d’adresse, puis rechargez-la.",
          "Ouvrez l’onglet Réseau des outils du navigateur : aucune requête API ne doit partir vers localhost.",
          "Cherchez des secrets dans le JavaScript compilé. Si vous en trouvez un, révoquez la clé et créez-en une autre.",
        ] },
      ] },
    ],
  },
  zh: {
    title: "发布 React 和 Vite 网站：404 与环境变量",
    description: "把 Vite 项目从 GitHub 发布为静态网站，解决刷新时的 404，并弄清哪些环境变量会进入浏览器。",
    keyword: "部署 React Vite 网站",
    intro: "Vite 前端构建完成后，只剩下 HTML、CSS 和 JavaScript 文件，发布并不难。问题往往出现在之后：刷新子页面得到 404，或者你以为保密的密钥出现在浏览器里。",
    sections: [
      { heading: "按静态网站发布", body: [
        { p: "在面板中新建部署，选择仓库和分支。如果检查识别出静态网站，发布目录会是 /dist；否则请通过“更改方式”自行选择静态网站。" },
        { shot: "static-settings", alt: "面板卡片显示已识别项目：静态网站，发布目录 /dist", caption: "示例仓库的识别结果。" },
        { p: "如果你在 vite.config 中改过 build.outDir，请在“高级设置”里填写相同的目录。" },
        { shot: "static-publish", alt: "高级设置中的发布目录字段，值为 /dist", caption: "构建产物写入的就是这个目录。" },
      ] },
      { heading: "刷新子页面为什么会 404？", body: [
        { p: "使用 React Router 这类客户端路由时，并不存在名为 /about 的文件，页面由浏览器里的 JavaScript 渲染。直接向服务器请求 /about，它会去找文件却找不到。我们把 dist 目录放进默认配置的 Nginx 试了一下：" },
        { code: before, label: "默认的 nginx:alpine" },
        { p: "解决办法是对未知页面返回 index.html。/assets/ 要单独处理：缺失的 JavaScript 文件如果返回 HTML，很难排查。" },
        { code: nginx, label: "nginx.conf" },
        { code: after, label: "同样的请求，新配置" },
        { p: "DeployVera 的静态网站模式本来就把找不到的路径指向 index.html，所以在那里不会遇到这个 404。代价是缺失的页面也会返回首页。如果你需要真正的 404，或想自己写服务器配置，请选择 Dockerfile 方式并把端口设为 80：" },
        { code: dockerfile, label: "Dockerfile" },
      ], links: [{ label: "静态网站文档", href: "/docs/en/static-html" }] },
      { heading: "哪些环境变量会进入浏览器？", body: [
        { p: "Vite 在构建时把以 VITE_ 开头的变量写进 JavaScript 包。我们用一个小项目做了验证：" },
        { code: leak, label: "终端（虚构的值）" },
        { table: { head: ["变量", "在包里吗？", "应该放什么"], rows: [
          ["VITE_API_URL", "在", "任何人都能看的 API 地址"],
          ["VITE_API_KEY", "在", "绝不能放密钥"],
          ["DATABASE_URL", "不在，代码里是 undefined", "在服务器端使用，不在前端使用"],
        ] } },
        { p: "需要密钥的服务不要从前端调用，交给你自己的 API。请在首次构建前把 VITE_ 的值填进“初始环境变量”。" },
        { shot: "static-env", alt: "初始环境变量字段中填写了 VITE_API_URL=https://api.example.test", caption: "该值在构建前保存。" },
        { p: "值在构建时写死，之后修改需要重新构建。使用 Dockerfile 时，像上面那样用 ARG 传入，并在线上网站确认值已生效。" },
      ], links: [{ label: "Vite：环境变量与模式", href: viteEnv }] },
      { heading: "发布后的三项检查", body: [
        { steps: [
          "在地址栏直接输入一个子页面地址，然后刷新。",
          "打开浏览器开发者工具的网络面板，API 请求不应指向 localhost。",
          "在构建后的 JavaScript 里搜索机密。如果找到，立即吊销该密钥并重新生成。",
        ] },
      ] },
    ],
  },
};
