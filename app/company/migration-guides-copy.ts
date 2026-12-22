/**
 * Copy of the Netlify alternative and Supabase migration pages (tr + en).
 * Statements about Netlify and Supabase come from docs/comparisons.ts
 * (alternativeSources, retrieved 2026-11-16). Statements about DeployVera
 * follow docs/content.ts (quickstart, static-html, plans-and-databases,
 * backups, compose-migration). Nothing about the panel UI is described beyond
 * what those documents state.
 */
import { alternativeSources as src } from "../docs/comparisons";
import type { GuideCopy } from "./migration-guide";

const AUTHOR = "Yusuf Celal Çelik · DeployVera kurucusu";
const AUTHOR_EN = "Yusuf Celal Çelik · Founder of DeployVera";

export const NETLIFY_PATHS = { tr: "/tr/netlify-alternatifi", en: "/netlify-alternative" } as const;
export const SUPABASE_PATHS = { tr: "/tr/supabase-gecis", en: "/supabase-migration" } as const;

const TOML = `[build]
  command = "npm run build"
  publish = "dist"

[build.environment]
  NODE_VERSION = "20"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200`;

export const netlifyCopy: { tr: GuideCopy; en: GuideCopy } = {
  tr: {
    title: "Netlify Alternatifi: Netlify’dan DeployVera’ya Geçiş — DeployVera",
    description: "Netlify alternatifi: Netlify ne zaman daha iyi, DeployVera ne zaman uygun? netlify.toml’daki build komutu, yayın klasörü ve ortam değişkenlerini taşıma.",
    eyebrow: "DeployVera PaaS · Netlify alternatifi",
    heading: "Netlify alternatifi: ne zaman DeployVera, ne zaman Netlify?",
    intro: "Netlify ön yüz projeleri için olgun bir platform. DeployVera ise GitHub ya da GitLab’daki Docker veya statik uygulamayı sabit aylık paketle çalıştırır. Bu sayfa ikisinin hangi durumda uygun olduğunu ve netlify.toml dosyanızdaki ayarların DeployVera’da nereye karşılık geldiğini anlatır.",
    author: AUTHOR, reviewed: "Son gözden geçirme", pricing: "Paketleri incele",
    blocks: [
      { heading: "Netlify daha uygun olabilir", tone: "fit", items: [
        "Ön yüz ağırlıklı bir projeniz var ve her değişiklik için önizleme dağıtımı istiyorsanız. Netlify’ın Free planı sınırsız deploy preview içerir.",
        "Functions, küresel CDN, Blob depolama veya Netlify Database gibi platform özelliklerini kullanıyorsanız.",
        "Ekibinizin iş akışı Netlify’ın önizleme ve bağlam (context) yapısına dayanıyorsa.",
      ] },
      { heading: "DeployVera daha uygun olabilir", tone: "fit", items: [
        "Uygulamanız Dockerfile ile çalışan bir API veya web uygulamasıysa ve kesintisiz çalışması gerekiyorsa.",
        "Aylık ücreti TL, USD ya da EUR olarak, CPU, RAM, SSD ve uygulama limitleriyle birlikte baştan görmek istiyorsanız.",
        "Statik bir site veya SPA’yı kart girmeden, ücretsiz paketle yayınlamak istiyorsanız.",
        "Uygulamanın yanında yönetilen PostgreSQL, MySQL, MongoDB veya Redis arıyorsanız.",
        "Dağıtımı Claude veya Cursor gibi bir AI ajanından yönetmek istiyorsanız.",
      ] },
      { heading: "DeployVera’nın sunmadıkları", tone: "limit", items: [
        "Pull request başına önizleme dağıtımı, serverless veya edge fonksiyonlar ve küresel CDN yoktur.",
        "netlify.toml dosyasındaki yönlendirme (redirect) ve header kuralları okunmaz.",
        "Netlify Forms, Identity gibi platform servislerinin karşılığı yoktur.",
        "Zamanlanmış yedek PostgreSQL, MySQL ve MongoDB için, indirme ve dosyadan geri yükleme yalnız PostgreSQL içindir.",
      ] },
    ],
    mapHeading: "netlify.toml ayarları DeployVera’da nereye gider?",
    mapIntro: "Aşağıdaki örnek tipik bir Vite/SPA projesinin netlify.toml dosyasıdır. Tablo her bölümün karşılığını gösterir.",
    mapColumns: ["netlify.toml", "DeployVera karşılığı", "Not"],
    mapRows: [
      ["[build] command", "Panelde build komutu veya Dockerfile", "Teknik ayarlarda build/start komutları tanımlanır."],
      ["[build] publish", "Statik frontend / SPA yayın klasörü", "Kök dizin yayın klasörü olarak kabul edilmez; dist gibi bir alt klasör yazın."],
      ["[[redirects]]", "SPA için dahili yönlendirme; diğerleri için Dockerfile", "Statik mod, bulunamayan yolları index.html’e düşürür. 301 gibi özel kurallar için Nginx’li bir Dockerfile kullanın."],
      ["[build.environment]", "Panelde ortam değişkenleri", "Gizli değerleri depoya yazmayın; panelde girin."],
      ["[context.*]", "Doğrudan karşılığı yok", "Uygulama bağlı olduğu tek branch’teki push’ları izler. Staging için ayrı bir uygulama (ayrı bir uygulama hakkı) açabilirsiniz."],
    ],
    stepsHeading: "Netlify’dan DeployVera’ya geçiş adımları",
    stepsIntro: "Örnek, Vite ile üretilmiş bir SPA’dır. Dockerfile ile çalışan bir sunucu uygulaması için 1. adımda Dockerfile yöntemini seçin.",
    steps: [
      { title: "netlify.toml dosyasını okuyun", body: "build komutunu, publish klasörünü, yönlendirmeleri ve ortam değişkenlerini not edin.", code: TOML },
      { title: "Depoyu bağlayın ve yayın yöntemini seçin", body: "GitHub ya da GitLab hesabınızı bağlayıp depoyu ve branch’i seçin. Statik bir site veya SPA için otomatik build yöntemini bırakıp Statik frontend / SPA seçeneğini açın ve yayın klasörüne /dist yazın; port otomatik olarak 80 olur. Sunucu uygulamanız varsa Dockerfile yöntemini seçin ve uygulamanın 0.0.0.0 adresinde, belirlediğiniz portta dinlediğinden emin olun." },
      { title: "Build ve başlatma komutlarını girin", body: "netlify.toml içindeki command değerini panelin teknik ayarlarındaki build komutuna taşıyın. Sürüm gerekiyorsa (örneğin NODE_VERSION) çalışma ortamı sürümünü aynı ayar grubunda seçin." },
      { title: "Ortam değişkenlerini panele girin", body: "Netlify arayüzünde veya [build.environment] altında tuttuğunuz değerleri DeployVera panelinde ortam değişkeni olarak tanımlayın. Tarayıcıya giden bir build değişkeniyse (örneğin VITE_ ile başlayanlar) değeri build öncesi tanımlayın." },
      { title: "Yönlendirmeleri uyarlayın", body: "SPA için ayrıca bir şey yapmanız gerekmez: bulunamayan yollar index.html’e düşer. Gerçek 404 veya 301 kuralları gerekiyorsa Dockerfile yöntemiyle Nginx imajına kendi yapılandırmanızı kopyalayın. Functions kullanıyorsanız bunları sürekli çalışan bir Node.js sunucusuna taşımanız gerekir." },
      { title: "Dağıtın, test edin, sonra alan adını çevirin", body: "İlk dağıtımın build loglarını izleyin, geçici adreste ana sayfayı ve alt sayfaları açıp yenileyin. Her şey yolundaysa alan adını ekleyip panelde gösterilen DNS kaydını uygulayın ve HTTPS’i kontrol edin. DNS’i çevirene kadar Netlify sitesini açık tutun." },
    ],
    notesHeading: "Kaynaklar ve notlar",
    notes: [
      "Netlify Free planı $0 ve 300 kredi ile sunulur; Personal $9 (1.000 kredi), Pro $20 (3.000 kredi). Üretim dağıtımı, hesaplama ve bant genişliği krediden düşer. Güncel durum için resmi fiyat sayfasına bakın.",
      "netlify.toml içinde [build] command ve publish, [[redirects]], [context] ve ortam değişkenleri tanımlanabilir; bağlam ayarları ve yönlendirmeler Netlify’a özgüdür.",
    ],
    sourcesLabel: "Kaynaklar", retrieved: "erişim",
    sources: [src.netlifyPricing, src.netlifyToml],
    related: [{ to: "/tr/vercel-alternatifi", label: "Vercel alternatifi" }, { to: "/tr/supabase-gecis", label: "Supabase’den geçiş" }, { to: "/docs/tr/static-html", label: "Statik HTML sitesi yayınlama" }, { to: "/tr/claude-code-ile-deploy", label: "Claude Code ile deploy" }],
    faqHeading: "Netlify’dan geçiş hakkında sık sorulan sorular",
    faq: [
      ["Netlify’daki statik sitemi DeployVera’ya taşıyabilir miyim?", "Evet. Statik frontend / SPA seçeneğiyle build çıktısı klasörünü Nginx ile yayınlayabilirsiniz. Yayın klasörü olarak kök dizin kabul edilmez; dist veya public gibi bir alt klasör seçin."],
      ["netlify.toml’daki yönlendirmeler çalışır mı?", "DeployVera netlify.toml dosyasını okumaz. SPA’lar için bulunamayan yollar zaten index.html’e düşer. Diğer yönlendirme ve header kuralları için Dockerfile ile Nginx yapılandırması ekleyin veya uygulama kodunda tanımlayın."],
      ["Netlify Functions DeployVera’da çalışır mı?", "Hayır. Serverless ve edge fonksiyon desteği yoktur. Fonksiyonlarınızı sürekli çalışan bir Node.js (veya başka dilde) HTTP uygulamasına çevirip Dockerfile ile yayınlayabilirsiniz."],
      ["Ücretsiz paket yeterli olur mu?", "DeployVera’nın ücretsiz paketi kart istemez (tek uygulama, özel alan adı yok). Küçük bir statik site veya demo için yeterli olabilir; sınırlar canlı katalogdadır. Studio ilk günden ücretli bir pakettir."],
      ["TL ile ödeme yapabilir miyim?", "DeployVera paketleri TL, USD ve EUR fiyatla listeler. Netlify’ın fiyat sayfasında tutarlar dolar ile gösterilir."],
    ],
    ctaHeading: "Önce ücretsiz paketle deneyin.",
    ctaBody: "Netlify sitenizi kapatmadan DeployVera’da paralel bir kopya yayınlayın; her şey yolundaysa alan adını çevirin.",
    ctaButton: "Ücretsiz hesap oluştur",
  },
  en: {
    title: "Netlify Alternative: Move from Netlify — DeployVera",
    description: "Looking for a Netlify alternative? When Netlify is the better fit, when DeployVera fits, and how to move netlify.toml build, publish, redirects and env vars.",
    eyebrow: "DeployVera PaaS · Netlify alternative",
    heading: "Netlify alternative: when to pick DeployVera, when to stay",
    intro: "Netlify is a mature platform for frontend projects. DeployVera runs Docker or static apps from GitHub or GitLab on a fixed monthly plan. This page explains when each fits and where the settings in your netlify.toml end up on DeployVera.",
    author: AUTHOR_EN, reviewed: "Last reviewed", pricing: "See plans",
    blocks: [
      { heading: "Netlify may fit better", tone: "fit", items: [
        "You build a frontend-heavy project and want a preview deployment for every change; Netlify’s Free plan includes unlimited deploy previews.",
        "You use platform features such as Functions, the global CDN, Blob storage or Netlify Database.",
        "Your team workflow depends on Netlify’s previews and deploy contexts.",
      ] },
      { heading: "DeployVera may fit better", tone: "fit", items: [
        "Your app is a Dockerfile-based API or web app that must run continuously.",
        "You want the monthly price in TRY, USD or EUR, shown with CPU, RAM, SSD and application limits up front.",
        "You want to publish a static site or SPA on the free plan with no card.",
        "You want managed PostgreSQL, MySQL, MongoDB or Redis next to the app.",
        "You want to manage deployments from an AI agent such as Claude or Cursor.",
      ] },
      { heading: "What DeployVera does not offer", tone: "limit", items: [
        "No per-pull-request preview deployments, serverless or edge functions, or global CDN.",
        "Redirect and header rules in netlify.toml are not read.",
        "No equivalent of platform services such as Netlify Forms or Identity.",
        "Scheduled backups exist for PostgreSQL, MySQL and MongoDB, download and restore from a file for PostgreSQL only.",
      ] },
    ],
    mapHeading: "Where do netlify.toml settings go on DeployVera?",
    mapIntro: "The example is a typical Vite SPA netlify.toml. The table maps each section.",
    mapColumns: ["netlify.toml", "On DeployVera", "Note"],
    mapRows: [
      ["[build] command", "Build command in the panel, or a Dockerfile", "Build and start commands are set in the technical settings."],
      ["[build] publish", "Static frontend / SPA publish directory", "The repository root is rejected as publish directory; use a subfolder such as dist."],
      ["[[redirects]]", "Built-in SPA fallback; Dockerfile for the rest", "Static mode falls back to index.html for unknown paths. For 301s and similar rules use a Dockerfile with Nginx."],
      ["[build.environment]", "Environment variables in the panel", "Keep secrets out of the repository; enter them in the panel."],
      ["[context.*]", "No direct equivalent", "An application follows pushes to its one connected branch. For staging you can create a separate application (it uses its own application slot)."],
    ],
    stepsHeading: "Steps to move from Netlify to DeployVera",
    stepsIntro: "The example is a Vite-built SPA. For a server app with a Dockerfile, choose the Dockerfile method in step 2.",
    steps: [
      { title: "Read your netlify.toml", body: "Note the build command, publish folder, redirects and environment variables.", code: TOML },
      { title: "Connect the repository and pick a method", body: "Connect GitHub or GitLab and choose the repository and branch. For a static site or SPA keep the automatic build method, enable Static frontend / SPA and set the publish directory to /dist; the port becomes 80 automatically. For a server app choose the Dockerfile method and make sure it listens on 0.0.0.0 and the port you set." },
      { title: "Enter build and start commands", body: "Move the command value from netlify.toml to the build command in the panel’s technical settings. If you need a version (for example NODE_VERSION), pick the runtime version in the same settings group." },
      { title: "Add environment variables in the panel", body: "Define the values you kept in the Netlify UI or under [build.environment] as environment variables in the DeployVera panel. For build-time variables that reach the browser (for example those starting with VITE_), set the value before the build." },
      { title: "Adapt redirects", body: "An SPA needs nothing extra: unknown paths fall back to index.html. If you need real 404s or 301s, use the Dockerfile method and copy your own Nginx configuration into the image. If you use Functions, move them into an always-running Node.js server." },
      { title: "Deploy, test, then switch the domain", body: "Watch the first deployment’s build logs and open the home page and sub-pages on the temporary address, including a refresh on a sub-page. When it works, add your domain, apply the DNS record the panel shows and check HTTPS. Keep the Netlify site up until DNS has switched." },
    ],
    notesHeading: "Sources and notes",
    notes: [
      "Netlify’s Free plan is $0 with 300 credits; Personal is $9 (1,000 credits) and Pro is $20 (3,000 credits). Production deploys, compute and bandwidth use credits. Check the official pricing page for the current state.",
      "netlify.toml can define [build] command and publish, [[redirects]], [context] and environment variables; contexts and redirects are Netlify-specific.",
    ],
    sourcesLabel: "Sources", retrieved: "retrieved",
    sources: [src.netlifyPricing, src.netlifyToml],
    related: [{ to: "/vercel-alternative", label: "Vercel alternative" }, { to: "/supabase-migration", label: "Supabase migration" }, { to: "/docs/en/static-html", label: "Deploying a plain HTML site" }, { to: "/deploy-from-claude-code", label: "Deploy from Claude Code" }],
    faqHeading: "Frequently asked questions about moving from Netlify",
    faq: [
      ["Can I move my static Netlify site to DeployVera?", "Yes. With Static frontend / SPA the build output folder is served by Nginx. The repository root is not accepted as publish directory; choose a subfolder such as dist or public."],
      ["Do the redirects in netlify.toml work?", "DeployVera does not read netlify.toml. For SPAs, unknown paths already fall back to index.html. For other redirect and header rules add an Nginx configuration through a Dockerfile or define them in application code."],
      ["Do Netlify Functions run on DeployVera?", "No. There is no serverless or edge function support. You can turn your functions into an always-running HTTP app and publish it with a Dockerfile."],
      ["Is the free plan enough?", "DeployVera’s free plan needs no card (one app, no custom domain). It can be enough for a small static site or demo; limits are in the live catalog. Studio is a paid plan from day one."],
      ["Can I pay in Turkish lira?", "DeployVera lists plans in TRY, USD and EUR. Netlify’s pricing page shows amounts in US dollars."],
    ],
    ctaHeading: "Try it on the free plan first.",
    ctaBody: "Publish a parallel copy on DeployVera without shutting down your Netlify site, then switch the domain when it works.",
    ctaButton: "Create a free account",
  },
};

export const supabaseCopy: { tr: GuideCopy; en: GuideCopy } = {
  tr: {
    title: "Supabase’den Geçiş: Uygulamayı ve Postgres’i DeployVera’ya Taşıma",
    description: "Supabase’den DeployVera’ya geçiş rehberi: uygulamayı nasıl taşırsınız, pg_dump ile Postgres verisini nasıl aktarırsınız ve neler değişmez (Auth, Storage, Realtime).",
    eyebrow: "DeployVera PaaS · Supabase’den geçiş",
    heading: "Supabase’den DeployVera’ya geçiş",
    intro: "Supabase bir ürün paketidir: Postgres, Auth, Storage, Realtime ve Edge Functions. DeployVera bunların hepsini değiştirmez; uygulamanızın çalıştığı Docker ortamını ve yönetilen bir PostgreSQL’i sunar. Bu rehber neyin taşınabileceğini ve neyi Supabase’de bırakmanın daha mantıklı olduğunu ayırır.",
    author: AUTHOR, reviewed: "Son gözden geçirme", pricing: "Paketleri incele",
    blocks: [
      { heading: "DeployVera’ya taşıyabilecekleriniz", tone: "fit", items: [
        "Uygulamanın kendisi: API, web uygulaması veya worker; Dockerfile veya otomatik build ile.",
        "Düz Postgres olarak kullandığınız veritabanı: şema ve veri, pg_dump / pg_restore veya psql ile.",
        "Ortam değişkenleri, alan adı ve HTTPS.",
        "PostgreSQL için panelden yedek indirme ve dosyadan geri yükleme vardır.",
      ] },
      { heading: "DeployVera’nın değiştirmedikleri", tone: "limit", items: [
        "Supabase Auth (kullanıcı oturumları, sağlayıcılar): DeployVera’da karşılığı yoktur.",
        "Supabase Storage: dosya depolama servisi yoktur; Supabase’deki nesneler ayrıca taşınmalıdır.",
        "Realtime ve Edge Functions: karşılığı yoktur.",
      ] },
    ],
    mapHeading: "İki yol: hangisini seçmeli?",
    mapIntro: "Çoğu proje için en az riskli yol, yalnızca uygulamayı taşıyıp Supabase’i olduğu gibi kullanmaya devam etmektir.",
    mapColumns: ["Durum", "Önerilen yol", "Neden"],
    mapRows: [
      ["Auth, Storage veya Realtime kullanıyorsunuz", "Uygulama DeployVera’da, Supabase olduğu gibi kalır", "Bu servislerin DeployVera’da karşılığı yok. Uygulama Supabase’e kendi adresiyle bağlanmaya devam eder."],
      ["Supabase’i yalnızca düz Postgres olarak kullanıyorsunuz", "Uygulama ve veritabanı DeployVera’ya taşınır", "Verinin tamamı pg_dump ile taşınabilir; uygulama ile veritabanı aynı özel ağda çalışır."],
      ["Satır düzeyi güvenlik (RLS) politikalarınız auth.uid() kullanıyor", "Veritabanını taşımayın", "Bu politikalar Supabase Auth şemasına bağlıdır; Auth olmadan çalışmaz."],
    ],
    stepsHeading: "Taşıma adımları",
    stepsIntro: "1–3. adımlar her iki yol için de geçerlidir. 4–7. adımlar yalnızca Postgres verisini de taşıyacaksanız gerekir.",
    steps: [
      { title: "Uygulamayı Docker ile yayınlanabilir hale getirin", body: "Uygulamanın üretim komutuyla çalıştığından ve 0.0.0.0 adresinde, PORT ortam değişkenindeki portta dinlediğinden emin olun. Dockerfile ekleyin veya desteklenen otomatik build yöntemini kullanın." },
      { title: "Git deposunu bağlayıp ilk dağıtımı yapın", body: "Panelde depoyu ve branch’i seçin, portu girin, ortam değişkenlerini tanımlayın (Supabase adresiniz ve anahtarlarınız dahil; bunları depoya yazmayın) ve build loglarını izleyin. Auth, Storage veya Realtime kullanıyorsanız burada durabilirsiniz: uygulama DeployVera’da çalışır, Supabase olduğu gibi kalır." },
      { title: "Postgres’i de taşıyacaksanız önce yazmayı durdurun", body: "Dökümü alırken veri değişmesin. Bir bakım penceresi planlayın ve eski uygulamayı salt okunur veya kapalı tutun. Supabase projesini taşıma doğrulanana kadar silmeyin." },
      { title: "Supabase’den dökümü alın", body: "Supabase’de doğrudan bağlantı dizesini kullanın; ağınız IPv6 desteklemiyorsa Supabase’in session pooler dizesini kullanabilirsiniz. Yalnızca kendi şemanızı almak için auth ve storage gibi Supabase’e ait şemaları dışarıda bırakın.", code: "pg_dump \"$SUPABASE_DB_URL\" \\\n  --format=custom --no-owner --no-privileges \\\n  --schema=public --file=app.dump" },
      { title: "DeployVera’da PostgreSQL oluşturun", body: "Panelin Veritabanları sayfasından uygulamanızın bağlı olduğu hizmette PostgreSQL oluşturun. Veritabanının iç ağ uç noktasını ve bağlantı bilgilerini panelden alın. Her hizmette 3 yönetilen veritabanı oluşturabilirsiniz; panelin gösterdiği limit geçerlidir." },
      { title: "Dökümü içe aktarın", body: "İç ağ adresinin internetten erişilebilir olduğunu varsaymayın. Veritabanına doğrudan ağ yolunuz varsa pg_restore ile aktarın; yoksa destek talebi açın ve operatör eşliğinde içe aktarım isteyin (Taşıma paketi bir veritabanını kapsar). Supabase’in dashboard yedeği düz SQL ise psql -f ile de yüklenebilir. Supabase’e özgü uzantılar yeni veritabanında kendiliğinden gelmez; hangilerinin kullanılabildiğini destekle teyit edin.", code: "pg_restore --no-owner --no-privileges \\\n  --dbname \"$DATABASE_URL\" app.dump" },
      { title: "DATABASE_URL’i değiştirip doğrulayın", body: "Uygulamanın çalışma ortamındaki DATABASE_URL değerini DeployVera’daki veritabanıyla değiştirin ve yeniden dağıtın. Satır sayılarını, kritik sorguları ve uygulama loglarını eski veritabanıyla karşılaştırın. Her şey doğrulanana kadar Supabase projesini açık tutun." },
    ],
    notesHeading: "Bilmeniz gerekenler",
    notes: [
      "Supabase’in dashboard yedeği tüm şemalar için CREATE komutları içerir; yeni bir projeye yüklerken “nesne zaten var” gibi hatalar beklenir. Edge Functions, Auth ayarları, Realtime ayarları, uzantılar ve okuma replikaları bu yedekle taşınmaz; Storage için yalnızca dosya meta verisi yedeğe girer, nesnelerin kendisi ayrıca taşınmalıdır.",
      "DeployVera panelinde PostgreSQL için günlük zamanlanmış yedek, anlık yedek indirme ve dosyadan geri yükleme bulunur; zamanlanmış yedeklerin herhangi birini panelden geri yükleyebilirsiniz. Kritik veri için yine de bağımsız bir yedek politikası belirleyin.",
      "Bu rehberdeki pg_dump ve pg_restore komutları standart PostgreSQL araçlarıdır; seçenekleri kendi şemanıza göre uyarlayın.",
    ],
    sourcesLabel: "Kaynaklar", retrieved: "erişim",
    sources: [src.supabaseRestore],
    related: [{ to: "/tr/vercel-alternatifi", label: "Vercel alternatifi" }, { to: "/tr/netlify-alternatifi", label: "Netlify alternatifi" }, { to: "/docs/tr/backups", label: "Yedekler ve dışa aktarma" }, { to: "/docs/tr/plans-and-databases", label: "Paketler ve PostgreSQL" }],
    faqHeading: "Supabase’den geçiş hakkında sık sorulan sorular",
    faq: [
      ["DeployVera Supabase’in yerine geçer mi?", "Hayır. Supabase bir Postgres, Auth, Storage, Realtime ve Edge Functions paketidir. DeployVera uygulama çalışma ortamı ve yönetilen PostgreSQL sunar. Auth, Storage ve Realtime için Supabase’i kullanmaya devam edebilirsiniz."],
      ["Uygulamayı DeployVera’ya taşıyıp Supabase’i bırakabilir miyim?", "Evet. Uygulamanız Supabase’e kendi adresiyle bağlanır; ortam değişkenlerinde Supabase adresini ve anahtarlarını tanımlamanız yeterlidir. Veritabanını taşımak zorunda değilsiniz."],
      ["Postgres verisini nasıl taşırım?", "Supabase’den pg_dump ile döküm alıp DeployVera’da oluşturduğunuz PostgreSQL’e pg_restore ile aktarırsınız. İç ağ adresi internetten erişilebilir olmayabileceği için içe aktarım çoğu zaman destek eşliğinde yapılır."],
      ["Supabase Auth kullanıcılarım taşınır mı?", "Hayır. Kullanıcı oturumları ve Auth şeması DeployVera’ya taşınmaz. Auth kullanıyorsanız Supabase’i Auth için tutun."],
      ["Veritabanı için SLA var mı?", "Hayır. SLA taahhüdü verilmez."],
    ],
    ctaHeading: "Uygulamanızı önce ücretsiz paketle deneyin.",
    ctaBody: "Supabase’e dokunmadan uygulamayı DeployVera’da yayınlayın; veritabanını taşıma kararını sonra verin.",
    ctaButton: "Ücretsiz hesap oluştur",
  },
  en: {
    title: "Moving from Supabase: Migrate Your App and Postgres to DeployVera",
    description: "Supabase to DeployVera migration guide: how to move the app, how to move Postgres data with pg_dump, and what stays on Supabase (Auth, Storage, Realtime).",
    eyebrow: "DeployVera PaaS · Supabase migration",
    heading: "Moving from Supabase to DeployVera",
    intro: "Supabase is a bundle of products: Postgres, Auth, Storage, Realtime and Edge Functions. DeployVera does not replace all of them; it offers the Docker runtime for your app and a managed PostgreSQL. This guide separates what you can move from what is better left on Supabase.",
    author: AUTHOR_EN, reviewed: "Last reviewed", pricing: "See plans",
    blocks: [
      { heading: "What you can move to DeployVera", tone: "fit", items: [
        "The application itself: API, web app or worker, with a Dockerfile or automatic build.",
        "A database you use as plain Postgres: schema and data via pg_dump / pg_restore or psql.",
        "Environment variables, domain and HTTPS.",
        "PostgreSQL has a backup download and restore from a file in the panel.",
      ] },
      { heading: "What DeployVera does not replace", tone: "limit", items: [
        "Supabase Auth (user sessions, providers): there is no equivalent on DeployVera.",
        "Supabase Storage: there is no file storage service; objects on Supabase must be moved separately.",
        "Realtime and Edge Functions: no equivalent.",
      ] },
    ],
    mapHeading: "Two paths: which one?",
    mapIntro: "For most projects the lowest-risk path is to move only the app and keep using Supabase as it is.",
    mapColumns: ["Situation", "Suggested path", "Why"],
    mapRows: [
      ["You use Auth, Storage or Realtime", "App on DeployVera, Supabase stays as is", "These services have no equivalent on DeployVera. The app keeps connecting to Supabase at its own address."],
      ["You use Supabase only as plain Postgres", "Move the app and the database to DeployVera", "All data can be moved with pg_dump; app and database run on the same private network."],
      ["Your row level security (RLS) policies use auth.uid()", "Do not move the database", "Those policies depend on the Supabase Auth schema and will not work without it."],
    ],
    stepsHeading: "Migration steps",
    stepsIntro: "Steps 1–3 apply to both paths. Steps 4–7 are only needed if you also move the Postgres data.",
    steps: [
      { title: "Make the app deployable with Docker", body: "Make sure it runs with its production command and listens on 0.0.0.0 on the port from the PORT environment variable. Add a Dockerfile or use a supported automatic build method." },
      { title: "Connect the Git repository and deploy", body: "In the panel choose the repository and branch, enter the port, define environment variables (including your Supabase URL and keys; keep them out of the repository) and watch the build logs. If you use Auth, Storage or Realtime you can stop here: the app runs on DeployVera and Supabase stays as it is." },
      { title: "If you move Postgres too, stop writes first", body: "Data must not change while you dump it. Plan a maintenance window and keep the old app read-only or off. Do not delete the Supabase project until the move is verified." },
      { title: "Dump the database from Supabase", body: "Use Supabase’s direct connection string; if your network lacks IPv6 you can use Supabase’s session pooler string. To take only your own schema, leave out Supabase-owned schemas such as auth and storage.", code: "pg_dump \"$SUPABASE_DB_URL\" \\\n  --format=custom --no-owner --no-privileges \\\n  --schema=public --file=app.dump" },
      { title: "Create PostgreSQL on DeployVera", body: "On the panel’s Databases page create PostgreSQL on the service your app is attached to. Get the database’s private endpoint and credentials from the panel. Each service can have 3 managed databases; the limit the panel shows is authoritative." },
      { title: "Import the dump", body: "Do not assume the private endpoint is reachable from the internet. If you have a direct network path use pg_restore; otherwise open a support ticket and ask for an operator-assisted import (the Migration package covers one database). A plain SQL dump, such as Supabase’s dashboard backup, can also be loaded with psql -f. Supabase-specific extensions do not come along automatically; confirm with support which ones are available.", code: "pg_restore --no-owner --no-privileges \\\n  --dbname \"$DATABASE_URL\" app.dump" },
      { title: "Switch DATABASE_URL and verify", body: "Replace DATABASE_URL in the application’s runtime environment with the DeployVera database and redeploy. Compare row counts, critical queries and application logs with the old database. Keep the Supabase project until everything is verified." },
    ],
    notesHeading: "What to know",
    notes: [
      "Supabase’s dashboard backup contains CREATE commands for all schemas, so “already exists” errors are expected when loading into a new project. Edge Functions, Auth settings, Realtime settings, extensions and read replicas are not carried by that backup; for Storage only file metadata is in the backup and the objects themselves must be moved separately.",
      "In the DeployVera panel, PostgreSQL has a scheduled daily backup, an instant backup download and restore from a file; any scheduled backup can be restored from the panel. Still set an independent backup policy for critical data.",
      "pg_dump and pg_restore are standard PostgreSQL tools; adapt the options to your schema.",
    ],
    sourcesLabel: "Sources", retrieved: "retrieved",
    sources: [src.supabaseRestore],
    related: [{ to: "/vercel-alternative", label: "Vercel alternative" }, { to: "/netlify-alternative", label: "Netlify alternative" }, { to: "/docs/en/backups", label: "Backups and exports" }, { to: "/docs/en/plans-and-databases", label: "Plans and PostgreSQL" }],
    faqHeading: "Frequently asked questions about moving from Supabase",
    faq: [
      ["Does DeployVera replace Supabase?", "No. Supabase is a bundle of Postgres, Auth, Storage, Realtime and Edge Functions. DeployVera offers an application runtime and managed PostgreSQL. You can keep using Supabase for Auth, Storage and Realtime."],
      ["Can I move the app to DeployVera and leave Supabase as is?", "Yes. Your app connects to Supabase at its own address; define the Supabase URL and keys as environment variables. You do not have to move the database."],
      ["How do I move the Postgres data?", "Take a dump from Supabase with pg_dump and load it into the PostgreSQL you create on DeployVera with pg_restore. Because the private endpoint may not be reachable from the internet, the import often happens with support."],
      ["Do my Supabase Auth users move?", "No. User sessions and the Auth schema are not moved to DeployVera. If you use Auth, keep Supabase for it."],
      ["Is there an SLA for the database?", "No. No SLA is offered."],
    ],
    ctaHeading: "Try the app on the free plan first.",
    ctaBody: "Publish the app on DeployVera without touching Supabase; decide about the database later.",
    ctaButton: "Create a free account",
  },
};
