/**
 * Copy of the "your platform is closing" migration pages: Zeabur (tr + en) and Deno Deploy (en).
 *
 * The shutdown facts come only from the platforms' own pages (see the `sources` lists, read
 * 2026-12-07). Prices and limits are never written here: the pages link to /docker
 * and the live catalog. No deadline counters, no user counts, no partner claims.
 */
import type { GuideCopy } from "./migration-guide";

export const ZEABUR_PATHS = { tr: "/tr/zeabur-alternatifi", en: "/zeabur-alternative" } as const;
export const DENO_DEPLOY_PATH = "/deno-deploy-alternative" as const;

const ZEABUR_SOURCES = [
  { url: "https://zeabur.com/blogs/zeabur-is-shutting-down", retrievedAt: "2026-12-07" },
];

const DENO_SOURCES = [
  { url: "https://docs.deno.com/deploy/", retrievedAt: "2026-12-07" },
  { url: "https://deno.com/blog/cloudflare", retrievedAt: "2026-12-07" },
];

const DENO_DOCKERFILE = `# Dockerfile at the repository root
FROM denoland/deno:<version you have tested>
WORKDIR /app
COPY . .
RUN deno cache main.ts
CMD ["deno", "run", "--allow-net", "--allow-env", "main.ts"]`;

export const zeaburCopy: { tr: GuideCopy; en: GuideCopy } = {
  en: {
    title: "Moving from Zeabur to DeployVera: migration guide — DeployVera",
    description: "Zeabur has announced it is shutting down by 31 December 2026. What to export and how to redeploy on a fixed-price plan, with the first setup done together.",
    eyebrow: "DeployVera · moving from Zeabur",
    heading: "Moving your Zeabur apps to DeployVera",
    intro: "Zeabur's own announcement says the platform is shutting down: shared-cluster services were paused from 1 December 2026 and all dedicated servers and shared clusters stop by 31 December 2026 at the latest. If your apps are plain Git or Docker projects, they can run on DeployVera as always-on containers on a fixed monthly plan. This page lists what to export and the order to move it in, and we offer to do the first setup together.",
    author: "Yusuf Celal Çelik · DeployVera founder", reviewed: "Last reviewed", pricing: "See plans",
    blocks: [
      { heading: "What moves over easily", tone: "fit", items: [
        "Apps built from a Git repository with a Dockerfile: connect the repository on GitHub or GitLab, set the port and the environment variables, and deploy.",
        "PostgreSQL, MySQL, MongoDB and Redis databases: DeployVera has managed databases next to the apps. Move the data with a dump and a restore.",
        "Custom domains: attach the domain to the app, create the DNS records the panel shows, and HTTPS is issued after verification.",
        "Deploys from Claude Code or Cursor through the hosted MCP server, if you already work with an AI agent.",
      ] },
      { heading: "What does not move as is", tone: "limit", items: [
        "Docker Compose files are not run as written; each service becomes its own application.",
        "Zeabur Marketplace templates and its one-click services have no direct equivalent. Put the service in a small repository with a Dockerfile instead.",
        "Deployments need a Git repository; there is no field for pasting an image name.",
        "No serverless or edge functions, no global CDN and no contractual SLA. Resources are one shared pool per service.",
        "Self-service download and restore from a file exists for PostgreSQL; any scheduled backup can be restored from the panel.",
      ] },
    ],
    stepsHeading: "Move one app, in this order",
    stepsIntro: "A suggested order. Zeabur's notice says shared-cluster services are paused since 1 December and can be restarted manually to take backups; no final export deadline had been announced when this page was last reviewed, so do not wait for one.",
    steps: [
      { title: "Export before anything else", body: "From the Zeabur dashboard copy every environment variable, note each service's port and start command, and download or dump each database. If a shared-cluster service is paused, restart it manually just to take the dump. Also keep a note of the DNS records of each domain." },
      { title: "Rotate secrets", body: "Zeabur's notice refers to a security incident on 14 October 2026. Treat API keys, database passwords and tokens that were stored there as exposed and create new ones when you move; the new values go into the new environment." },
      { title: "Put the code in a repository with a Dockerfile", body: "If the app is not already built from a Dockerfile, add one. DeployVera builds from a GitHub or GitLab repository." },
      { title: "Create the database and restore the dump", body: "In the panel open Databases, create the database in your service and restore the dump into it. The database connection address is private to the service, so use it in the application's environment variables." },
      { title: "Create the application and set the variables", body: "In the new-application wizard pick the repository and branch, choose the Dockerfile build method, set the port and paste the environment variables. Deploy and read the build and runtime logs. Or ask Claude Code or Cursor to do it through the MCP server; the panel asks you to approve sensitive steps." },
      { title: "Switch the domain last", body: "Lower the TTL of the domain's DNS records a day ahead if you can. Start the domain verification in the panel, create the records it shows, wait for HTTPS and test the app, then retire the old records." },
    ],
    notesHeading: "Notes and sources",
    notes: [
      "This page states the shutdown only as Zeabur itself published it. Dates can change; read Zeabur's notice for the current version.",
      "DeployVera is an independent service and is not affiliated with Zeabur.",
      "We do the first setup together: for Studio and Agency customers the first deployment is done together, and an optional paid migration package exists (listed on the plans page). Describe what you run in the contact form or a support ticket. Self-service setup is always free.",
      "Current plans, prices and limits are on the plans page.",
    ],
    sourcesLabel: "Source",
    retrieved: "retrieved",
    sources: ZEABUR_SOURCES,
    related: [
      { to: "/docs/en/database-and-worker", label: "App with a database and a worker" },
      { to: "/deploy-from-claude-code", label: "Deploy from Claude Code" },
      { to: "/en/docker-hosting", label: "Docker hosting" },
      { to: "/en/trust", label: "Trust and commitments" },
    ],
    faqHeading: "Frequently asked questions",
    faq: [
      ["Is Zeabur really shutting down?", "Zeabur's own announcement, titled \"Zeabur is shutting down: what happens next\", says so. It states that dedicated servers end on their expiry date between 1 and 31 December 2026, shared-cluster services are paused from 1 December, and everything stops by 31 December 2026. That page says 31 December is the final date, not that every service runs until then."],
      ["What does it cost on DeployVera?", "A fixed monthly plan with no fee per request. Live prices and limits are on the plans page and in the catalog; this page does not repeat them."],
      ["Do I need to know Docker?", "You need a repository with a Dockerfile. If you only have a framework project, a short Dockerfile is enough, and we can write it with you."],
      ["Can you help me move?", "Yes. We do the first setup together; ask in the contact form or a support ticket. For Studio and Agency customers it is included, and an optional paid migration package exists."],
      ["Is there an SLA?", "No contractual SLA is offered."],
    ],
    ctaHeading: "Move your first app",
    ctaBody: "Start with the entry plan (Studio, paid from day one). We set up the first deployment with you.",
    ctaButton: "Get started",
  },
  tr: {
    title: "Zeabur’dan DeployVera’ya geçiş: uygulamalı rehber — DeployVera",
    description: "Zeabur, 31 Aralık 2026’ya kadar kapanacağını duyurdu. Neyin aktarılacağı ve sabit fiyatlı pakette yeniden yayına alma; ilk kurulum birlikte yapılır.",
    eyebrow: "DeployVera · Zeabur’dan geçiş",
    heading: "Zeabur uygulamalarını DeployVera’ya taşıyın",
    intro: "Zeabur’un kendi duyurusuna göre platform kapanıyor: paylaşımlı küme hizmetleri 1 Aralık 2026’dan itibaren duraklatıldı, tüm özel sunucular ve paylaşımlı kümeler en geç 31 Aralık 2026’da duruyor. Uygulamalarınız düz Git ya da Docker projesiyse DeployVera’da sabit aylık pakette hep açık konteyner olarak çalışabilir. Bu sayfa neyin dışa aktarılacağını ve hangi sırayla taşınacağını anlatır; ilk kurulumu birlikte yapmayı öneriyoruz.",
    author: "Yusuf Celal Çelik · DeployVera kurucusu", reviewed: "Son gözden geçirme", pricing: "Paketleri incele",
    blocks: [
      { heading: "Kolay taşınanlar", tone: "fit", items: [
        "Dockerfile içeren bir Git deposundan derlenen uygulamalar: depoyu GitHub ya da GitLab’dan bağlayın, portu ve ortam değişkenlerini girin, dağıtın.",
        "PostgreSQL, MySQL, MongoDB ve Redis veritabanları: DeployVera’da uygulamaların yanında yönetilen veritabanı vardır. Veriyi dump ve geri yükleme ile taşıyın.",
        "Özel alan adları: alan adını uygulamaya bağlayın, panelin gösterdiği DNS kayıtlarını oluşturun; doğrulamadan sonra HTTPS düzenlenir.",
        "Zaten bir yapay zekâ ajanıyla çalışıyorsanız barındırılan MCP sunucusuyla Claude Code veya Cursor’dan dağıtım.",
      ] },
      { heading: "Olduğu gibi taşınmayanlar", tone: "limit", items: [
        "Docker Compose dosyaları olduğu gibi çalıştırılmaz; her servis ayrı bir uygulama olur.",
        "Zeabur Marketplace şablonlarının ve tek tık hizmetlerinin doğrudan karşılığı yoktur. Hizmeti Dockerfile içeren küçük bir depoya koyun.",
        "Dağıtım için Git deposu gerekir; imaj adı yapıştırılacak bir alan yoktur.",
        "Sunucusuz ya da uç fonksiyonlar, global CDN ve sözleşmeli SLA yoktur. Kaynaklar hizmet başına tek ortak havuzdur.",
        "Dosyadan indirme ve geri yükleme panelden yalnızca PostgreSQL için vardır; zamanlanmış yedeklerin herhangi birini panelden geri yükleyebilirsiniz.",
      ] },
    ],
    stepsHeading: "Bir uygulamayı bu sırayla taşıyın",
    stepsIntro: "Önerilen bir sıradır. Zeabur’un duyurusuna göre paylaşımlı küme hizmetleri 1 Aralık’tan beri duraklatılmıştır ve yedek almak için elle yeniden başlatılabilir; bu sayfa son gözden geçirildiğinde kesin bir dışa aktarma son tarihi duyurulmamıştı, bu yüzden beklemeyin.",
    steps: [
      { title: "Önce dışa aktarın", body: "Zeabur panelinden tüm ortam değişkenlerini kopyalayın, her servisin portunu ve başlatma komutunu not edin, her veritabanının dump’ını alın. Paylaşımlı kümedeki bir servis duraklatıldıysa yalnızca dump almak için elle başlatın. Her alan adının DNS kayıtlarını da not edin." },
      { title: "Sırları yenileyin", body: "Zeabur’un duyurusu 14 Ekim 2026’da bir güvenlik olayına değiniyor. Orada saklanan API anahtarlarını, veritabanı parolalarını ve token’ları açığa çıkmış sayın; taşırken yenilerini üretin ve yeni ortama onları girin." },
      { title: "Kodu Dockerfile içeren bir depoya koyun", body: "Uygulama zaten Dockerfile ile derlenmiyorsa bir tane ekleyin. DeployVera GitHub ya da GitLab deposundan derler." },
      { title: "Veritabanını oluşturup dump’ı geri yükleyin", body: "Panelde Veritabanları’nı açın, hizmetinizde veritabanını oluşturun ve dump’ı içine geri yükleyin. Bağlantı adresi hizmete özeldir; uygulamanın ortam değişkenlerinde onu kullanın." },
      { title: "Uygulamayı oluşturup değişkenleri girin", body: "Yeni uygulama sihirbazında depoyu ve dalı seçin, Dockerfile yapı yöntemini seçin, portu girin ve ortam değişkenlerini yapıştırın. Dağıtın, build ve çalışma loglarını okuyun. İsterseniz bunu MCP sunucusu üzerinden Claude Code veya Cursor’a yaptırın; hassas adımlar için panel onayınızı ister." },
      { title: "Alan adını en son çevirin", body: "Mümkünse bir gün önce alan adının DNS kayıtlarının TTL değerini düşürün. Panelde alan adı doğrulamasını başlatın, gösterilen kayıtları oluşturun, HTTPS’i bekleyip uygulamayı test edin, sonra eski kayıtları kaldırın." },
    ],
    notesHeading: "Notlar ve kaynaklar",
    notes: [
      "Bu sayfa kapanışı yalnızca Zeabur’un kendi yayımladığı biçimde aktarır. Tarihler değişebilir; güncel hâli için Zeabur’un duyurusunu okuyun.",
      "DeployVera bağımsız bir hizmettir ve Zeabur ile bağlantısı yoktur.",
      "İlk kurulumu birlikte yaparız: Studio ve Agency müşterilerinde ilk dağıtım birlikte yapılır, ayrıca isteğe bağlı ücretli bir taşıma paketi vardır (paketler sayfasında listelenir). Ne çalıştırdığınızı iletişim formunda ya da destek talebinde anlatın. Kendi kendine kurulum her zaman ücretsizdir.",
      "Güncel paketler, fiyatlar ve sınırlar paketler sayfasındadır.",
    ],
    sourcesLabel: "Kaynak",
    retrieved: "erişim",
    sources: ZEABUR_SOURCES,
    related: [
      { to: "/docs/tr/database-and-worker", label: "Veritabanı ve worker’lı uygulama" },
      { to: "/tr/claude-code-ile-deploy", label: "Claude Code ile deploy" },
      { to: "/tr/docker-hosting", label: "Docker hosting" },
      { to: "/tr/guven", label: "Güven ve taahhütler" },
    ],
    faqHeading: "Sık sorulan sorular",
    faq: [
      ["Zeabur gerçekten kapanıyor mu?", "Zeabur’un “Zeabur is shutting down: what happens next” başlıklı kendi duyurusu böyle diyor. Özel sunucuların 1–31 Aralık 2026 arasında sona erme tarihlerinde kapandığını, paylaşımlı küme hizmetlerinin 1 Aralık’tan itibaren duraklatıldığını ve her şeyin 31 Aralık 2026’ya kadar durduğunu yazıyor. Sayfa, 31 Aralık’ın son tarih olduğunu, her hizmetin o güne kadar çalışacağı anlamına gelmediğini belirtiyor."],
      ["DeployVera’da ne kadar tutar?", "İstek başına ücret olmayan sabit aylık paket. Güncel fiyat ve sınırlar paketler sayfasında ve katalogdadır; bu sayfa tekrarlamaz."],
      ["Docker bilmem gerekir mi?", "Dockerfile içeren bir depo gerekir. Elinizde yalnızca bir framework projesi varsa kısa bir Dockerfile yeter; birlikte yazabiliriz."],
      ["Taşımada yardım eder misiniz?", "Evet. İlk kurulumu birlikte yaparız; iletişim formundan ya da destek talebiyle isteyin. Studio ve Agency müşterilerinde dahildir, ayrıca isteğe bağlı ücretli bir taşıma paketi vardır."],
      ["SLA var mı?", "Sözleşmeli SLA sunulmaz."],
    ],
    ctaHeading: "İlk uygulamanızı taşıyın",
    ctaBody: "Giriş paketi Studio ile başlayın; ilk günden ücretlidir. İlk kurulumu sizinle birlikte yaparız.",
    ctaButton: "Başlayın",
  },
};

export const denoDeployCopy: { en: GuideCopy } = {
  en: {
    title: "Moving from Deno Deploy to DeployVera — DeployVera",
    description: "Deno Deploy is being sunset in April 2027. Run a Deno app as an always-on Docker container on a fixed plan; what does not carry over; first setup together.",
    eyebrow: "DeployVera · moving from Deno Deploy",
    heading: "Moving a Deno app from Deno Deploy to DeployVera",
    intro: "Deno's documentation says Deno Deploy will be sunset in April 2027 and that existing applications keep running until then; Deno's announcement of 9 October 2026 says it will continue operating for six months. A Deno app can run on DeployVera as an always-on Docker container built from a Git repository. This page says what carries over and what does not, and we offer to do the first setup together.",
    author: "Yusuf Celal Çelik · DeployVera founder", reviewed: "Last reviewed", pricing: "See plans",
    blocks: [
      { heading: "What carries over", tone: "fit", items: [
        "A Deno HTTP server (Deno.serve) packaged in a Dockerfile and run as a normal always-on container, with no cold start and no idle sleep.",
        "Environment variables, which you set in the application's advanced settings.",
        "A custom domain: attach it to the app, create the DNS records the panel shows, and HTTPS is issued after verification.",
        "Managed PostgreSQL, MySQL, MongoDB and Redis next to the app.",
        "Deploys from GitHub or GitLab, and from Claude Code or Cursor through the hosted MCP server.",
      ] },
      { heading: "What does not carry over", tone: "limit", items: [
        "No serverless or edge runtime, no per-region isolates and no global CDN: it is one container per application.",
        "Deno KV is a Deno Deploy service and is not provided here. Move the data to PostgreSQL or another database and change the code that uses it.",
        "Storage on the container's disk is not a persistent store; use a managed database for data that must survive a redeploy.",
        "Deployments need a Git repository with a Dockerfile; there is no field for pasting an image name.",
        "No contractual SLA. Resources are one shared pool per service.",
      ] },
    ],
    stepsHeading: "Move a Deno app, in this order",
    stepsIntro: "A suggested order. Deno's own migration notes for its other products are on docs.deno.com; this page covers moving to DeployVera only.",
    steps: [
      { title: "Add a Dockerfile to the repository", body: "Use Deno's official image and pin a version you have tested. Adjust the entry file and the permission flags to what your app needs.", code: DENO_DOCKERFILE },
      { title: "Make the server listen on one port", body: "Have Deno.serve listen on the port you will enter in the panel (read it from an environment variable if you like), on all interfaces." },
      { title: "Replace what the platform provided", body: "If the code uses Deno KV, queues or other Deno Deploy services, move that data to a managed database and update the code. Deno.cron jobs run inside your process, so the container must be running when they fire, which it always is here." },
      { title: "Create the application", body: "In the new-application wizard pick the repository and branch, choose the Dockerfile build method, set the port and add the environment variables. Deploy and read the build and runtime logs." },
      { title: "Switch the domain", body: "Start the domain verification in the panel, create the DNS records it shows, test the app on the new domain, then remove the domain from Deno Deploy." },
    ],
    notesHeading: "Notes and sources",
    notes: [
      "This page states the sunset only as Deno published it. The dates can change; read Deno's pages for the current version.",
      "DeployVera is an independent service and is not affiliated with Deno or Cloudflare.",
      "We do the first setup together: for Studio and Agency customers the first deployment is done together, and an optional paid migration package exists (listed on the plans page). Describe the app in the contact form or a support ticket. Self-service setup is always free.",
      "Current plans, prices and limits are on the plans page.",
    ],
    sourcesLabel: "Sources",
    retrieved: "retrieved",
    sources: DENO_SOURCES,
    related: [
      { to: "/mcp-server-hosting", label: "MCP server hosting" },
      { to: "/deploy-from-claude-code", label: "Deploy from Claude Code" },
      { to: "/en/docker-hosting", label: "Docker hosting" },
      { to: "/en/trust", label: "Trust and commitments" },
    ],
    faqHeading: "Frequently asked questions",
    faq: [
      ["Is Deno Deploy really being shut down?", "Deno's documentation carries the notice \"Deno Deploy will be sunset in April 2027\" and says existing applications keep running until then. The announcement of 9 October 2026 says Deno Deploy will continue operating for six months before shutting down and that migration support is provided for paying customers moving to Cloudflare Workers."],
      ["What does it cost on DeployVera?", "A fixed monthly plan with no fee per request. Live prices and limits are on the plans page and in the catalog; this page does not repeat them."],
      ["Can I keep using Deno KV?", "No. Deno KV is part of Deno Deploy. Store the data in a managed database and change the code that reads it."],
      ["Can you help me move?", "Yes. We do the first setup together; ask in the contact form or a support ticket. For Studio and Agency customers it is included, and an optional paid migration package exists."],
    ],
    ctaHeading: "Move your first Deno app",
    ctaBody: "Start with the entry plan (Studio, paid from day one). We set up the first deployment with you.",
    ctaButton: "Get started",
  },
};
