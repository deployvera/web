/**
 * Copy of the GEO/SEO landing guides: n8n hosting (tr + en), MCP server hosting (en).
 *
 * Truth sources: app/docs/facts.ts, app/data/offer-copy.ts, the docs articles
 * `database-and-worker`, `persistence`, `backups`, and host-api (Git-repo deployments only,
 * no volume setting in the panel, WebSockets are a paid-plan feature). Prices and limits
 * days are never written here: the pages link to /docker and the live catalog.
 * External sources were read on 2026-11-25 (see `sources`).
 */
import type { GuideCopy } from "./migration-guide";

export const N8N_PATHS = { tr: "/tr/n8n-sunucu", en: "/n8n-hosting" } as const;
export const MCP_HOSTING_PATH = "/mcp-server-hosting" as const;

const N8N_DOCKERFILE = `# Dockerfile (the only file the repository needs)
FROM docker.n8n.io/n8nio/n8n:<version you have tested>`;

const N8N_ENV = `N8N_ENCRYPTION_KEY=<long random string; keep a copy somewhere safe>
DB_TYPE=postgresdb
DB_POSTGRESDB_HOST=<host from the database connection URL>
DB_POSTGRESDB_PORT=<port from the URL>
DB_POSTGRESDB_DATABASE=<database name from the URL>
DB_POSTGRESDB_USER=<user from the URL>
DB_POSTGRESDB_PASSWORD=<password from the URL>
N8N_PORT=5678
N8N_PROTOCOL=https
N8N_HOST=n8n.example.com
WEBHOOK_URL=https://n8n.example.com/
N8N_PROXY_HOPS=1`;

const N8N_SOURCES = [
  { url: "https://docs.n8n.io/hosting/configuration/environment-variables/deployment/", retrievedAt: "2026-11-25" },
  { url: "https://docs.n8n.io/hosting/configuration/supported-databases-settings/", retrievedAt: "2026-11-25" },
  { url: "https://docs.n8n.io/hosting/configuration/configuration-examples/webhook-url/", retrievedAt: "2026-11-25" },
  { url: "https://n8n.io/pricing/", retrievedAt: "2026-11-25" },
  { url: "https://github.com/n8n-io/n8n/blob/master/LICENSE.md", retrievedAt: "2026-11-25" },
  { url: "https://coolify.io/docs/services/n8n", retrievedAt: "2026-11-25" },
];

export const n8nCopy: { tr: GuideCopy; en: GuideCopy } = {
  en: {
    title: "Managed n8n Hosting at a Fixed Monthly Price — DeployVera",
    description: "Run n8n always on as a Docker app with managed PostgreSQL, your own domain with HTTPS and scheduled daily backups. Fixed monthly price; first setup together.",
    eyebrow: "DeployVera · n8n hosting",
    heading: "Managed n8n hosting at a fixed monthly price",
    intro: "DeployVera runs the platform: the always-on container, the proxy, HTTPS for your domain, managed PostgreSQL and scheduled backups. You run n8n itself: its version, workflows and credentials. There is no one-click n8n template. You deploy n8n's official Docker image from a small Git repository, and for Studio and Agency customers the first deployment is set up together.",
    author: "Yusuf Celal Çelik · DeployVera founder", reviewed: "Last reviewed", pricing: "See plans",
    blocks: [
      { heading: "Who this fits", tone: "fit", items: [
        "Agencies and founders who run n8n flows for clients and want webhooks that answer 24/7 on a stable HTTPS address.",
        "Teams that prefer one fixed monthly plan over a bill that grows with executions.",
        "People who can edit environment variables and a one-line Dockerfile, or who want the first deployment done with them.",
      ] },
      { heading: "What you get", tone: "fit", items: [
        "A container that keeps running: no idle sleep and no scale to zero.",
        "Your own domain with HTTPS; DeployVera gives the DNS records to create and issues the certificate.",
        "A managed PostgreSQL database on the private network of your service, kept apart from the app container so a redeploy does not reset it.",
        "An automatic daily PostgreSQL backup (the last 7 are kept on the server) and an instant backup download up to 256 MB.",
        "Build and runtime logs in the panel, and rollback to an earlier deployment.",
      ] },
      { heading: "Where it does not fit", tone: "limit", items: [
        "Queue mode with separate worker processes is not documented or tested here. This page covers one n8n instance.",
        "No contractual SLA. Resources (vCPU, RAM, disk) are a shared pool per service; a heavy workflow can use all of it.",
        "Any scheduled backup can be restored from the panel; only PostgreSQL has self-service download and restore from a file.",
        "The app filesystem is not treated as persistent storage. Do not rely on n8n's filesystem binary-data mode or on the ~/.n8n folder; everything that matters lives in PostgreSQL and in the encryption key you set.",
        "WebSockets work on paid plans. On a free-plan service the edge may refuse them (HTTP 426); in that case set N8N_PUSH_BACKEND=sse.",
        "You update n8n yourself by changing the version tag in the Dockerfile and redeploying.",
      ] },
    ],
    mapHeading: "Where else people run n8n",
    mapIntro: "Descriptive, not a ranking. Prices change; every row names where the facts were read.",
    mapColumns: ["Option", "Who runs what", "Price model and what to check"],
    mapRows: [
      ["n8n Cloud", "n8n hosts and operates the instance.", "Plans (Starter, Pro, Business, Enterprise) are priced by monthly workflow executions; on 2026-11-25 Starter was listed at 20 EUR a month billed annually with 2.5K executions (n8n.io/pricing). Check the execution limit against your flows."],
      ["Self-managed server with Coolify", "You rent and maintain the server, the operating system and Coolify. Coolify lists n8n in SQLite, PostgreSQL, and PostgreSQL plus Redis worker variants (coolify.io/docs/services/n8n).", "You pay for the server, and updates, backups and monitoring are your work. Strong fit if you want full control and already run servers."],
      ["n8n Community Edition on a plain VPS", "You run everything: Docker, reverse proxy, TLS, database, updates and backups. n8n lists a self-hosted Community Edition on GitHub (n8n.io/pricing).", "Cost is the VPS. The cheapest option if you have the time to maintain it."],
      ["DeployVera", "DeployVera runs servers, proxy, HTTPS and PostgreSQL; you run n8n and its workflows.", "One fixed monthly plan, no per-execution fee; amounts are on the plans page. No queue mode guidance, no SLA, no one-click template."],
    ],
    stepsHeading: "Set up n8n on DeployVera",
    stepsIntro: "Variable names are taken from n8n's documentation (retrieved 2026-11-25). Check the page for your n8n version, because names can change between releases.",
    steps: [
      { title: "Create a small repository", body: "Create a GitHub or GitLab repository containing only a Dockerfile that starts from n8n's official image. DeployVera builds from Git, so there is no field for pasting an image name. Pin a version tag you have tested instead of latest.", code: N8N_DOCKERFILE },
      { title: "Create the PostgreSQL database", body: "In the panel open Databases, choose PostgreSQL and create it in your service. Copy the connection URL (postgres://user:password@host:port/name). It is a private address that only applications in the same service can reach. n8n takes the parts as separate variables, so split the URL." },
      { title: "Create the application", body: "In the new-application wizard pick the repository and branch, choose the Dockerfile build method and set the port to 5678. Leave the access mode on public. The database counts against the database quota and n8n uses one application slot." },
      { title: "Set the environment variables", body: "Add these in the advanced settings. Generate N8N_ENCRYPTION_KEY once and keep a copy: n8n uses it to encrypt the credentials stored in the database, and without it a restored database cannot decrypt them. N8N_PROXY_HOPS=1 tells n8n it runs behind one reverse proxy.", code: N8N_ENV },
      { title: "Attach your domain, then set the URLs", body: "Start the verification for your domain in the panel and create the DNS records it shows; HTTPS is issued for the domain. Use the final domain in N8N_HOST and WEBHOOK_URL: behind a proxy n8n otherwise builds webhook URLs from its internal port. Newer n8n releases may name the variable N8N_WEBHOOK_URL; follow the n8n docs for your version. Redeploy after changing them." },
      { title: "Open n8n and test a webhook", body: "Open the domain, create the owner account, the database is backed up automatically every day. Create a test workflow with a webhook trigger and call its production URL from outside to confirm that HTTPS and the path work." },
    ],
    notesHeading: "Notes and sources",
    notes: [
      "License: n8n is distributed under n8n's Sustainable Use License, which allows use for your own internal business purposes or for non-commercial use and restricts passing the software on to others (n8n LICENSE.md). Whether offering n8n to a client as a paid service is allowed is for you to confirm with n8n or a lawyer. The licence obligation stays with the customer, and DeployVera gives no legal advice.",
      "DeployVera has not published a measured timeout for long-running requests. If your workflows answer webhooks after a long time, test that path first.",
      "Current plans, prices and limits are on the plans page.",
    ],
    sourcesLabel: "Sources",
    retrieved: "retrieved",
    sources: N8N_SOURCES,
    related: [
      { to: "/docs/en/database-and-worker", label: "App with a database and a worker" },
      { to: "/docs/en/persistence", label: "Persistent data and redeployment" },
      { to: "/mcp-server-hosting", label: "MCP server hosting" },
      { to: "/en/docker-hosting", label: "Docker hosting" },
    ],
    faqHeading: "Frequently asked questions",
    faq: [
      ["Can I host n8n on DeployVera?", "Yes. Deploy n8n's official Docker image from a repository with a one-line Dockerfile, point it at a managed PostgreSQL database and attach your own domain. n8n uses one application slot and the database counts against the separate database quota."],
      ["Is there a one-click n8n template?", "No. The setup is manual: a Dockerfile, environment variables, a database and a domain. For Studio and Agency customers the first deployment is done together."],
      ["Does my data survive a redeploy?", "Workflows and credentials are stored in PostgreSQL, which is separate from the application container, so redeploying the app does not reset them. Deleting the database or the service can delete data. Keep a copy of N8N_ENCRYPTION_KEY; it is not stored in the database."],
      ["Does n8n go to sleep when idle?", "No. Containers run continuously on DeployVera, so webhooks are answered at any hour. There is no idle sleep and no scale to zero."],
      ["What does it cost?", "A fixed monthly plan, with no fee per execution. The live prices and limits are on the plans page and in the catalog."],
      ["Can I run n8n for my clients?", "Technically yes: one app and one database per client, or several clients per service within its limits. Whether your n8n licence allows offering it as a paid service is your responsibility; see the licence note above."],
      ["How are backups handled?", "The PostgreSQL database is backed up automatically every day; the last 7 are kept on the server. PostgreSQL also has an instant backup download and restore from a file (up to 256 MB, with re-authentication). Any scheduled backup can be restored from the panel."],
      ["Is queue mode with workers supported?", "It is not documented or tested here. DeployVera can run several applications and a Redis database in one service, but this page covers a single n8n instance."],
    ],
    ctaHeading: "Put n8n online, set up together",
    ctaBody: "Start with the entry plan (Studio, paid from day one). We set up the first deployment with you.",
    ctaButton: "Get started",
  },
  tr: {
    title: "n8n Sunucu: Yönetilen n8n Hosting, Sabit Fiyat — DeployVera",
    description: "n8n'i kesintisiz çalıştırın: yönetilen PostgreSQL, kendi alan adınız ve HTTPS, zamanlanmış günlük yedek. Sabit aylık paket; ilk kurulumu birlikte yapalım.",
    eyebrow: "DeployVera · n8n sunucu",
    heading: "Yönetilen n8n sunucusu, sabit aylık fiyat",
    intro: "DeployVera platformu işletir: sürekli çalışan konteyner, proxy, alan adınız için HTTPS, yönetilen PostgreSQL ve zamanlanmış yedek. n8n’in kendisi sizin işinizdir: sürümü, akışları ve kimlik bilgileri. Tek tıkla n8n şablonu yoktur; n8n’in resmî Docker imajı küçük bir Git deposundan yayınlanır. Studio ve Agency müşterilerinde ilk kurulum birlikte yapılır.",
    author: "Yusuf Celal Çelik · DeployVera kurucusu", reviewed: "Son gözden geçirme", pricing: "Paketleri incele",
    blocks: [
      { heading: "Kime uygun?", tone: "fit", items: [
        "Müşterileri için n8n akışı çalıştıran ajanslar ve kurucular; webhook’lar 7/24 sabit bir HTTPS adresinde yanıt verir.",
        "Çalıştırma sayısıyla büyüyen fatura yerine tek sabit aylık paket isteyenler.",
        "Ortam değişkenlerini ve tek satırlık bir Dockerfile’ı düzenleyebilenler ya da ilk kurulumu birlikte yapmak isteyenler.",
      ] },
      { heading: "Ne alırsınız?", tone: "fit", items: [
        "Sürekli çalışan konteyner: boşta uyku ve sıfıra ölçekleme yok.",
        "Kendi alan adınız ve HTTPS; DeployVera oluşturulacak DNS kayıtlarını verir ve sertifikayı düzenler.",
        "Hizmetinizin özel ağında yönetilen PostgreSQL; uygulama konteynerinden ayrıdır, yeniden dağıtım onu sıfırlamaz.",
        "Otomatik günlük PostgreSQL yedeği (sunucuda son 7 tutulur) ve en çok 256 MB anlık yedek indirme.",
        "Panelde build ve çalışma logları, önceki dağıtıma geri alma.",
      ] },
      { heading: "Nerede uygun değil?", tone: "limit", items: [
        "Ayrı işçi süreçleriyle kuyruk modu burada belgelenmedi ve denenmedi. Bu sayfa tek bir n8n örneğini anlatır.",
        "Sözleşmeli SLA yoktur. vCPU, RAM ve disk hizmet başına ortak bir havuzdur; ağır bir akış havuzun tamamını kullanabilir.",
        "Zamanlanmış yedeklerin herhangi birini panelden geri yükleyebilirsiniz; dosyadan indirme ve geri yükleme yalnız PostgreSQL için vardır.",
        "Uygulama dosya sistemi kalıcı depolama sayılmaz. n8n’in dosya sistemi ikili veriyi dosya sisteminde tutan moduna ya da ~/.n8n klasörüne güvenmeyin; önemli olan her şey PostgreSQL’de ve belirlediğiniz şifreleme anahtarındadır.",
        "WebSocket ücretli paketlerde çalışır. Ücretsiz paket hizmetinde uç katman reddedebilir (HTTP 426); o durumda N8N_PUSH_BACKEND=sse kullanın.",
        "n8n’i Dockerfile’daki sürüm etiketini değiştirip yeniden dağıtarak kendiniz güncellersiniz.",
      ] },
    ],
    mapHeading: "n8n’i başka nerede çalıştırırlar?",
    mapIntro: "Sıralama değil, betimlemedir. Fiyatlar değişir; her satır bilginin nereden okunduğunu belirtir.",
    mapColumns: ["Seçenek", "Kim neyi işletir?", "Fiyat modeli ve nelere bakmalı?"],
    mapRows: [
      ["n8n Cloud", "n8n örneği n8n tarafından barındırılır ve işletilir.", "Paketler (Starter, Pro, Business, Enterprise) aylık iş akışı çalıştırma sayısına göre fiyatlanır; 2026-11-25’te Starter yıllık faturalı ayda 20 EUR ve 2,5 bin çalıştırma olarak listelenmişti (n8n.io/pricing). Çalıştırma limitini akışlarınızla karşılaştırın."],
      ["Coolify ile kendi sunucunuz", "Sunucuyu, işletim sistemini ve Coolify’ı siz kiralar ve bakımını yaparsınız. Coolify n8n’i SQLite, PostgreSQL ve PostgreSQL + Redis işçi varyantlarıyla listeler (coolify.io/docs/services/n8n).", "Sunucu bedelini ödersiniz; güncelleme, yedek ve izleme sizin işinizdir. Tam kontrol istiyorsanız ve zaten sunucu işletiyorsanız güçlü bir seçenek."],
      ["Düz bir VPS’te n8n Community Edition", "Docker, ters proxy, TLS, veritabanı, güncelleme ve yedek dâhil her şeyi siz işletirsiniz. n8n, GitHub’da kendi barındırılan bir Community Edition listeler (n8n.io/pricing).", "Maliyet VPS bedelidir. Bakım zamanınız varsa en ucuz yoldur."],
      ["DeployVera", "Sunucuları, proxy’yi, HTTPS’i ve PostgreSQL’i DeployVera işletir; n8n’i ve akışları siz.", "Çalıştırma başına ücret olmayan tek sabit aylık paket; güncel tutarlar paketler sayfasındadır. Kuyruk modu rehberi, SLA ve tek tıkla şablon yoktur."],
    ],
    stepsHeading: "DeployVera’da n8n kurulumu",
    stepsIntro: "Değişken adları n8n dokümantasyonundan alındı (2026-11-25). Sürümler arasında adlar değişebileceğinden kendi n8n sürümünüzün sayfasına bakın.",
    steps: [
      { title: "Küçük bir depo oluşturun", body: "n8n’in resmî imajından başlayan tek bir Dockerfile içeren GitHub veya GitLab deposu oluşturun. DeployVera Git’ten derler; imaj adı yapıştıracağınız bir alan yoktur. latest yerine denediğiniz bir sürüm etiketini sabitleyin.", code: N8N_DOCKERFILE },
      { title: "PostgreSQL veritabanını oluşturun", body: "Panelde Veritabanları sayfasını açın, PostgreSQL seçip hizmetinizde oluşturun. Bağlantı adresini kopyalayın (postgres://kullanici:parola@host:port/ad). Bu özel bir adrestir; yalnız aynı hizmetteki uygulamalar erişir. n8n parçaları ayrı değişken olarak ister; adresi bölün." },
      { title: "Uygulamayı oluşturun", body: "Yeni uygulama sihirbazında depoyu ve dalı seçin, derleme yöntemi olarak Dockerfile’ı seçin ve portu 5678 yapın. Erişim modu herkese açık kalsın. Veritabanı veritabanı kotasından, n8n bir uygulama yuvasından sayılır." },
      { title: "Ortam değişkenlerini girin", body: "Bunları gelişmiş ayarlara ekleyin. N8N_ENCRYPTION_KEY’i bir kez üretin ve bir kopyasını saklayın: n8n veritabanındaki kimlik bilgilerini onunla şifreler; anahtar olmadan geri yüklenen veritabanı çözülemez. N8N_PROXY_HOPS=1, n8n’e tek bir ters proxy arkasında çalıştığını söyler.", code: N8N_ENV },
      { title: "Alan adını bağlayın, sonra adresleri girin", body: "Panelde alan adı doğrulamasını başlatın ve gösterilen DNS kayıtlarını oluşturun; alan adı için HTTPS düzenlenir. N8N_HOST ve WEBHOOK_URL değerlerine nihai alan adını yazın: proxy arkasında n8n aksi halde webhook adreslerini iç portundan üretir. Yeni n8n sürümlerinde değişken N8N_WEBHOOK_URL adını taşıyabilir; kendi sürümünüzün dokümanına uyun. Değiştirdikten sonra yeniden dağıtın." },
      { title: "n8n’i açın ve webhook deneyin", body: "Alan adını açıp sahip hesabını oluşturun, veritabanı her gün otomatik yedeklenir. Webhook tetikleyicili bir deneme akışı oluşturun ve üretim adresini dışarıdan çağırarak HTTPS’in ve yolun çalıştığını doğrulayın." },
    ],
    notesHeading: "Notlar ve kaynaklar",
    notes: [
      "Lisans: n8n, n8n’in Sustainable Use License lisansıyla dağıtılır; yazılımın kendi iç iş amacınızla ya da ticari olmayan amaçla kullanımına izin verir ve başkalarına aktarımı kısıtlar (n8n LICENSE.md). n8n’i bir müşteriye ücretli hizmet olarak sunmanın uygun olup olmadığını n8n’le ya da bir avukatla teyit etmek size aittir. Lisans yükümlülüğü kullanıcıya aittir; DeployVera hukuki görüş vermez.",
      "DeployVera uzun süren istekler için ölçülmüş bir zaman aşımı yayınlamamıştır. Akışlarınız webhook’a uzun süre sonra yanıt veriyorsa o yolu önce deneyin.",
      "Güncel paketler, fiyatlar ve sınırlar paketler sayfasındadır.",
    ],
    sourcesLabel: "Kaynaklar",
    retrieved: "erişim",
    sources: N8N_SOURCES,
    related: [
      { to: "/docs/tr/database-and-worker", label: "Veritabanı ve worker ile uygulama" },
      { to: "/docs/tr/persistence", label: "Kalıcı veri ve yeniden dağıtım" },
      { to: "/tr/docker-hosting", label: "Docker hosting" },
      { to: "/tr/claude-code-ile-deploy", label: "Claude Code ile deploy" },
    ],
    faqHeading: "Sık sorulan sorular",
    faq: [
      ["n8n’i DeployVera’da barındırabilir miyim?", "Evet. n8n’in resmî Docker imajını tek satırlık Dockerfile içeren bir depodan yayınlayın, yönetilen PostgreSQL veritabanına bağlayın ve kendi alan adınızı bağlayın. n8n bir uygulama yuvası kullanır; veritabanı ayrı veritabanı kotasından sayılır."],
      ["Tek tıkla n8n şablonu var mı?", "Hayır. Kurulum elle yapılır: Dockerfile, ortam değişkenleri, veritabanı ve alan adı. Studio ve Agency müşterilerinde ilk kurulum birlikte yapılır."],
      ["Yeniden dağıtımda verim korunur mu?", "Akışlar ve kimlik bilgileri uygulama konteynerinden ayrı olan PostgreSQL’de durur; uygulamayı yeniden dağıtmak onları sıfırlamaz. Veritabanını ya da hizmeti silmek veriyi silebilir. N8N_ENCRYPTION_KEY’in bir kopyasını saklayın; veritabanında tutulmaz."],
      ["n8n boşta uyur mu?", "Hayır. DeployVera’da konteynerler sürekli çalışır; webhook’lar her saat yanıtlanır. Boşta uyku ve sıfıra ölçekleme yoktur."],
      ["Ne kadar tutar?", "Çalıştırma başına ücret olmayan sabit aylık paket. Güncel fiyat ve sınırlar paketler sayfasında ve katalogdadır."],
      ["Müşterilerim için n8n çalıştırabilir miyim?", "Teknik olarak evet: müşteri başına bir uygulama ve veritabanı ya da sınırlar içinde bir hizmette birkaç müşteri. n8n lisansınızın ücretli hizmet sunmaya izin verip vermediği sizin sorumluluğunuzdadır; yukarıdaki lisans notuna bakın."],
      ["Yedekler nasıl işler?", "PostgreSQL veritabanı her gün otomatik yedeklenir; sunucuda son 7 tutulur. PostgreSQL için ayrıca anlık yedek indirme ve dosyadan geri yükleme vardır (en çok 256 MB, yeniden kimlik doğrulamayla). Zamanlanmış yedeklerin herhangi birini panelden geri yükleyebilirsiniz."],
      ["İşçili kuyruk modu destekleniyor mu?", "Burada belgelenmedi ve denenmedi. DeployVera bir hizmette birkaç uygulama ve bir Redis veritabanı çalıştırabilir, ancak bu sayfa tek bir n8n örneğini anlatır."],
    ],
    ctaHeading: "n8n’i yayına alın, kurulumu birlikte yapalım",
    ctaBody: "Giriş paketi Studio ile başlayın; ilk günden ücretlidir. İlk kurulumu sizinle birlikte yaparız.",
    ctaButton: "Başlayın",
  },
};

const MCP_NODE = `FROM node:24-alpine
ENV NODE_ENV=production
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY . .
USER node
ENV PORT=3000
EXPOSE 3000
CMD ["node", "server.js"]`;

const MCP_PY = `FROM python:3.13-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
ENV PORT=3000
EXPOSE 3000
CMD ["python", "server.py"]`;

const MCP_SMOKE = `curl -sS https://mcp.example.com/mcp \\
  -H 'Content-Type: application/json' \\
  -H 'Accept: application/json, text/event-stream' \\
  -d '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-06-18","capabilities":{},"clientInfo":{"name":"curl","version":"0"}}}'`;

export const mcpHostingCopy: { en: GuideCopy } = {
  en: {
    title: "MCP Server Hosting: Run Remote MCP Servers 24/7 — DeployVera",
    description: "Host your remote MCP server (Streamable HTTP) as an always-on Docker app with your own domain and HTTPS. Fixed monthly price, no idle sleep.",
    eyebrow: "DeployVera · MCP server hosting",
    heading: "Host your remote MCP server, always on",
    intro: "A remote MCP server is an HTTP service that AI clients such as Claude, Claude Code, Cursor and VS Code connect to by URL. On DeployVera it runs as an ordinary Docker app: a container that listens on 0.0.0.0, with your own domain, HTTPS and a fixed monthly plan. DeployVera also runs its own hosted MCP server that lets an assistant deploy your projects; this page covers both.",
    author: "Yusuf Celal Çelik · DeployVera founder", reviewed: "Last reviewed", pricing: "See plans",
    blocks: [
      { heading: "What fits", tone: "fit", items: [
        "Servers that speak Streamable HTTP (a single /mcp endpoint). stdio-only servers need an HTTP wrapper first.",
        "Servers you want to reach 24/7 from several machines or teammates, on your own domain.",
        "Servers that need a database next to them: managed PostgreSQL, MySQL, MongoDB or Redis can run in the same service on a private network.",
        "Stateless servers are the safest shape: the container can be replaced on every deploy without losing sessions.",
      ] },
      { heading: "What to know first", tone: "limit", items: [
        "DeployVera deploys from a GitHub or GitLab repository (or a public HTTPS repository), with a Dockerfile or an automatic build method. It does not pull a ready image by name.",
        "No published proxy timeout and no streaming guarantee. Plain request and response over HTTP works the way any web app does; long-lived streams (server-sent events) should be tested with your client before you depend on them.",
        "WebSockets work on paid plans only, and MCP over Streamable HTTP does not need them.",
        "No serverless or edge functions, no global CDN and no contractual SLA.",
        "Authentication is your server's job. DeployVera puts HTTPS in front of the app and does not add a login to it.",
      ] },
    ],
    mapHeading: "Other places to host a remote MCP server",
    mapIntro: "Descriptive, not a ranking; each row names where the fact was read (2026-11-25).",
    mapColumns: ["Option", "How it runs", "What to check"],
    mapRows: [
      ["Cloudflare Workers", "Cloudflare documents deploying a remote MCP server as a Worker with Streamable HTTP, served at /mcp on a workers.dev subdomain (developers.cloudflare.com/agents/guides/remote-mcp-server).", "Serverless Worker runtime: your code must fit it. Authentication is added through an OAuth authorization server."],
      ["Google Cloud Run", "Cloud Run documents hosting MCP servers that use Streamable HTTP but not stdio, deployed from a container image or from source (docs.cloud.google.com/run/docs/host-mcp-servers).", "Services require the Cloud Run Invoker role by default, so clients need an OIDC token, a local proxy or IAP unless you open the service. Check how idle instances are handled for your use."],
      ["A VPS you manage", "You install Docker, a reverse proxy and TLS yourself.", "Full control and the lowest price per resource, with updates, monitoring and certificates in your hands."],
      ["DeployVera", "A Docker app from your Git repository, with domain, HTTPS and optional managed database.", "Fixed monthly plan from the live catalog; no idle sleep; no published streaming timeout; no SLA."],
    ],
    stepsHeading: "Deploy an MCP server on DeployVera",
    stepsIntro: "These steps assume your server already speaks Streamable HTTP on a single path such as /mcp. Replace the file names with your own.",
    steps: [
      { title: "Make the server listen on 0.0.0.0", body: "Bind to 0.0.0.0 and read the port from the PORT variable. A process that listens only on localhost cannot be reached by the proxy. Some MCP SDKs default to 127.0.0.1, so set the host explicitly." },
      { title: "Add a Dockerfile (Node.js)", body: "A small image is enough. This shape mirrors the Dockerfile of DeployVera's own open-source MCP server.", code: MCP_NODE },
      { title: "Or a Dockerfile (Python)", body: "The same idea for a Python server; start the HTTP transport on host 0.0.0.0 in server.py.", code: MCP_PY },
      { title: "Create the application", body: "Push the repository, then create the app in the panel: pick the repository and branch, choose the Dockerfile build method and set the port to the one you expose (3000 above). Add secrets such as API keys as environment variables, never in the repository." },
      { title: "Attach your domain", body: "Start the domain verification, create the DNS records the panel shows, and attach the domain once DNS is verified. HTTPS is issued for it. Your MCP URL is then https://your-domain/mcp." },
      { title: "Protect it and test it", body: "The MCP HTTP transport defines an OAuth-based authorization flow, and many servers simply check a bearer token kept in an environment variable. Do not leave a server that can act on your data open. Then check the endpoint, and connect a client such as Claude Code with claude mcp add --transport http <name> https://your-domain/mcp.", code: MCP_SMOKE },
    ],
    notesHeading: "DeployVera's own MCP server, and sources",
    notes: [
      "DeployVera's hosted MCP server is at https://mcp.deployvera.com/mcp (Streamable HTTP, stateless). Its source is open (github.com/deployvera/deployvera-mcp) and it is packaged as a plain Dockerfile that binds 0.0.0.0, the same shape as the example above.",
      "With it an assistant in Claude Code, Cursor, VS Code or Codex can list projects, deploy, wait for builds, read logs and explain failed builds. Rollbacks, environment-variable deletion, project creation and domain changes always wait for your approval in the browser. It cannot buy or change plans, change billing or read environment-variable values. DeployVera is not endorsed by or affiliated with any AI vendor; the server works with any MCP client.",
      "Current plans, prices and limits are on the plans page.",
    ],
    sourcesLabel: "Sources",
    retrieved: "retrieved",
    sources: [
      { url: "https://developers.cloudflare.com/agents/guides/remote-mcp-server/", retrievedAt: "2026-11-25" },
      { url: "https://docs.cloud.google.com/run/docs/host-mcp-servers", retrievedAt: "2026-11-25" },
    ],
    related: [
      { to: "/deploy-from-claude-code", label: "Deploy from Claude Code and Cursor" },
      { to: "/docs/en/mcp", label: "MCP technical article" },
      { to: "/n8n-hosting", label: "n8n hosting" },
      { to: "/en/docker-hosting", label: "Docker hosting" },
    ],
    faqHeading: "Frequently asked questions",
    faq: [
      ["Can I host my own MCP server on DeployVera?", "Yes, if it serves MCP over Streamable HTTP and runs as a Docker app that listens on 0.0.0.0. Push it to GitHub or GitLab, deploy it with a Dockerfile, and attach your domain for HTTPS."],
      ["Does it support stdio MCP servers?", "Not directly. A stdio server has to be wrapped with an HTTP transport first. DeployVera runs HTTP services."],
      ["Does the server sleep when idle?", "No. Containers run continuously; there is no idle sleep and no scale to zero."],
      ["Do streaming responses work through the proxy?", "Plain request and response works as for any web app. DeployVera has not published a streaming or timeout guarantee, so test long-lived server-sent events with your client before you depend on them."],
      ["How do I secure it?", "Check a bearer token or implement the MCP OAuth flow in your server, and keep secrets in environment variables. DeployVera adds HTTPS but not a login."],
      ["What does it cost?", "A fixed monthly plan; live prices and limits are on the plans page."],
      ["Can an AI assistant deploy to DeployVera?", "Yes. DeployVera runs a hosted MCP server at https://mcp.deployvera.com/mcp. Add it with claude mcp add --transport http deployvera https://mcp.deployvera.com/mcp. Risky actions wait for your approval in the browser."],
    ],
    ctaHeading: "Put your MCP server online",
    ctaBody: "Start with the entry plan (Studio, paid from day one). We set up the first deployment with you.",
    ctaButton: "Get started",
  },
};

export const AGENCY_PATHS = { tr: "/tr/ajanslar-icin", en: "/for-agencies" } as const;

export const agencyCopy: { tr: GuideCopy; en: GuideCopy } = {
  en: {
    title: "Hosting for Agencies: Client Bots, One Fixed Bill — DeployVera",
    description: "Host your clients' voice bots, WhatsApp bots, n8n flows and apps on one fixed monthly plan, on your client's domain, with the first deployment set up together.",
    eyebrow: "DeployVera · for agencies",
    heading: "Host your clients' bots and apps on one fixed bill",
    intro: "If you build bots and automations for clients, the hard part is keeping them running after the handover. DeployVera runs each client's app as an always-on Docker container, on a domain you or the client owns, inside a plan with a fixed monthly price. The first deployment is set up together with you; after that the process is repeatable.",
    author: "Yusuf Celal Çelik · DeployVera founder", reviewed: "Last reviewed", pricing: "See plans",
    blocks: [
      { heading: "What the Agency plan covers", tone: "fit", items: [
        "A fixed monthly price. CPU, RAM, SSD storage and the number of applications are listed on the plans page and in the live catalog.",
        "Several applications in one service, for example one app per client or per bot. Applications and databases of a service share its resources.",
        "Always-on containers with no idle sleep, so webhooks and voice or WhatsApp bots answer at any hour.",
        "Managed PostgreSQL, MySQL, MongoDB and Redis next to the apps, with scheduled daily backups for PostgreSQL, MySQL and MongoDB.",
        "Deployments from GitHub or GitLab, build and runtime logs, rollback, and deploys from Claude Code or Cursor through the hosted MCP server.",
      ] },
      { heading: "Client domains", tone: "fit", items: [
        "Verify a domain once in the account, then publish apps under subdomains of it (label.your-domain) without repeating the verification for each app.",
        "Or attach each client's own domain to its app: the panel shows the DNS records, and HTTPS is issued once DNS is verified.",
      ] },
      { heading: "Limits", tone: "limit", items: [
        "Resources are one shared pool per service. A heavy client app can slow the others in the same service; put demanding clients in their own plan.",
        "One bill per account: DeployVera does not split an invoice per client.",
        "No contractual SLA, no serverless or edge functions and no global CDN.",
        "Docker Compose files are not run as written; each service becomes its own application.",
        "Any scheduled backup can be restored from the panel.",
      ] },
    ],
    stepsHeading: "How an agency usually starts",
    stepsIntro: "A suggested order, not a required one.",
    steps: [
      { title: "Put the first client bot online together", body: "Start with the entry plan. For Studio and Agency customers the first deployment is done together: repository, environment variables and domain. Describe the bot (voice, WhatsApp, n8n or MCP server) in the contact form or a support ticket." },
      { title: "Optionally order a setup package", body: "One-time setup packages exist for the first go-live, for a migration and for an agency starter that covers several client projects. They are optional and priced separately; the current list is on the plans page. Self-service setup is always free." },
      { title: "Repeat for each client", body: "Create one repository and one application per client or bot, give each its own environment variables and domain, and read each app's logs on its own page." },
      { title: "Move a client out when needed", body: "Because every app is a plain Docker container built from a Git repository, a client can take the repository and run it elsewhere." },
    ],
    notesHeading: "Related",
    notes: [
      "Plans and limits come from the live catalog. If a licence such as n8n's Sustainable Use License applies to what you host for a client, that obligation stays with you; DeployVera gives no legal advice.",
    ],
    sourcesLabel: "", retrieved: "", sources: [],
    related: [
      { to: "/n8n-hosting", label: "n8n hosting" },
      { to: "/mcp-server-hosting", label: "MCP server hosting" },
      { to: "/en/docker-hosting", label: "Docker hosting" },
      { to: "/en/trust", label: "Trust and commitments" },
    ],
    faqHeading: "Frequently asked questions",
    faq: [
      ["Can I host several clients on one plan?", "Yes, up to the application limit of the plan, which is in the live catalog. The clients share the plan's CPU, RAM and disk."],
      ["Can each client use their own domain?", "Yes. Attach the client's domain to its app, create the DNS records the panel shows, and HTTPS is issued after verification. You can also publish apps under subdomains of one domain you own."],
      ["Who sets up the first deployment?", "For Studio and Agency customers the first deployment is done together. Optional paid setup packages exist for go-live, migration and agency starts."],
      ["Is there an SLA?", "No contractual SLA is offered. Do not promise your clients one on the strength of DeployVera."],
      ["What does it cost?", "A fixed monthly plan; the live prices and limits are on the plans page."],
    ],
    ctaHeading: "Put your first client bot online",
    ctaBody: "Start with the entry plan (Studio, paid from day one). We set up the first deployment with you.",
    ctaButton: "Get started",
  },
  tr: {
    title: "Ajanslar için Hosting: Müşteri Botları, Tek Fatura — DeployVera",
    description: "Müşterilerinizin ses botunu, WhatsApp botunu, n8n akışını ve uygulamasını tek sabit aylık pakette, müşterinin alan adında barındırın; ilk kurulum birlikte yapılır.",
    eyebrow: "DeployVera · ajanslar için",
    heading: "Müşterilerinizin botlarını tek sabit faturada barındırın",
    intro: "Müşterileriniz için bot ve otomasyon kuruyorsanız zor kısım, teslimden sonra onları ayakta tutmaktır. DeployVera her müşterinin uygulamasını sizin ya da müşterinin sahip olduğu alan adında, aylık fiyatı sabit bir pakette hep açık bir Docker konteyneri olarak çalıştırır. İlk dağıtım sizinle birlikte yapılır; sonrası tekrarlanabilir bir süreçtir.",
    author: "Yusuf Celal Çelik · DeployVera kurucusu", reviewed: "Son gözden geçirme", pricing: "Paketleri incele",
    blocks: [
      { heading: "Agency paketi neyi kapsar?", tone: "fit", items: [
        "Sabit aylık fiyat. CPU, RAM, SSD disk ve uygulama sayısı paketler sayfasında ve canlı katalogda yazar.",
        "Bir hizmette birden çok uygulama, örneğin müşteri ya da bot başına bir uygulama. Bir hizmetin uygulamaları ve veritabanları kaynakları paylaşır.",
        "Boşta uykuya geçmeyen, sürekli çalışan konteynerler; webhook’lar ile ses ve WhatsApp botları her saat yanıt verir.",
        "Uygulamaların yanında yönetilen PostgreSQL, MySQL, MongoDB ve Redis; PostgreSQL, MySQL ve MongoDB için zamanlanmış günlük yedek.",
        "GitHub veya GitLab’dan dağıtım, build ve çalışma logları, geri alma ve barındırılan MCP sunucusuyla Claude Code veya Cursor’dan yayın.",
      ] },
      { heading: "Müşteri alan adları", tone: "fit", items: [
        "Hesapta bir alan adını bir kez doğrulayın, sonra uygulamaları onun alt alan adlarında (etiket.alan-adiniz) her uygulama için doğrulamayı tekrarlamadan yayınlayın.",
        "Ya da her müşterinin kendi alan adını uygulamasına bağlayın: panel DNS kayıtlarını gösterir, DNS doğrulanınca HTTPS düzenlenir.",
      ] },
      { heading: "Sınırlar", tone: "limit", items: [
        "Kaynaklar hizmet başına tek ortak havuzdur. Ağır bir müşteri uygulaması aynı hizmetteki diğerlerini yavaşlatabilir; yoğun müşterileri ayrı pakete alın.",
        "Hesap başına tek fatura: DeployVera faturayı müşteri bazında bölmez.",
        "Sözleşmeli SLA, sunucusuz ya da uç fonksiyonlar ve global CDN yoktur.",
        "Docker Compose dosyaları olduğu gibi çalıştırılmaz; her servis ayrı bir uygulama olur.",
        "Zamanlanmış yedeklerin herhangi birini panelden geri yükleyebilirsiniz.",
      ] },
    ],
    stepsHeading: "Bir ajans genellikle nasıl başlar?",
    stepsIntro: "Önerilen bir sıradır, zorunlu değildir.",
    steps: [
      { title: "İlk müşteri botunu birlikte yayına alın", body: "Giriş paketiyle başlayın. Studio ve Agency müşterilerinde ilk dağıtım birlikte yapılır: depo, ortam değişkenleri ve alan adı. Botu (ses, WhatsApp, n8n ya da MCP sunucusu) iletişim formunda ya da destek talebinde anlatın." },
      { title: "İsterseniz kurulum paketi alın", body: "İlk yayın, taşıma ve birkaç müşteri projesini kapsayan ajans başlangıcı için tek seferlik kurulum paketleri vardır. İsteğe bağlıdır ve ayrı fiyatlanır; güncel liste paketler sayfasındadır. Kendi kendine kurulum her zaman ücretsizdir." },
      { title: "Her müşteri için tekrarlayın", body: "Müşteri ya da bot başına bir depo ve bir uygulama oluşturun; her birine kendi ortam değişkenlerini ve alan adını verin, logları uygulamanın kendi sayfasında okuyun." },
      { title: "Gerekirse müşteriyi taşıyın", body: "Her uygulama Git deposundan derlenen düz bir Docker konteyneri olduğundan müşteri depoyu alıp başka yerde çalıştırabilir." },
    ],
    notesHeading: "İlgili",
    notes: [
      "Paketler ve sınırlar canlı katalogdan gelir. Müşteriniz için barındırdığınız yazılıma n8n’in Sustainable Use License’ı gibi bir lisans uygulanıyorsa bu yükümlülük sizdedir; DeployVera hukuki görüş vermez.",
    ],
    sourcesLabel: "", retrieved: "", sources: [],
    related: [
      { to: "/tr/n8n-sunucu", label: "n8n sunucu" },
      { to: "/tr/docker-hosting", label: "Docker hosting" },
      { to: "/tr/guven", label: "Güven ve taahhütler" },
    ],
    faqHeading: "Sık sorulan sorular",
    faq: [
      ["Birkaç müşteriyi tek pakette barındırabilir miyim?", "Evet, paketin canlı katalogda yazan uygulama sınırına kadar. Müşteriler paketin CPU, RAM ve diskini paylaşır."],
      ["Her müşteri kendi alan adını kullanabilir mi?", "Evet. Müşterinin alan adını uygulamasına bağlayın, panelin gösterdiği DNS kayıtlarını oluşturun; doğrulamadan sonra HTTPS düzenlenir. Sahip olduğunuz tek bir alan adının alt alan adlarında da uygulama yayınlayabilirsiniz."],
      ["İlk dağıtımı kim kurar?", "Studio ve Agency müşterilerinde ilk dağıtım birlikte yapılır. Yayına alma, taşıma ve ajans başlangıcı için isteğe bağlı ücretli kurulum paketleri vardır."],
      ["SLA var mı?", "Sözleşmeli SLA sunulmaz. Müşterilerinize DeployVera’ya dayanarak SLA vaat etmeyin."],
      ["Ne kadar tutar?", "Sabit aylık paket; güncel fiyat ve sınırlar paketler sayfasındadır."],
    ],
    ctaHeading: "İlk müşteri botunu yayına alın",
    ctaBody: "Giriş paketi Studio ile başlayın; ilk günden ücretlidir. İlk kurulumu sizinle birlikte yaparız.",
    ctaButton: "Başlayın",
  },
};
