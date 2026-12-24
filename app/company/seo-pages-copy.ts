/**
 * Copy of the free Docker hosting and Heroku alternative pages (tr + en).
 * Statements about DeployVera follow data/free-plan.ts, docs/facts.ts and
 * docs/content.ts. Statements about other vendors come from the dated sources
 * in docs/comparisons.ts (alternativeSources, retrieved 2026-11-16); nothing
 * about a vendor is stated beyond what its source says.
 */
import { alternativeSources as src } from "../docs/comparisons";
import type { GuideCopy } from "./migration-guide";

const AUTHOR = "Yusuf Celal Çelik · DeployVera kurucusu";
const AUTHOR_EN = "Yusuf Celal Çelik · Founder of DeployVera";

export const FREE_HOSTING_PATHS = { tr: "/tr/ucretsiz-docker-hosting", en: "/en/free-docker-hosting" } as const;
export const HEROKU_PATHS = { tr: "/tr/heroku-alternatifi", en: "/heroku-alternative" } as const;

const DOCKERFILE = `FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .
ENV HOSTNAME=0.0.0.0
CMD ["npm", "start"]`;

export const freeHostingCopy: { tr: GuideCopy; en: GuideCopy } = {
  tr: {
    title: "Ücretsiz Docker Hosting: Kartsız Başla — DeployVera",
    description: "Kartsız ücretsiz Docker hosting: ücretsiz paketle başlayın, ücretli paketlerde konteyner boşta uyumaz. Neyi karşıladığı ve diğer sağlayıcılardan farkı.",
    eyebrow: "DeployVera PaaS · Ücretsiz Docker hosting",
    heading: "Ücretsiz Docker hosting: kart gerekmez, ücretli paketlerde boşta uyku yok",
    intro: "DeployVera’da ücretsiz paket (tek uygulama, kısıtlı, özel alan adı yok) kart istemeden açılır. Giriş paketi Studio ise ilk günden ücretli, aylık ya da yıllık faturalanan bir pakettir.",
    author: AUTHOR, reviewed: "Son gözden geçirme", pricing: "Paketleri incele",
    blocks: [
      { heading: "Ücretsiz pakette ve Studio’da olanlar", tone: "fit", items: [
        "Ücretsiz paket kart gerektirmez: tek uygulama, kısıtlı kaynaklar, özel alan adı yok. Studio ilk günden ücretlidir; CPU, RAM, depolama ve uygulama sınırları canlı paket sayfasında görünür.",
        "GitHub veya GitLab’dan Dockerfile ya da desteklenen otomatik build ile yayın; deploy’u panelden veya MCP’den başlatabilir, Git push ile otomatik dağıtımı açabilirsiniz.",
        "Studio ücretli pakettir ve aylık ya da yıllık faturalanır; güncel fiyat canlı katalogdadır.",
        "Boşta uyku ve sıfıra ölçekleme yok: konteyner kesintisiz çalışır.",
      ] },
      { heading: "Bilmeniz gerekenler", tone: "limit", items: [
        "Ücretsiz paket kısıtlıdır: tek uygulama ve özel alan adı yok; daha fazlası için ücretli pakete geçilir.",
        "Paylaşımlı altyapıda CPU, RAM ve disk limitleri paket içindeki uygulamalar arasında ortak kullanılır.",
        "Zamanlanmış yedek PostgreSQL, MySQL ve MongoDB için, indirme ve dosyadan geri yükleme yalnız PostgreSQL içindir.",
        "docker-compose.yml olduğu gibi çalıştırılmaz; servisler ayrı uygulamalara bölünür.",
      ] },
    ],
    mapHeading: "Diğer sağlayıcıların ücretsiz katmanları",
    mapIntro: "Aşağıdaki satırlar yalnızca sağlayıcıların kendi fiyat ve belge sayfalarındaki ifadelerdir; tarihleri kaynaklarda verilmiştir. Koşullar değişebilir, karar vermeden önce güncel sayfalara bakın.",
    mapColumns: ["Sağlayıcı", "Ücretsiz katman", "Kaynak"],
    mapRows: [
      ["Render", "Ücretsiz web servisi 15 dakika trafik almazsa uykuya geçer; ücretsiz Postgres süreli olup dolduktan sonra, ek sürenin sonunda silinir.", src.renderFree.url],
      ["Railway", "Free planda ayda 1 $ kredi; Hobby 5 $, Pro 20 $ (çalışma alanı başına). Fiyatlar USD.", src.railwayPricing.url],
      ["Fly.io", "Ücretsiz katman yok; kullandığın kadar öde, çalışan Machines saniyelik faturalanır.", src.flyPricing.url],
      ["DeployVera", "Ücretsiz paket için kart gerekmez. Ücretli paketlerde deneme süresi yoktur ve konteyner boşta uyumaz.", "https://deployvera.com/docker"],
    ],
    stepsHeading: "İlk dağıtımınız",
    stepsIntro: "Dockerfile’ı olan veya desteklenen bir yapıdaki herhangi bir projeyle başlayabilirsiniz.",
    steps: [
      { title: "Uygulamayı konteyner için hazırlayın", body: "Uygulama üretim komutuyla çalışmalı, 0.0.0.0 adresinde ve PORT ortam değişkenindeki portta dinlemelidir. Gizli değerleri Dockerfile’a değil, ortam değişkenlerine koyun.", code: DOCKERFILE },
      { title: "Hesap oluşturun", body: "Kayıt için doğrulanmış e-posta yeterlidir; ücretsiz paket için kart istenmez." },
      { title: "Depoyu bağlayıp dağıtın", body: "Panelde GitHub veya GitLab deponuzu ve branch’i seçin, portu girin, ortam değişkenlerini tanımlayın ve build loglarını izleyin. Başarılı build’den sonra uygulama geçici DeployVera adresinde açılır." },
      { title: "Sınırlara göre ölçeklendirin", body: "Paketin sınırları yetmediğinde daha büyük bir paketi seçebilirsiniz. Güncel paketler ve fiyatlar canlı katalogda gösterilir." },
    ],
    notesHeading: "Kaynaklar ve notlar",
    notes: [
      "DeployVera limitleri teknik dokümantasyondaki kapsamla aynıdır; güncel rakam için canlı paket sayfasını esas alın.",
      "Diğer sağlayıcılar hakkındaki satırlar aşağıdaki kaynaklardan alınmıştır ve yalnızca belirtilen tarihte doğrulanmıştır.",
    ],
    sourcesLabel: "Kaynaklar", retrieved: "erişim",
    sources: [src.renderFree, src.railwayPricing, src.flyPricing],
    related: [{ to: "/tr/vercel-alternatifi", label: "Vercel alternatifi" }, { to: "/tr/heroku-alternatifi", label: "Heroku alternatifi" }, { to: "/tr/docker-hosting", label: "Docker hosting" }, { to: "/docs/tr/plans-and-databases", label: "Paketler ve PostgreSQL" }],
    faqHeading: "Ücretsiz Docker hosting hakkında sık sorulan sorular",
    faq: [
      ["DeployVera’da ücretsiz Docker hosting için kredi kartı gerekir mi?", "Hayır. Ücretsiz paket için kredi kartı veya başka bir ödeme yöntemi istenmez; doğrulanmış e-posta yeterlidir. Studio ise ilk günden ücretli, aylık ya da yıllık faturalanan bir pakettir."],
      ["Uygulamam boşta uyur mu?", "Hayır. Konteynerler kesintisiz çalışır; otomatik uyku ve sıfıra ölçekleme kullanılmaz."],
      ["Veritabanı var mı?", "Yönetilen PostgreSQL, MySQL, MongoDB ve Redis için kotalar uygulamalardan ayrıdır; güncel kapsam için paket sayfasına ve dokümantasyondaki paketler ve veritabanları belgesine bakın."],
      ["Kendi alan adımı bağlayabilir miyim?", "Evet, ücretli paketlerde. Ücretsiz pakette özel alan adı yoktur. Alan adı bağlama panelde bulunur; DNS kayıtları çözülünce HTTPS sertifikası otomatik verilir."],
      ["Docker Compose çalışır mı?", "Hayır. Compose dosyaları olduğu gibi çalıştırılmaz; servisleri ayrı uygulamalara bölmeniz gerekir. Ücretsiz /tools/compose-check aracı dosyanızın uyumunu tarayıcıda denetler."],
    ],
    ctaHeading: "İlk Docker uygulamanızı ücretsiz paketle yayınlayın.",
    ctaBody: "Kart girmeden hesap açın, deponuzu bağlayın ve uygulamanızı kesintisiz çalışan bir konteynerde yayınlayın.",
    ctaButton: "Ücretsiz başla",
  },
  en: {
    title: "Free Docker Hosting: Start Without a Card — DeployVera",
    description: "Free Docker hosting with no card: start on the free plan; paid plans do not sleep when idle. What it covers and how it differs from other free tiers.",
    eyebrow: "DeployVera PaaS · Free Docker hosting",
    heading: "Free Docker hosting: no card required, no idle sleep on paid plans",
    intro: "On DeployVera the free plan (one app, restricted, no custom domain) opens without a card. Studio, the entry paid plan, is paid from day one and billed monthly or yearly.",
    author: AUTHOR_EN, reviewed: "Last reviewed", pricing: "See plans",
    blocks: [
      { heading: "What the free plan and Studio include", tone: "fit", items: [
        "The free plan needs no card: one app, restricted resources, no custom domain. Studio is paid from day one; its CPU, RAM, storage and application limits are shown on the live plan page.",
        "Deploys from GitHub or GitLab with a Dockerfile or a supported automatic build; you can start each deploy from the panel or the MCP server, or turn on automatic deploys on git push.",
        "Studio is a paid plan billed monthly or yearly; the live catalog shows its price.",
        "No idle sleep and no scale to zero: the container runs continuously.",
      ] },
      { heading: "What to know", tone: "limit", items: [
        "The free plan is restricted: one app and no custom domain; anything more needs a paid plan.",
        "On shared infrastructure, CPU, RAM and disk limits are shared by the applications within the plan.",
        "Scheduled backups exist for PostgreSQL, MySQL and MongoDB, download and restore from a file for PostgreSQL only.",
        "A docker-compose.yml is not run as-is; services are split into separate applications.",
      ] },
    ],
    mapHeading: "Other providers’ free tiers",
    mapIntro: "The rows below are only what each provider states on its own pricing or documentation page, dated in the sources. Terms change, so check the current pages before deciding.",
    mapColumns: ["Provider", "Free tier", "Source"],
    mapRows: [
      ["Render", "A free web service spins down after 15 minutes without traffic; the free Postgres is time-limited and deleted after the grace period ends.", src.renderFree.url],
      ["Railway", "Free plan with $1 of credit per month; Hobby $5, Pro $20 (per workspace). Prices in USD.", src.railwayPricing.url],
      ["Fly.io", "No free tier; pay as you go, running Machines are billed per second.", src.flyPricing.url],
      ["DeployVera", "Free plan, no card. Paid plans are paid from day one and do not sleep.", "https://deployvera.com/docker"],
    ],
    stepsHeading: "Your first deployment",
    stepsIntro: "Any project with a Dockerfile, or a supported project type, can start here.",
    steps: [
      { title: "Make the app container-ready", body: "It should run with its production command and listen on 0.0.0.0 on the port from the PORT environment variable. Keep secrets in environment variables, not in the Dockerfile.", code: DOCKERFILE },
      { title: "Create an account", body: "A verified email is enough to sign up; the free plan asks for no card." },
      { title: "Connect the repository and deploy", body: "In the panel choose your GitHub or GitLab repository and branch, enter the port, define environment variables and watch the build logs. After a successful build the app opens on a temporary DeployVera address." },
      { title: "Scale within the limits", body: "When the plan’s limits are not enough you can choose a larger plan. Current plans and prices are shown in the live catalog." },
    ],
    notesHeading: "Sources and notes",
    notes: [
      "DeployVera limits match the scope in the technical documentation; for current figures rely on the live plan page.",
      "Rows about other providers come from the sources below and were verified only on the dates shown.",
    ],
    sourcesLabel: "Sources", retrieved: "retrieved",
    sources: [src.renderFree, src.railwayPricing, src.flyPricing],
    related: [{ to: "/vercel-alternative", label: "Vercel alternative" }, { to: "/heroku-alternative", label: "Heroku alternative" }, { to: "/en/docker-hosting", label: "Docker hosting" }, { to: "/docs/en/plans-and-databases", label: "Plans and PostgreSQL" }],
    faqHeading: "Frequently asked questions about free Docker hosting",
    faq: [
      ["Do I need a credit card for free Docker hosting on DeployVera?", "No. The free plan requests no credit card or other payment method; a verified email is enough. Studio is paid from day one and billed monthly or yearly."],
      ["Does my app sleep when idle?", "No. Containers run continuously; automatic sleep and scale to zero are not used."],
      ["Is a database included?", "Managed PostgreSQL, MySQL, MongoDB and Redis have a quota separate from applications; see the plans page and the plans and databases documentation for the current scope."],
      ["Can I connect my own domain?", "Yes, on paid plans; the free plan has no custom domain. Domain connection is available in the panel; the HTTPS certificate is issued automatically once the DNS records resolve."],
      ["Does Docker Compose work?", "No. Compose files are not run as-is; split services into separate applications. The free /tools/compose-check tool checks your file in the browser."],
    ],
    ctaHeading: "Deploy your first Docker app on the free plan.",
    ctaBody: "Create an account without a card, connect your repository and run your app in a container that does not sleep.",
    ctaButton: "Start free",
  },
};

const PROCFILE = `# Heroku Procfile
web: npm start
worker: node worker.js

# Dockerfile of the web application
FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .
CMD ["npm", "start"]`;

export const herokuCopy: { tr: GuideCopy; en: GuideCopy } = {
  tr: {
    title: "Heroku Alternatifi: Heroku’dan DeployVera’ya Geçiş — DeployVera",
    description: "Heroku alternatifi: Heroku Şubat 2026’da sustaining engineering modeline geçti. Procfile, config vars ve Postgres’i taşıma adımları; ne zaman kalmalı?",
    eyebrow: "DeployVera PaaS · Heroku alternatifi",
    heading: "Heroku alternatifi: Heroku’dan DeployVera’ya geçiş",
    intro: "Heroku, 6 Şubat 2026 tarihli resmî duyurusunda “sustaining engineering” modeline (kararlılık, güvenlik, güvenilirlik ve destek odaklı) geçtiğini açıkladı. Bugün Heroku kullanan müşteriler için değişiklik olmadığı da aynı duyuruda yazıyor; yani acil bir taşınma gerekmiyor. Yine de yeni bir alternatif değerlendiriyorsanız, bu sayfa Procfile, config vars ve Heroku Postgres’in DeployVera’da nereye karşılık geldiğini ve nerede karşılık gelmediğini anlatır.",
    author: AUTHOR, reviewed: "Son gözden geçirme", pricing: "Paketleri incele",
    blocks: [
      { heading: "Heroku’da kalmak mantıklı olabilir", tone: "fit", items: [
        "Duyuruya göre bugün Heroku kullanan müşteriler için değişiklik yok; platform desteklenmeye devam ediyor ve üretim işleri için kullanılabiliyor.",
        "Heroku eklentilerine (add-on) ve Heroku’ya özgü akışlara bağımlıysanız, geçiş maliyeti kazanımdan büyük olabilir.",
        "Mevcut Enterprise sözleşmeleriniz varsa, duyuruya göre mevcut sözleşmeler ve yenilemeler olağan şekilde sürüyor.",
      ] },
      { heading: "DeployVera daha uygun olabilir", tone: "fit", items: [
        "Uygulamanız Dockerfile veya desteklenen bir otomatik build ile çalışıyor ve kesintisiz çalışması gerekiyorsa.",
        "Aylık ücreti TL cinsinden, CPU, RAM, SSD ve uygulama limitleriyle birlikte baştan görmek istiyorsanız.",
        "Kart girmeden ücretsiz paketle başlayıp ücretli paketlerde boşta uyku olmamasını istiyorsanız.",
        "Uygulamanın yanında yönetilen PostgreSQL, MySQL, MongoDB veya Redis arıyorsanız.",
      ] },
      { heading: "DeployVera’nın sunmadıkları", tone: "limit", items: [
        "Heroku eklenti pazarının karşılığı yoktur.",
        "Procfile okunmaz; web komutu Dockerfile veya build’deki başlatma komutuna taşınır.",
        "Zamanlanmış yedek PostgreSQL, MySQL ve MongoDB için, indirme ve dosyadan geri yükleme yalnız PostgreSQL içindir. SLA taahhüdü verilmez.",
        "Docker Compose dosyaları olduğu gibi çalıştırılmaz.",
      ] },
    ],
    mapHeading: "Heroku kavramları DeployVera’da nereye gider?",
    mapIntro: "Heroku tarafındaki satırlar Heroku’nun kendi belgelerinden alınmıştır (kaynaklar aşağıda).",
    mapColumns: ["Heroku", "DeployVera karşılığı", "Not"],
    mapRows: [
      ["Procfile’daki web süreci", "Dockerfile CMD’si veya package.json start komutu", "Heroku belgesine göre web, dış HTTP trafiği alabilen tek süreç türüdür; DeployVera’da uygulama 0.0.0.0 adresinde ve PORT ortam değişkenindeki portta dinlemelidir."],
      ["Procfile’daki worker süreci", "Ayrı bir uygulama", "Her süreç türü ayrı bir uygulamaya bölünür; her paketin uygulama kotası canlı katalogda yazılıdır."],
      ["release süreci (release phase)", "Başlatma komutu veya elle çalıştırma", "Heroku’da release komutu sürüm aşamasında çalışır; DeployVera’da bunun otomatik karşılığı belgelenmemiştir, migration’ları kendiniz planlayın."],
      ["Config vars", "Ortam değişkenleri", "Heroku belgesine göre config vars uygulamaya ortam değişkeni olarak sunulur; aynı adlarla panelden tanımlanır."],
      ["Heroku Postgres", "Yönetilen PostgreSQL", "pg:backups ile alınan döküm pg_restore ile aktarılır; içe aktarım çoğu zaman destek eşliğinde yapılır."],
      ["Add-on’lar", "Karşılığı yok", "Redis, MySQL ve MongoDB yönetilen veritabanı olarak vardır; diğer eklentiler için harici hizmet kullanın."],
    ],
    stepsHeading: "Geçiş adımları",
    stepsIntro: "Önce uygulamayı DeployVera’da paralel çalıştırın; veriyi taşımadan önce hiçbir şeyi kapatmayın.",
    steps: [
      { title: "Procfile’ı Dockerfile’a çevirin", body: "web satırındaki komutu Dockerfile CMD’sine taşıyın. Uygulama 0.0.0.0 adresinde ve PORT ortam değişkenindeki portta dinlemelidir. worker gibi diğer süreçler için ayrı uygulama açın.", code: PROCFILE },
      { title: "Config vars değerlerini taşıyın", body: "Heroku’da heroku config komutu tüm config vars değerlerini listeler. Gizli değerleri güvenli bir yoldan alıp DeployVera panelinde ortam değişkeni olarak tanımlayın; repoya yazmayın." },
      { title: "Depoyu bağlayıp dağıtın", body: "Panelde GitHub veya GitLab deponuzu ve branch’i seçin, portu girin ve build loglarını izleyin. Önce ücretsiz paketle deneyebilirsiniz." },
      { title: "Veritabanı kullanıyorsanız yazmaları durdurun", body: "Veri dökülürken değişmemelidir. Bakım penceresi planlayın; Taşımayı doğrulayana kadar Heroku uygulamasını silmeyin." },
      { title: "Heroku Postgres yedeğini alın", body: "Heroku belgesindeki komutlarla yedek alıp indirin.", code: "heroku pg:backups:capture --app APP_NAME\nheroku pg:backups:download --app APP_NAME   # latest.dump" },
      { title: "DeployVera’da PostgreSQL oluşturup içe aktarın", body: "Panelin Veritabanları sayfasında PostgreSQL oluşturun. İç ağ adresi internetten erişilebilir olmayabilir; doğrudan ağ yolunuz yoksa destek talebiyle operatör eşliğinde içe aktarım isteyin. Doğrudan erişiminiz varsa pg_restore kullanabilirsiniz." },
      { title: "DATABASE_URL’i değiştirip doğrulayın", body: "Uygulamanın çalışma ortamındaki DATABASE_URL değerini yeni veritabanına çevirip yeniden dağıtın; satır sayılarını ve kritik sorguları eski veritabanıyla karşılaştırın. Heroku uygulamasını her şey doğrulanana kadar tutun." },
    ],
    notesHeading: "Bilmeniz gerekenler",
    notes: [
      "Heroku’nun resmî duyurusu 6 Şubat 2026 tarihlidir; metne göre platform desteklenmeye devam eder ve bugün Heroku kullanan müşteriler için değişiklik yoktur. Yeni Enterprise sözleşmeleri artık sunulmuyor.",
      "Heroku belgelerinden yalnızca Procfile, config vars ve Postgres yedekleme sayfalarındaki ifadeler kullanılmıştır; diğer Heroku özellikleri hakkında iddia yoktur.",
      "DeployVera’da veritabanı yedekleri platform düzeyindedir; kritik veri için bağımsız bir yedek politikası belirleyin.",
    ],
    sourcesLabel: "Kaynaklar", retrieved: "erişim",
    sources: [src.herokuUpdate, src.herokuProcfile, src.herokuConfigVars, src.herokuPgBackups],
    related: [{ to: "/tr/vercel-alternatifi", label: "Vercel alternatifi" }, { to: "/tr/ucretsiz-docker-hosting", label: "Ücretsiz Docker hosting" }, { to: "/tr/supabase-gecis", label: "Supabase’den geçiş" }, { to: "/docs/tr/backups", label: "Yedekler ve dışa aktarma" }],
    faqHeading: "Heroku alternatifi hakkında sık sorulan sorular",
    faq: [
      ["Heroku kapanıyor mu?", "Hayır. Heroku’nun 6 Şubat 2026 tarihli duyurusuna göre platform desteklenmeye devam ediyor; yeni özellik yerine kararlılık, güvenlik, güvenilirlik ve desteğe odaklanan bir modele geçiliyor. Duyuruda bir kapanış tarihi yer almıyor."],
      ["Hemen taşınmam gerekir mi?", "Duyuruya göre bugün Heroku kullanan müşteriler için değişiklik yok. Taşınma kararı, ihtiyaçlarınıza ve eklenti bağımlılığınıza bağlıdır."],
      ["Procfile’ım DeployVera’da çalışır mı?", "Hayır, Procfile okunmaz. Web komutunu Dockerfile CMD’sine veya başlatma komutuna taşırsınız; worker için ayrı uygulama açarsınız."],
      ["Heroku Postgres verimi nasıl taşırım?", "heroku pg:backups ile yedek alıp indirir, DeployVera’da oluşturduğunuz PostgreSQL’e aktarırsınız. İç ağ adresi internetten erişilebilir olmayabileceği için içe aktarım çoğu zaman destek eşliğinde yapılır."],
      ["Ücretsiz deneyebilir miyim?", "Evet. Kısıtlı bir ücretsiz paket vardır (tek uygulama, özel alan adı yok) ve kart gerekmez. Studio ise ilk günden ücretli, aylık ya da yıllık faturalanan bir pakettir; ücretli paketlerde konteyner boşta uyumaz."],
    ],
    ctaHeading: "Uygulamanızı önce ücretsiz paketle deneyin.",
    ctaBody: "Heroku’ya dokunmadan uygulamayı DeployVera’da paralel çalıştırın; veri taşıma kararını sonra verin.",
    ctaButton: "Ücretsiz hesap oluştur",
  },
  en: {
    title: "Heroku Alternative: Moving from Heroku to DeployVera — DeployVera",
    description: "Heroku alternative: Heroku moved to a sustaining engineering model in February 2026. How to move Procfile, config vars and Postgres, and when to stay.",
    eyebrow: "DeployVera PaaS · Heroku alternative",
    heading: "Heroku alternative: moving from Heroku to DeployVera",
    intro: "In its official post dated February 6, 2026, Heroku said it is transitioning to a “sustaining engineering” model focused on stability, security, reliability and support. The same post says nothing changes for customers using Heroku today, so no urgent move is required. If you are still evaluating an alternative, this page shows where the Procfile, config vars and Heroku Postgres map on DeployVera, and where they do not.",
    author: AUTHOR_EN, reviewed: "Last reviewed", pricing: "See plans",
    blocks: [
      { heading: "Staying on Heroku can make sense", tone: "fit", items: [
        "According to the post, nothing changes for customers using Heroku today; the platform remains supported and usable for production workloads.",
        "If you depend on Heroku add-ons or Heroku-specific workflows, the cost of moving may exceed the gain.",
        "If you have Enterprise contracts, the post says existing contracts and renewals continue as usual.",
      ] },
      { heading: "DeployVera may fit better", tone: "fit", items: [
        "Your app runs from a Dockerfile or a supported automatic build and should run continuously.",
        "You want the monthly price shown up front, in TRY, USD or EUR, with CPU, RAM, SSD and application limits.",
        "You want to start on a free plan that needs no card, with no idle sleep on paid plans.",
        "You want managed PostgreSQL, MySQL, MongoDB or Redis next to the app.",
      ] },
      { heading: "What DeployVera does not offer", tone: "limit", items: [
        "There is no equivalent of the Heroku add-on marketplace.",
        "The Procfile is not read; the web command moves to the Dockerfile or the build’s start command.",
        "Scheduled backups exist for PostgreSQL, MySQL and MongoDB, download and restore from a file for PostgreSQL only. No SLA is offered.",
        "Docker Compose files are not run as-is.",
      ] },
    ],
    mapHeading: "Where do Heroku concepts go on DeployVera?",
    mapIntro: "Statements about Heroku come from Heroku’s own documentation (sources below).",
    mapColumns: ["Heroku", "On DeployVera", "Note"],
    mapRows: [
      ["The web process in the Procfile", "The Dockerfile CMD or the package.json start command", "Per Heroku’s documentation, web is the only process type that can receive external HTTP traffic; on DeployVera the app must listen on 0.0.0.0 on the port from the PORT environment variable."],
      ["The worker process in the Procfile", "A separate application", "Each process type becomes its own application; each plan’s application quota is in the live catalog."],
      ["The release process (release phase)", "The start command or a manual step", "On Heroku the release command runs in the release phase; DeployVera documents no automatic equivalent, so plan migrations yourself."],
      ["Config vars", "Environment variables", "Per Heroku’s documentation, config vars are exposed to the app as environment variables; define the same names in the panel."],
      ["Heroku Postgres", "Managed PostgreSQL", "Dump with pg:backups and load with pg_restore; the import often happens with support."],
      ["Add-ons", "No equivalent", "Redis, MySQL and MongoDB exist as managed databases; use an external service for other add-ons."],
    ],
    stepsHeading: "Migration steps",
    stepsIntro: "Run the app on DeployVera in parallel first; do not switch anything off before moving data.",
    steps: [
      { title: "Turn the Procfile into a Dockerfile", body: "Move the command on the web line into the Dockerfile CMD. The app must listen on 0.0.0.0 on the port from the PORT environment variable. Create a separate application for other processes such as a worker.", code: PROCFILE },
      { title: "Move the config vars", body: "On Heroku the heroku config command lists all config vars. Take the secret values through a safe channel and define them as environment variables in the DeployVera panel; keep them out of the repository." },
      { title: "Connect the repository and deploy", body: "In the panel choose your GitHub or GitLab repository and branch, enter the port and watch the build logs. You can try it on the free plan first." },
      { title: "If you use a database, stop writes", body: "Data must not change while you dump it. Plan a maintenance window; do not delete the Heroku app until the move is verified." },
      { title: "Take a Heroku Postgres backup", body: "Capture and download a backup with the commands from Heroku’s documentation.", code: "heroku pg:backups:capture --app APP_NAME\nheroku pg:backups:download --app APP_NAME   # latest.dump" },
      { title: "Create PostgreSQL on DeployVera and import", body: "On the panel’s Databases page create PostgreSQL. The private endpoint may not be reachable from the internet; without a direct network path, ask support for an operator-assisted import. With direct access you can use pg_restore." },
      { title: "Switch DATABASE_URL and verify", body: "Point DATABASE_URL in the application’s runtime environment at the new database and redeploy; compare row counts and critical queries with the old one. Keep the Heroku app until everything is verified." },
    ],
    notesHeading: "What to know",
    notes: [
      "Heroku’s official post is dated February 6, 2026; per its text the platform remains supported and nothing changes for customers using Heroku today. New Enterprise contracts are no longer offered.",
      "Only statements from Heroku’s Procfile, config vars and Postgres backup pages are used; nothing is claimed about other Heroku features.",
      "Database backups on DeployVera are platform-level; set an independent backup policy for critical data.",
    ],
    sourcesLabel: "Sources", retrieved: "retrieved",
    sources: [src.herokuUpdate, src.herokuProcfile, src.herokuConfigVars, src.herokuPgBackups],
    related: [{ to: "/vercel-alternative", label: "Vercel alternative" }, { to: "/en/free-docker-hosting", label: "Free Docker hosting" }, { to: "/supabase-migration", label: "Moving from Supabase" }, { to: "/docs/en/backups", label: "Backups and exports" }],
    faqHeading: "Frequently asked questions about a Heroku alternative",
    faq: [
      ["Is Heroku shutting down?", "No. According to Heroku’s February 6, 2026 post the platform remains supported; it is moving to a model focused on stability, security, reliability and support instead of new features. The post announces no end date."],
      ["Do I have to move right now?", "The post says nothing changes for customers using Heroku today. Whether to move depends on your needs and your add-on dependencies."],
      ["Does my Procfile work on DeployVera?", "No, the Procfile is not read. You move the web command to the Dockerfile CMD or start command and create a separate application for a worker."],
      ["How do I move my Heroku Postgres data?", "Capture and download a backup with heroku pg:backups and load it into the PostgreSQL you create on DeployVera. Because the private endpoint may not be reachable from the internet, the import often happens with support."],
      ["Can I try it for free?", "Yes. There is a restricted free plan (one app, no custom domain) and no card is required. Studio is paid from day one and billed monthly or yearly; containers on paid plans do not sleep when idle."],
    ],
    ctaHeading: "Try the app on the free plan first.",
    ctaBody: "Run the app on DeployVera in parallel without touching Heroku; decide about the data later.",
    ctaButton: "Create a free account",
  },
};
