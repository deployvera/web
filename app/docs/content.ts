export type DocLanguage = "tr" | "en";
export type DocSection = {id:string;title:string;body:string[];items?:string[];code?:string};
export type DocPage = {slug:string;title:string;summary:string;sections:DocSection[]};
/** Single "last reviewed" date: docs, comparison pages, JSON-LD dateModified, sitemap lastmod. Bump only after re-checking the content. */
export const VERIFIED_AT = "2026-11-12";
export const MARKETING_REVIEWED_AT = VERIFIED_AT;
export const documentation: Record<DocLanguage, DocPage[]> = {
  "tr": [
    {
      "slug": "overview",
      "title": "DeployVera teknik dokümantasyonu",
      "summary": "Bir uygulamayı yayına almadan önce kapsamı, sınırları ve veri davranışını doğrulayın.",
      "sections": [
        {
          "id": "start",
          "title": "Nereden başlamalı",
          "body": [],
          "items": [
            "İlk kez yayınlıyorsanız: /docs/tr/quickstart",
            "Derleme ya da başlatma hatası aldıysanız: /docs/tr/build-errors",
            "Veritabanı ve worker gerekiyorsa: /docs/tr/database-and-worker",
            "Compose projesi taşıyorsanız: /docs/tr/compose-migration",
            "Yayını yapay zekâ aracınız yapsın istiyorsanız: /docs/tr/mcp"
          ]
        },
        {
          "id": "scope",
          "title": "Ücretin kapsamı",
          "body": [
            "Web uygulaması veya HTTP API, hizmetinizin uygulama kotasını ve ortak CPU/RAM/disk havuzunu kullanır. API barındırma için ayrı bir ürün almanız gerekmez.",
            "Yönetilen PostgreSQL etkin konteyner hizmetine bağlanır; ayrı veritabanı kotası vardır ve hizmet kaynaklarını paylaşır. Uygulama kotasıyla veritabanı kotası aynı değildir. Sayısal limit ve satın alma tutarı için canlı paket ekranını esas alın."
          ]
        },
        {
          "id": "sleep",
          "title": "Hareketsizlikte uyku",
          "body": [
            "Mevcut ürün çalışan Docker konteynerleri kullanır; trafik gelmediğinde otomatik uyutma veya sıfıra ölçekleme uygulanmaz. Kullanıcının durdurması, hizmetin askıya alınması, bakım veya uygulama hatası farklı durumlardır."
          ]
        },
        {
          "id": "data",
          "title": "Yeniden dağıtımda veri",
          "body": [
            "Uygulamanın geçici dosya sistemi kalıcı depolama değildir. Kalıcı volume ile eşleşen yollar ve ayrı yönetilen veritabanının verileri, normal uygulama yeniden dağıtımından bağımsızdır. Silme, veri taşıma ve veritabanı yeniden oluşturma farklı işlemlerdir."
          ]
        },
        {
          "id": "backup",
          "title": "Yedek ve geri yükleme",
          "body": [
            "Platformda günlük yedek ve şifreli dış kopya işleri bulunur. Müşteri panelinde PostgreSQL, MySQL ve MongoDB için günlük otomatik yedek her zaman açıktır (yalnız sunucuda son 7 yedek tutulur); PostgreSQL için ayrıca panelden anlık yedek indirilebilir (en çok 256 MB) ve bir yedek dosyası tek işlemde geri yüklenebilir (mevcut verinin üzerine yazar, yeniden kimlik doğrulama ve veritabanı adı onayı ister). Zamanlanmış yedeklerin herhangi birini panelden geri yükleyebilirsiniz (yeniden kimlik doğrulama ve veritabanı adı onayı ister, öncesinde güvenlik anlık görüntüsü alınır); Redis yedeklenmez. Belirli bir veritabanının son yedeği ve geri yükleme kapsamı destek üzerinden doğrulanmalıdır."
          ]
        },
        {
          "id": "examples",
          "title": "Örnek: veritabanı ve worker",
          "body": [
            "Yalnız basit siteler değil, veritabanı ve arka plan worker'ı olan uygulamalar da çalışır: web uygulaması, yönetilen PostgreSQL ve ayrı bir worker uygulaması birlikte çalıştırılabilir. Kopyalanabilir kodla adım adım rehber: /docs/tr/database-and-worker"
          ]
        }
      ]
    },
    {
      "slug": "quickstart",
      "title": "İlk uygulamanızı yayınlayın",
      "summary": "Git deposundan çalışan bir API veya web uygulamasına.",
      "sections": [
        {
          "id": "requirements",
          "title": "Başlamadan önce",
          "body": [],
          "items": [
            "Bir DeployVera hesabı. Ücretsiz paket için kart gerekmez.",
            "Kodunuz GitHub ya da GitLab’da veya herkese açık bir HTTPS deposunda.",
            "Uygulamanız HTTP isteklerini bir porttan dinliyor.",
            "Gizli anahtarlarınız depoda değil; panelde ortam değişkeni olarak gireceksiniz."
          ]
        },
        {
          "id": "prepare",
          "title": "Depoyu hazırla",
          "body": [
            "GitHub veya GitLab bağlantısı ya da herkese açık bir HTTPS deposu kullanın. Gitea yalnızca bağlayıcısı DeployVera tarafından etkinleştirilmiş hesaplarda görünür; genel self-servis akışın parçası değildir.",
            "Derlenecek dalı, Dockerfile veya otomatik derleme yöntemini ve uygulamanın dinlediği portu belirleyin. Sunucu `0.0.0.0` üzerinde dinlemelidir; yalnız `localhost` üzerinde dinleyen süreç proxy tarafından erişilemez."
          ]
        },
        {
          "id": "create",
          "title": "Panelde oluştur",
          "body": [],
          "items": [
            "Etkin hizmeti seçin; uygulama kotasını kontrol edin.",
            "Depo ve dalı seçin. Ücretli paketlerde otomatik dağıtım açılabilir; yalnız bağlı dalın push olaylarını izler.",
            "Derleme yöntemini, portu ve gerekli ortam değişkenlerini girin.",
            "Dağıtımı başlatın; derleme loglarını, ardından çalışma durumunu izleyin."
          ]
        },
        {
          "id": "python",
          "title": "Python API örneği",
          "body": [
            "Bu örnekte panelde uygulama portu 8000 olmalıdır. Modül yolunu kendi projenize göre değiştirin."
          ],
          "code": "FROM python:3.13-slim\nWORKDIR /app\nCOPY requirements.txt .\nRUN pip install --no-cache-dir -r requirements.txt\nCOPY . .\nCMD [\"uvicorn\", \"app.main:app\", \"--host\", \"0.0.0.0\", \"--port\", \"8000\"]"
        },
        {
          "id": "verify",
          "title": "Canlı sürümü doğrula",
          "body": [
            "Yayında durumu ile commit güncelliği farklı bilgiler verir. Çalışan sürümün SHA değerini, bağlı dalın son commit’iyle karşılaştırın. Başarısız veya iptal edilmiş bir deneme, önceki çalışan sürümün yeni commit olduğu anlamına gelmez. Build başarısız olursa nedenler ve çözümler için /docs/tr/build-errors makalesine bakın."
          ]
        },
        {
          "id": "node-version",
          "title": "Node.js sürümü yetmiyorsa (Railpack)",
          "body": [
            "Otomatik (Railpack) derlemede Node.js sürümü Derleme ve çalışma ayarlarından ya da `RAILPACK_NODE_VERSION=22` ortam değişkeniyle seçilir. Astro gibi bir araç Node.js 22.12 veya üstünü isterse ve seçilen sürüm yetmezse derleme `Node.js v22.11.0 is not supported` gibi bir hatayla durur.",
            "Çözüm: ana sürümü yükseltin (`RAILPACK_NODE_VERSION`) ve package.json `engines.node` alanını uyumlu tutun. Kesin bir alt sürüm gerekiyorsa Dockerfile derleme yöntemine geçip `FROM node:22.13-slim` gibi sabit bir imaj kullanın."
          ]
        },
        {
          "id": "faster-builds",
          "title": "Sonraki derlemeleri hızlandırma",
          "body": [
            "Derleme süresini kısaltmak için Dockerfile katman sırasını, `.dockerignore` dosyasını ve paket önbelleğini düzenleyebilirsiniz. Ayrıntılar için /docs/tr/faster-builds makalesine bakın."
          ]
        }
      ]
    },
    {
      "slug": "build-errors",
      "title": "Build hataları ve çözümleri",
      "summary": "Sık görülen build hataları: günlükte nasıl görünür, neden olur, DeployVera'da nasıl çözülür ve nasıl doğrulanır.",
      "sections": [
        {
          "id": "intro",
          "title": "Nasıl okunur",
          "body": [
            "Build başarısız olduğunda panelde derleme günlüğünü açın ve ilk gerçek hata satırını bulun; sondaki `exit code: 1` yalnızca özettir. Aşağıdaki başlıklar en sık karşılaşılandan başlar. Günlük örnekleri genel biçimdir, kendi günlüğünüzde adlar farklı olacaktır."
          ]
        },
        {
          "id": "compile",
          "title": "Derleme hatası (compile, özellikle Next.js)",
          "body": [
            "Günlükte görünümü: `Type error: ...`, `Failed to compile.` veya `process \"npm run build\" did not complete successfully: exit code: 1`.",
            "Nedeni: `next build` TypeScript ve ESLint hatalarında durur; yerel `npm run dev` bunları göstermeyebilir. Ayrıca Linux'ta büyük/küçük harfe duyarlı import yolları (`./UserCard` ile `./usercard`) ve package.json'da olmayan paketler derlemeyi bozar."
          ],
          "items": [
            "Yerelde temiz bir klonda `npm ci && npm run build` çalıştırın ve çıkan hataları düzeltin; tipleri `any` ile susturmayın.",
            "`Module not found` için import yolunun harflerini dosya adıyla eşleştirin ve paketi `npm install <paket>` ile ekleyin.",
            "Derleme anında gereken değişkenleri (ör. `NEXT_PUBLIC_*`) Ortam değişkenleri bölümüne ekleyin; bu değerler derlemede gömülür, değiştirince yeniden derleyin.",
            "Değişikliği push edip yeniden dağıtın.",
            "Doğrulama: yerelde `npm run build` 0 koduyla biter ve panelde yeni build 'Yayında' olur."
          ]
        },
        {
          "id": "nextjs-tip",
          "title": "İpucu: Next.js",
          "body": [
            "Next.js dağıtımında sık görülen sorunları şu dört adım önler: `next.config` içinde `output: 'standalone'`; panelde Port alanını 3000 yapıp `PORT=3000` ortam değişkenini eklemek; `HOSTNAME=0.0.0.0`; ve push etmeden önce yerelde `npm run build` ile TypeScript hatalarının düzeltilmesi."
          ],
          "code": "// next.config.ts\nexport default { output: 'standalone' };\n\n// Ortam değişkenleri\n// PORT=3000\n// HOSTNAME=0.0.0.0"
        },
        {
          "id": "node-version",
          "title": "Node.js sürüm uyumsuzluğu",
          "body": [
            "Günlükte görünümü: `Unsupported engine`, `EBADENGINE` veya `Node.js v22.11.0 is not supported`.",
            "Nedeni: bir bağımlılık veya araç daha yeni Node.js ister; otomatik (Railpack) derlemede seçili Node.js sürümü yetmez."
          ],
          "items": [
            "Ortam değişkenlerine `RAILPACK_NODE_VERSION=22` ekleyin (ya da Derleme ve çalışma ayarlarından Node.js sürümünü seçin) ve package.json `engines.node` alanını uyumlu tutun.",
            "Alt sürüm gerekiyorsa Derleme ve çalışma ayarlarında Dockerfile yöntemine geçip `FROM node:22.12-slim` gibi kesin bir imaj kullanın.",
            "Doğrulama: yeniden dağıtımda engine hatası görünmez."
          ]
        },
        {
          "id": "database",
          "title": "Veritabanına bağlanılamıyor",
          "body": [
            "Günlükte görünümü: `P1001: Can't reach database server`, `ECONNREFUSED` veya başlangıçta `prisma migrate deploy` hatası.",
            "Nedeni: `DATABASE_URL` tanımlı değil ya da yanlış; veritabanı aynı hizmette oluşturulmamış."
          ],
          "items": [
            "Hizmete yönetilen bir veritabanı ekleyin; aynı hizmetteki uygulama ve veritabanı özel ağda erişir.",
            "Bağlantı adresini Ortam değişkenleri bölümüne `DATABASE_URL` olarak ekleyin.",
            "Migration'ı başlangıç komutunda çalıştırıyorsanız hata kalıcıysa komutu ayırın.",
            "Doğrulama: başlangıç günlüğünde migration tamamlanır ve konteyner sağlıklı olur."
          ]
        },
        {
          "id": "port",
          "title": "Konteyner sağlıklı değil (port)",
          "body": [
            "Günlükte görünümü: `New container is not healthy, rolling back to the old container` veya `EADDRINUSE`.",
            "Nedeni: uygulama `0.0.0.0:$PORT` üzerinde dinlemiyor; yalnız `localhost` veya sabit bir port kullanıyor, ya da panelde Port alanı yanlış."
          ],
          "items": [
            "Uygulamayı `process.env.PORT` değerinde ve `0.0.0.0` adresinde dinleyecek şekilde değiştirin.",
            "Panelde Port alanını uygulamanın portuyla eşleştirin.",
            "Doğrulama: yeni sürüm sağlıklı olur ve eski sürüme geri dönülmez."
          ]
        },
        {
          "id": "configuration",
          "title": "Yapılandırma hatası (Dockerfile, dal, ortam değişkeni)",
          "body": [
            "Günlükte görünümü: `failed to compute cache key: \"/dosya\": not found`, `Remote branch ... not found` veya `Missing required environment variable`.",
            "Nedeni: Dockerfile'daki `COPY` depoda olmayan bir dosyaya bakıyor, seçili dal yok ya da zorunlu değişken tanımsız."
          ],
          "items": [
            "`COPY` yollarını depo köküne göre kontrol edin; dosyanın commit edildiğini ve `.dockerignore`'da olmadığını doğrulayın.",
            "Derleme ve çalışma ayarlarında dalı gerçek dal adıyla eşleştirin.",
            "Günlükte adı geçen değişkenleri Ortam değişkenleri bölümüne ekleyin.",
            "Doğrulama: ilgili hata satırı günlükten kalkar."
          ]
        },
        {
          "id": "missing-start",
          "title": "Başlatma komutu yok / süreç hemen çıkıyor",
          "body": [
            "Günlükte görünümü: `Missing script: \"start\"`, `No start command could be found` veya `exit code=0` ile yeniden başlayan konteyner.",
            "Nedeni: package.json'da `start` betiği yok, Dockerfile'da `CMD` yok ya da komut çalışıp hemen bitiyor."
          ],
          "items": [
            "package.json'a sunucuyu sürekli çalıştıran bir `start` betiği ekleyin.",
            "Dockerfile kullanıyorsanız sona `CMD [...]` ekleyin.",
            "Derleme ve çalışma ayarlarındaki başlatma komutunun boş veya yanlış olmadığını kontrol edin.",
            "Doğrulama: konteyner çalışır durumda kalır ve günlükte sunucunun dinlediği satır görünür."
          ]
        },
        {
          "id": "source-access",
          "title": "Depoya erişilemiyor",
          "body": [
            "Günlükte görünümü: `Authentication failed`, `Repository not found` veya `Permission denied (publickey)`.",
            "Nedeni: Git bağlantısının yetkisi kalktı, depo silindi veya özel yapıldı."
          ],
          "items": [
            "Git hesabını panelde yeniden yetkilendirin.",
            "Depo adını ve dalı kontrol edin; özel depoda hesabın okuma yetkisi olmalıdır.",
            "Doğrulama: günlüğün ilk adımında depo hatasız çekilir."
          ]
        },
        {
          "id": "other",
          "title": "Diğer yaygın hatalar",
          "body": [],
          "items": [
            "Yerel (native) bağımlılık: `apt-get install ... did not complete successfully`. Paket adını doğrulayın, karmaşık sistem bağımlılıkları için Dockerfile yöntemini kullanın.",
            "DNS: `getaddrinfo EAI_AGAIN/ENOTFOUND <ana bilgisayar>`. Ana bilgisayar adını ve ortam değişkenlerindeki adresleri kontrol edin.",
            "Yazma izni: `EACCES` veya `EROFS` (ör. `/data`). Dizini uygulama kullanıcısına verin; kalıcı olması gereken dosyalar için volume bağlayın, geçici dosyalar için `/tmp` kullanın."
          ]
        },
        {
          "id": "platform",
          "title": "Platform kaynaklı hatalar",
          "body": [
            "Bazı hatalar sizin kodunuzdan değil platformdan gelir: iç Git proxy'sinden 504 veya Git ana bilgisayarına bağlanılamaması ve `fatal: early EOF` gibi geçici aktarım kopmaları.",
            "Ne yapılır: birkaç dakika bekleyip yeniden dağıtın; kodda veya ayarlarda değişiklik yapmayın. Tekrar ederse destek bileti açın ve build kimliğini ekleyin."
          ]
        },
        {
          "id": "faster",
          "title": "Derlemeyi hızlandırma",
          "body": [
            "Derlemeler yavaşsa önbelleğin nasıl çalıştığını, Dockerfile katman sırasını ve paket önbelleği bağlama noktalarını /docs/tr/faster-builds makalesinde bulabilirsiniz."
          ]
        }
      ]
    },
    {
      "slug": "faster-builds",
      "title": "Daha hızlı build",
      "summary": "Derleme önbelleğinin nasıl çalıştığını ve Dockerfile, .dockerignore ile kilit dosyasını hızlı derleme için nasıl düzenleyeceğinizi anlatır.",
      "sections": [
        {
          "id": "cache",
          "title": "DeployVera önbelleği nasıl çalışır",
          "body": [
            "DeployVera her uygulama için derleme önbelleğini otomatik tutar ve her derlemede kullanır. Önbellek uygulamaya özeldir; müşteriler arasında paylaşılmaz.",
            "Önbellek önceki derlemelerden kalan katmanları ve paket indirmelerini yeniden kullanır. Bu bir garanti değildir: bağımlılık dosyası veya kaynak değiştiğinde ilgili adımlar yeniden çalışır. Derleme süresi için belirli bir değer vaat edilmez.",
            "Derleme listesinde, uygulamanın son başarılı derlemelerinin medyanına göre en az yüzde 30 ve en az 30 saniye kısa süren başarılı derlemeler \"Önbellekten\" etiketiyle gösterilir. Etiket yalnızca süreye dayanan bir tahmindir ve en az üç önceki başarılı derleme gerektirir."
          ]
        },
        {
          "id": "dockerfile-order",
          "title": "Dockerfile katmanlarını doğru sırala",
          "body": [
            "Bağımlılık dosyalarını önce kopyalayıp kurulumu çalıştırın; kaynak kodu sonra kopyalayın. Yalnızca kaynak kodu değiştiğinde bağımlılık kurulumu önbellekten yeniden kullanılır."
          ],
          "code": "FROM node:22-alpine\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci\nCOPY . .\nRUN npm run build\nCMD [\"npm\", \"start\"]"
        },
        {
          "id": "cache-mount-npm",
          "title": "BuildKit önbellek bağlama noktası: npm",
          "body": [
            "`RUN --mount=type=cache` paket yöneticisinin indirme önbelleğini imajın dışında tutar ve sonraki derlemelerde yeniden kullanır. Bu sözdizimi BuildKit gerektirir; dosyanın ilk satırındaki `# syntax=docker/dockerfile:1` satırı etkinleştirir."
          ],
          "code": "# syntax=docker/dockerfile:1\nFROM node:22-alpine\nWORKDIR /app\nCOPY package*.json ./\nRUN --mount=type=cache,target=/root/.npm npm ci\nCOPY . .\nRUN npm run build\nCMD [\"npm\", \"start\"]"
        },
        {
          "id": "cache-mount-pnpm-pip",
          "title": "pnpm ve pip için önbellek bağlama noktaları",
          "body": [
            "pnpm adımından önce pnpm'in imajda kurulu olması gerekir. pip komutunda `--no-cache-dir` kullanmayın; aksi halde pip önbelleği devre dışı kalır. Hedef yol, imajın kullanıcısının ev dizinine göre değişebilir; kullandığınız temel imajda kontrol edin."
          ],
          "code": "# pnpm\nRUN --mount=type=cache,target=/root/.local/share/pnpm/store pnpm install --frozen-lockfile\n\n# pip\nRUN --mount=type=cache,target=/root/.cache/pip pip install -r requirements.txt"
        },
        {
          "id": "dockerignore",
          "title": ".dockerignore ile gereksiz dosyaları dışarıda bırakın",
          "body": [
            "Derleme bağlamındaki gereksiz dosyalar kopyalama katmanlarını boş yere değiştirir. Yerel bağımlılıkları, Git geçmişini ve derleme çıktılarını dışarıda bırakın; `.env` gibi gizli dosyaları da ekleyin."
          ],
          "code": "node_modules\n.git\n.next/cache\ndist"
        },
        {
          "id": "lockfile",
          "title": "Kilit dosyasını depoya ekleyin",
          "body": [
            "`package-lock.json` veya `pnpm-lock.yaml` dosyasını commit edip depoya ekleyin. `npm ci` kilit dosyası olmadan çalışmaz; kilit dosyası varsa her derlemede aynı paket sürümleri kurulur ve bağımlılık katmanı daha sık yeniden kullanılır."
          ]
        },
        {
          "id": "force",
          "title": "Zorunlu yeniden derlemeden kaçının",
          "body": [
            "Panelden zorunlu yeniden derleme (önbelleği atlama) şu anda sunulmuyor; her derleme önbelleği kullanır. Önbelleğin bozulduğundan şüpheleniyorsanız destek talebi açın ve derleme kimliğini ekleyin."
          ]
        },
        {
          "id": "nextjs",
          "title": "Next.js: standalone çıktı",
          "body": [
            "`next.config.js` içinde `output: 'standalone'` ayarı, çalışma zamanında gereken dosyaları ayrı bir klasörde toplar ve imajı küçültür. Bu ayar derleme süresini kısaltmaz. Dockerfile kullanıyorsanız çıktıdaki `.next/standalone` klasörünü imaja kopyalayın."
          ],
          "code": "// next.config.js\nmodule.exports = {\n  output: 'standalone',\n};"
        }
      ]
    },
    {
      "slug": "static-html",
      "title": "Düz HTML sitesi yayınla",
      "summary": "package.json ve derleme adımı olmayan bir index.html sitesini güvenle yayınlayın.",
      "sections": [
        {
          "id": "root",
          "title": "Depo kökü neden yayınlanmaz",
          "body": [
            "Statik frontend modu tek bir klasörü Nginx ile sunar. Depo kökü (`/`) yayın klasörü olarak kabul edilmez; aksi durumda README, yapılandırma dosyaları ve yanlışlıkla commit edilmiş dosyalar dahil deponun tamamı herkese açılırdı. Yayınlanacak dosyaları bir alt klasöre koyun."
          ]
        },
        {
          "id": "public-folder",
          "title": "Yöntem 1: public klasörü (önerilen)",
          "body": [],
          "items": [
            "`index.html` dosyasını ve kullandığı CSS, JavaScript ve görsel dosyalarını depo kökündeki `public/` klasörüne taşıyın; göreli bağlantılar aynı kalır.",
            "`package.json` eklemeyin. Otomatik derleme yöntemi (Railpack) `public/` klasörünü statik site olarak tanır.",
            "Panelde derleme yöntemini otomatik bırakın, Statik frontend / SPA seçeneğini açın ve yayın klasörüne `/public` yazın. Port otomatik olarak 80 olur.",
            "Dağıtımı başlatın; derleme logu bittiğinde adresi açın."
          ],
          "code": "my-site/\n├── README.md\n└── public/\n    ├── index.html\n    ├── styles.css\n    └── images/\n        └── logo.png"
        },
        {
          "id": "dockerfile",
          "title": "Yöntem 2: Dockerfile",
          "body": [
            "`index.html` dosyasını depo kökünde tutmak istiyorsanız yalnız yayınlanacak dosyaları Nginx imajına kopyalayan bir Dockerfile ekleyin. Derleme yöntemi olarak Dockerfile seçin ve uygulama portunu 80 yapın. Kopyalanmayan dosya yayınlanmaz; sitenin ihtiyaç duyduğu her dosya ve klasörü listeleyin."
          ],
          "code": "FROM nginx:alpine\nCOPY index.html /usr/share/nginx/html/index.html\n# Sitenin ihtiyaç duyduğu diğer dosya ve klasörleri de kopyalayın, örneğin:\n# COPY assets/ /usr/share/nginx/html/assets/"
        },
        {
          "id": "routing",
          "title": "Bilinmeyen adresler",
          "body": [
            "Statik frontend modu bulunamayan yolları `index.html` dosyasına yönlendirir; eksik bir sayfa 404 yerine ana sayfayı döndürür. Gerçek 404 yanıtı gereken çok sayfalı sitelerde Dockerfile yöntemini kullanın."
          ]
        }
      ]
    },
    {
      "slug": "plans-and-databases",
      "title": "Paketler ve PostgreSQL",
      "summary": "Uygulama kotası, kaynak havuzu ve veritabanı kapsamı.",
      "sections": [
        {
          "id": "plans",
          "title": "Kaynaklar hizmet içinde paylaşılır",
          "body": [
            "Aynı hizmetteki uygulamalar ve bağlı yönetilen veritabanları ortak CPU/RAM/disk sınırını paylaşır. Her uygulamaya ayrı ayrı paket kadar kaynak ayrıldığını varsaymayın.",
            "Kısıtlı ücretsiz paket için kart gerekmez. Giriş paketi Studio ilk günden ücretlidir ve aylık ya da yıllık faturalanır. Ücret, para birimi, vergi ve kampanya uygunluğu için canlı katalog ve ödeme öncesi faturayı esas alın."
          ]
        },
        {
          "id": "setup-packages",
          "title": "İsteğe bağlı kurulum paketleri",
          "body": [
            "Kurulum paketleri isteğe bağlı, tek seferlik hizmetlerdir. Uygulamalarınızı her zaman ücretsiz olarak kendiniz kurabilirsiniz. Fiyatlar para birimi başına sabittir (USD / EUR / TRY) ve dönüştürülmez.",
            "Hızlı Kurulum (49 USD / 49 EUR / 1.799 TRY, 2 iş günü): Git deposu, Dockerfile veya otomatik algılama, alan adı ve SSL, ortam değişkenleri, bir veritabanı bağlantısı ve canlı kontrol ile tek uygulama. Taşıma (149 USD / 149 EUR / 5.490 TRY, 5 iş günü): Heroku, Vercel, bir VPS veya Compose projesinden en fazla 3 uygulama ve 1 veritabanı. Ajans Başlangıç (390 USD / 390 EUR / 14.490 TRY, 10 iş günü): en fazla 10 müşteri projesi ve bir onboarding çalıştayı.",
            "Hızlı Kurulum, ilk 10 tasarım ortağının ilk projesi için ücretsizdir. Talep: /contact?topic=setup."
          ]
        },
        {
          "id": "free-limits",
          "title": "Ücretsiz pakette olmayanlar",
          "body": [
            "Ücretsiz paket denemek ve küçük işler içindir. Aşağıdakiler yalnız ücretli paketlerde vardır:"
          ],
          "items": [
            "Özel alan adı (ücretsiz pakette HTTPS’li bir alt alan adı verilir)",
            "Git’e push edince otomatik yayın (ücretsiz pakette yayını panelden ya da MCP ile başlatırsınız)",
            "WebSocket bağlantıları (ücretsiz pakette istek 426 yanıtı alır)",
            "Önizleme şifre koruması",
            "Özel TCP/UDP portu",
            "Hata takibi"
          ]
        },
        {
          "id": "postgres",
          "title": "Yönetilen PostgreSQL",
          "body": [
            "PostgreSQL, konteyner hizmetine bağlı yönetilen veritabanı olarak oluşturulabilir. Genel kurulumda yönetilen veritabanı kotası hizmet başına 3’tür; panelin o hizmet için döndürdüğü limit geçerlidir. Oluşturma işlemi ayrı bir veritabanı aboneliği oluşturmaz.",
            "Veritabanının iç ağ uç noktasını ve bağlantı bilgilerini panelden alın. Uygulama ile veritabanını aynı hizmetin özel ağına bağlayın. `DATABASE_URL` değerini uygulamanın gerçek çalışma ortamına ekleyin; depoya yazmayın."
          ]
        },
        {
          "id": "separate",
          "title": "API ile veritabanı ayrı kaynaklardır",
          "body": [
            "Bir API uygulaması uygulama kotasından bir yer kullanır. Yönetilen veritabanı ayrı kotadan sayılır. Veritabanını uygulama imajının içine kurmak, yönetilen veritabanı oluşturmakla aynı kurulum değildir. Kaynak, depolama ve yedekleme sorumlulukları farklılaşır."
          ]
        }
      ]
    },
    {
      "slug": "persistence",
      "title": "Kalıcı veri ve yeniden dağıtım",
      "summary": "Hangi veri imajda, hangi veri kalıcı depoda?",
      "sections": [
        {
          "id": "layers",
          "title": "Üç depolama türü",
          "body": [],
          "items": [
            "Depodaki dosya: build sırasında imaja alınan sürümlü içerik.",
            "Konteynerin yazılabilir katmanı: çalışma sırasında oluşan ve yeni konteynerle kaybolabilen geçici dosyalar.",
            "Kalıcı volume / veritabanı: imajdan bağımsız veri; normal yeniden dağıtımda korunur."
          ]
        },
        {
          "id": "paths",
          "title": "Doğru dizini kullanın",
          "body": [
            "Dosya yüklemeleri, SQLite verisi veya üretilen modeller için gerçek kalıcı mount yolunu doğrulayın. Bir klasöre storage adını vermek onu kalıcı yapmaz.",
            "Bir volume imajdaki bir dizinin üzerine bağlanırsa, yeni commit ile o dizine eklenen dosyalar mount’un arkasında kalabilir. Veri aktarım dosyasının çalışan konteynerde gerçekten bulunduğunu kontrol edin."
          ]
        },
        {
          "id": "database",
          "title": "PostgreSQL kalıcılığı",
          "body": [
            "Ayrı yönetilen PostgreSQL’in veri volume’ü uygulama konteynerinden ayrıdır. Yalnız uygulamayı yeniden dağıtmak veritabanını sıfırlamaz. Veritabanı veya hizmet silme işlemlerinin veri silme etkisi olabilir; silme ile yeniden dağıtımı karıştırmayın."
          ]
        },
        {
          "id": "schema",
          "title": "Şema değişiklikleri",
          "body": [
            "Kod dağıtımı veritabanı şemasını kendiliğinden uyumlu hâle getirmez. Uygulamanızın migration adımını ve geri dönüş uyumluluğunu ayrıca yönetin. Kalıcı veri ile bir defalık seed/import adımı aynı şey değildir."
          ]
        }
      ]
    },
    {
      "slug": "backups",
      "title": "Yedekler, dışarı aktarma ve geri yükleme",
      "summary": "Otomatik platform yedeğinin kapsamını doğru okuyun.",
      "sections": [
        {
          "id": "operations",
          "title": "Operasyonel yedekleme",
          "body": [
            "Platform işletiminde zamanlanmış yerel veritabanı yedeği ve şifreli dış kopya işleri vardır. Dış kopyalarda bütünlük kontrolü ve geri yükleme denemeleri işletim prosedürünün parçalarıdır.",
            "Bu mekanizma, her müşteri veritabanının her an geri yüklenebilir olduğuna dair tek başına kanıt değildir. Güncel yedek kaydı, o veritabanının kapsama dâhil olması ve geri yükleme kanıtı ayrı ayrı doğrulanmalıdır."
          ]
        },
        {
          "id": "selfservice",
          "title": "Paneldeki mevcut kapsam",
          "body": [
            "PostgreSQL, MySQL ve MongoDB günlük otomatik yedeklenir ve bu kapatılamaz (yalnız sunucuda son 7 yedek tutulur; sunucu dışı kopya henüz sunulmuyor). PostgreSQL için ayrıca panelden anlık yedek indirilebilir (en çok 256 MB) ve bir yedek dosyası tek işlemde geri yüklenebilir; geri yükleme mevcut verinin üzerine yazar, yeniden kimlik doğrulama ve veritabanı adı onayı ister. Zamanlanmış yedeklerin herhangi birini panelden geri yükleyebilirsiniz; Redis yedeklenmez. RPO/RTO ve saklama süresini yazılı olarak doğrulayın."
          ]
        },
        {
          "id": "export",
          "title": "Bağımsız mantıksal yedek",
          "body": [
            "PostgreSQL için pg_dump / pg_restore gibi veritabanının kendi araçları kullanılabilir. Bağlantı yetkisi ve erişilebilir ağ yolu gerekir; iç ağ adresinin internetten erişilebilir olduğunu varsaymayın.",
            "Kendi uygulamanızın kritik verileri için bağımsız bir yedek politikası belirleyin. İmaj, commit veya başarılı deploy kaydı veritabanı yedeği değildir."
          ]
        },
        {
          "id": "restore",
          "title": "Geri yükleme isteğinde belirtin",
          "body": [],
          "items": [
            "Hangi veritabanı ve hizmet?",
            "Hangi yedek tarihi ve hedef zaman?",
            "Mevcut verinin üzerine yazılacak mı, ayrı bir veritabanına mı dönülecek?",
            "Uygulama şemasıyla uyumluluk ve doğrulama nasıl yapılacak?"
          ]
        }
      ]
    },
    {
      "slug": "operations",
      "title": "Tek seferlik komutlar ve proje ayarları",
      "summary": "Çalışan uygulamayla aynı ortamı kullanın.",
      "sections": [
        {
          "id": "groups",
          "title": "Proje ayarlarının düzeni",
          "body": [],
          "items": [
            "Erişim ve güvenlik: proje ziyaretçi şifresi ve internet/iç ağ erişimi.",
            "Dağıtım ayarları: depo, dal, hizmet, alan adı ve dağıtım işlemleri.",
            "Teknik ayarlar: çalışma sürümü, port, derleme/başlatma komutları ve ortam değişkenleri."
          ]
        },
        {
          "id": "once",
          "title": "Tek seferlik import / migration",
          "body": [
            "Bir veri aktarımını başlangıç komutuna eklemek her yeniden başlatmada tekrar çalışmasına yol açabilir. Tek seferlik iş için betiğin idempotent olup olmadığını ve doğru veritabanını hedeflediğini kontrol edin.",
            "Aşağıdaki komut sunucu operatörüne aittir. Genel müşteri panelinde host Docker/SSH yetkisi bulunduğunu varsaymayın; kabuk erişiminiz yoksa destek üzerinden çalıştırılmasını isteyin."
          ],
          "code": "docker exec -w /app <uygulama_konteyneri> \\\n  python scripts/import_data.py /data/import.json"
        },
        {
          "id": "runtime",
          "title": "Çalışma ortamı önemlidir",
          "body": [
            "docker exec, entrypoint’in yalnız kendi alt sürecine aktardığı ortam değişkenlerini otomatik olarak devralmaz. Özellikle `DATABASE_URL` değerinin uygulamanın gerçek bağlantısıyla aynı olduğunu doğrulayın. Şifreleri komut geçmişine veya sohbetlere yazmak yerine mevcut güvenli çalışma yapılandırmasını kullanın."
          ]
        },
        {
          "id": "repeat",
          "title": "Ne zaman tekrar gerekir?",
          "body": [
            "Aynı kalıcı veritabanı korunuyorsa, tamamlanmış tek seferlik import her deploy’da tekrarlanmaz. Yeni veri seti veya yeniden oluşturulmuş veritabanı tekrar aktarım gerektirebilir. Tekrar davranışını dosya adına göre değil betiğin insert/upsert mantığına göre değerlendirin."
          ]
        }
      ]
    },
    {
      "slug": "compose-migration",
      "title": "Compose projesini DeployVera'ya uyarla",
      "summary": "Docker Compose dosyasındaki servisleri ayrı uygulamalara ve yönetilen veritabanlarına dönüştürme rehberi.",
      "sections": [
        {
          "id": "status",
          "title": "Docker Compose şu an desteklenmiyor",
          "body": [
            "Panelde Docker Compose dosyası olduğu gibi çalıştırılmaz. Kullanıcının yazdığı Compose dosyası ayrıcalıklı konteyner, ana makine ağı ya da sunucu klasörü bağlama gibi ayarlar isteyebildiği için çok kiracılı sunucuda güvenli kabul edilmez.",
            "Çoğu Compose projesi aynı hizmet içinde ayrı uygulamalara ve yönetilen veritabanlarına bölünerek çalıştırılabilir. Aynı hizmetteki uygulamalar ve veritabanları özel ağ üzerinden birbirine erişir.",
            "Bu bölüm varsayılan durumu anlatır. Kısıtlı Compose desteği açıldığında yeni dağıtım sihirbazında \"Docker Compose (kısıtlı)\" yöntemi görünür; bu yöntemi görmüyorsanız Compose desteği henüz açık değildir."
          ]
        },
        {
          "id": "restricted-compose",
          "title": "Kısıtlı Compose desteği (açıldığında)",
          "body": [
            "Destek açıkken Compose dosyanız her dağıtımdan önce sunucuda denetlenir ve yalnız izin verilen seçenekler kabul edilir. Dosya depo kökünde olmalı (docker-compose.yaml/yml veya compose.yaml/yml) ve GitHub, bağlı GitLab ya da bağlı Gitea deposundan gelmelidir. En fazla 10 servis, 100 KB dosya boyutu ve 50 YAML takma adı kabul edilir. Alan adı, port (expose) açan tek servise bağlanır.",
            "Kabul edilenler: image veya depo içi build, environment, expose, depends_on, healthcheck, restart, bildirilmiş adlandırılmış volume'lar, tmpfs, CPU/bellek sınırları ve bildirilmiş bridge ağları.",
            "Reddedilenler: privileged, cap_add, devices, network_mode, host pid/ipc/uts/userns/cgroup, ports (bunun yerine expose), extra_hosts, sysctls, container_name, links, ana makine yolu bağlama (mutlak, göreli ./ veya .. içeren yollar ve docker.sock dahil), harici ağ ve volume, depo dışına çıkan build bağlamı, extends/configs/secrets/include, traefik/caddy/coolify etiketleri ve tanınmayan her seçenek. Reddedilen her kural panelde kendi açıklamasıyla gösterilir.",
            "Önizleme şifre koruması, özel (PRIVATE) erişim, statik site modu, derleme dizini ve kaynak aktarımı Compose dağıtımlarında kullanılamaz."
          ]
        },
        {
          "id": "mapping",
          "title": "Hangi parça nereye gider",
          "body": [],
          "items": [
            "Kodunuzdan derlenen servis (`build:`): depodaki Dockerfile ile ayrı bir uygulama olur. Her uygulama bir uygulama hakkı kullanır; hak sayısı paketinize bağlıdır.",
            "`redis`, `postgres`, `mysql`, `mongo` imajları: yönetilen Redis, PostgreSQL, MySQL ve MongoDB veritabanları. Veritabanı kotası uygulama kotasından ayrıdır.",
            "`ports:`: uygulamanın dinlediği tek port. İnternetten erişilecekse açık, yalnız diğer uygulamalar kullanacaksa özel (PRIVATE) erişim modunu seçin.",
            "`environment:` ve `env_file:`: uygulamanın ortam değişkenleri. Parola ve anahtarları depoya yazmayın; panelden girin.",
            "Servis adları (`http://api:3000`, `redis:6379`): özel ağda adresler `dv-` ile başlayan iç adrestir. Panel, uygulama detayında ve her veritabanı için bu adresi gösterir. Adresi ortam değişkeni olarak diğer uygulamaya verin.",
            "`depends_on:`: başlatma sırası yoktur. Uygulamalarınız bağımlı oldukları servise bağlanamazsa yeniden denemelidir.",
            "`volumes:`: taşınmaz. Kalıcı veri için yönetilen veritabanını kullanın."
          ]
        },
        {
          "id": "redis",
          "title": "Yönetilen Redis",
          "body": [
            "Veritabanları sayfasında motor olarak Redis seçilebilir. Bağlantı değerini panelden kopyalayıp uygulamanın ortam değişkenlerine `REDIS_URL` adıyla kendiniz ekleyin; kullanıcı adı `default`, veritabanı numarası 0'dır.",
            "Redis verisinin diske kalıcılığı garanti edilmez. Önbellek, oturum ve yeniden üretilebilir kuyruk verisi için kullanın; tek doğruluk kaynağı olarak kullanmayın. Redis'in bellek sınırı vardır; dolarsa süreç kapanıp yeniden başlayabilir, bu yüzden uygulamanızda bellek kullanımını sınırlayın. Redis için tarayıcıdan yönetim ekranı yoktur."
          ]
        },
        {
          "id": "limits",
          "title": "Bilmeniz gerekenler",
          "body": [],
          "items": [
            "Aynı depodaki birden fazla servisi ayırmak için panelde her uygulamaya kendi derleme dizinini (Dockerfile yönteminde Dockerfile yolunu da) verin.",
            "Ana makine ağı, ayrıcalıklı konteyner ve sunucu klasörü bağlama desteklenmez.",
            "Hizmetin CPU, RAM ve disk sınırı hizmetteki uygulamalar arasında paylaşılır; her yönetilen veritabanının da kendi bellek ve CPU sınırı vardır."
          ]
        },
        {
          "id": "help",
          "title": "Birlikte uyarlayalım",
          "body": [
            "Projenizi uyarlamak için destek bileti açın ya da iletişim sayfasından yazın; Compose dosyanızı ve depo bağlantınızı ekleyin. İlk kurulumda birlikte bakarız.",
            "Dosyanızı taşımadan önce ücretsiz Compose uyumluluk denetimine (/tools/compose-check) yapıştırabilirsiniz. Denetim tarayıcınızda çalışır; hiçbir şey yüklenmez ya da saklanmaz."
          ]
        }
      ]
    },
    {
      "slug": "nextjs",
      "title": "Next.js yayınlama (standalone, ISR, Proxy)",
      "summary": "Next.js uygulamasını Docker konteyneri olarak çalıştırma: output standalone, PORT ve HOSTNAME, next start altında çalışanlar (ISR, next/image, Proxy).",
      "sections": [
        {
          "id": "fit",
          "title": "Kapsam",
          "body": [
            "DeployVera, Next.js uygulamanızı Node.js üzerinde sürekli çalışan bir Docker konteyneri olarak çalıştırır. Bu, Next.js belgelerinde anlatılan kendi sunucunuzda barındırma (self-hosting) modelidir; Vercel platform çalışma ortamı değildir.",
            "Vercel’e özgü platform çalışma ortamına, edge fonksiyonlara veya küresel CDN’e dayanan özellikler bu modelin dışındadır. `next start` ile bir Node.js sunucusunda çalışan özellikler, aşağıdakiler gibi, konteynerde de çalışır.",
            "Bu sayfadaki Next.js ifadeleri Next.js belgelerinden alınmıştır: self-hosting rehberi (son güncelleme 2026-10-15) ve `output` referansı (son güncelleme 2026-09-18); ikisine de 2026-11-16 tarihinde erişildi. Bir ayrıntıya güvenmeden önce güncel Next.js belgelerine bakın."
          ]
        },
        {
          "id": "standalone",
          "title": "output: 'standalone'",
          "body": [
            "Next.js yapılandırmasında `output: 'standalone'` ayarlayın. Belgeye göre bu, `node_modules` kurmadan tek başına dağıtılabilen bir `.next/standalone` klasörü ve `next start` yerine kullanılabilen minimal bir `server.js` üretir.",
            "Minimal sunucu `public` ve `.next/static` klasörlerini varsayılan olarak kopyalamaz. Belge, `next build` sonrasında bunların `standalone/public` ve `standalone/.next/static` içine kopyalanabileceğini, sonrasında `server.js`’in bunları sunacağını söyler."
          ],
          "code": "// next.config.js\nmodule.exports = {\n  output: 'standalone',\n}"
        },
        {
          "id": "port",
          "title": "PORT ve HOSTNAME",
          "body": [
            "Belgeye göre proje belirli bir portu veya ana makine adını dinleyecekse `server.js` çalışmadan önce `PORT` veya `HOSTNAME` ortam değişkenlerini tanımlayın; örneğin `PORT=8080 HOSTNAME=0.0.0.0 node server.js` sunucuyu `http://0.0.0.0:8080` üzerinde başlatır.",
            "Konteynerde sunucunun dışarıdan gelen bağlantıları kabul etmesi için `HOSTNAME=0.0.0.0` ayarlayın ve `PORT` değerini DeployVera panelinde girdiğiniz portla aynı yapın."
          ]
        },
        {
          "id": "dockerfile",
          "title": "Örnek Dockerfile",
          "body": [
            "Uygulamayı derleyip standalone sunucuyu çalıştıran çok aşamalı bir Dockerfile. Node.js sürümünü ve paket yöneticisini projenize göre uyarlayın.",
            "Gizli değerler Dockerfile’da değil, panelde ortam değişkeni olarak tanımlanır."
          ],
          "code": "FROM node:22-alpine AS build\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci\nCOPY . .\nRUN npm run build\n\nFROM node:22-alpine\nWORKDIR /app\nENV NODE_ENV=production\nENV HOSTNAME=0.0.0.0\nENV PORT=3000\nCOPY --from=build /app/.next/standalone ./\nCOPY --from=build /app/.next/static ./.next/static\nCOPY --from=build /app/public ./public\nEXPOSE 3000\nCMD [\"node\", \"server.js\"]"
        },
        {
          "id": "features",
          "title": "next start altında ISR, next/image ve Proxy",
          "body": [
            "`next/image` ile Görsel Optimizasyonu, `next start` ile dağıtıldığında kendi sunucunuzda sıfır yapılandırmayla çalışır (self-hosting rehberi). Ayrı bir servis tercih ederseniz görsel yükleyici (loader) yapılandırılabilir. `output` referansı, izleme yerel dosyaları kaçırdığında örnek dahil etme deseni olarak `node_modules/sharp/**/*` verir. Rehber, glibc tabanlı Linux sistemlerinde görsel optimizasyonunun aşırı bellek kullanımını önlemek için ek yapılandırma gerektirebileceğini belirtir; her paketin RAM sınırı canlı katalogdadır, belleği izleyin.",
            "Proxy (istekleri yönlendirmeden önce işleyen dosya kuralı), `next start` ile dağıtıldığında kendi sunucunuzda sıfır yapılandırmayla çalışır; statik dışa aktarmada desteklenmez.",
            "Artımlı Statik Yeniden Oluşturma (ISR) ve önbellek: rehbere göre ISR aynı Next.js sunucu önbelleğini kullanır; önbellek varsayılan olarak her sunucu örneğinin yerel dosya sisteminde tutulur ve kalıcı yerel diski olan tek örnek için otomatik çalışır. DeployVera’da konteynerin yazılabilir katmanı geçicidir; kalıcı depolama bağlamazsanız önbellek yeniden dağıtımdan sonra yeniden oluşur. Birden çok örnek çalıştırmak, rehberde anlatıldığı gibi ortak bir önbellek yöneticisi (cache handler) gerektirir."
          ]
        },
        {
          "id": "env",
          "title": "Ortam değişkenleri",
          "body": [
            "Varsayılan olarak ortam değişkenleri yalnızca sunucuda kullanılabilir. `NEXT_PUBLIC_` önekli değişkenler `next build` sırasında JavaScript paketine gömülür (self-hosting rehberi); bu yüzden imaj derlenirken mevcut olmaları gerekir, bunu build logundan doğrulayın.",
            "Sunucu tarafı değişkenleri DeployVera panelinde çalışma zamanı ortam değişkeni olarak tanımlayın."
          ]
        },
        {
          "id": "limits",
          "title": "Sınırlar",
          "body": [
            "Vercel’e özgü altyapıya dayanan Next.js özellikleri sağlanmaz. DeployVera’da yedek kapsamı için Yedekler belgesine bakın (indirme ve dosyadan geri yükleme yalnız PostgreSQL için).",
            "Next.js belgesi ile projenizin Next.js sürümü ayrışırsa kendi sürümünüzün belgesi geçerlidir. Fiyat ve paket limitleri /docker adresindeki canlı katalogdadır."
          ]
        }
      ]
    },
    {
      "slug": "mcp",
      "title": "AI ajanlarından yayın (MCP)",
      "summary": "Barındırılan DeployVera MCP sunucusunu Claude Code, Cursor, VS Code veya Codex’ten kullanma: kurulum, giriş, yetkiler, onaylar ve sınırlar.",
      "sections": [
        {
          "id": "what",
          "title": "Nedir",
          "body": [
            "DeployVera, https://mcp.deployvera.com/mcp adresinde barındırılan bir MCP (Model Context Protocol) sunucusu çalıştırır (Streamable HTTP). Claude Code, Cursor, VS Code veya Codex içindeki bir AI ajanı bu sunucuya bağlandığında oturum açılan hesabın projelerini listeleyebilir, dağıtım başlatabilir, build’in bitmesini bekleyebilir, build ve çalışma loglarını okuyabilir, başarısız bir build’i açıklayabilir, geri alma yapabilir ve ortam değişkenlerini yönetebilir.",
            "Ajan her zaman giriş yapan hesabın veya tokenın yetkisiyle çalışır, bundan fazlasıyla değil. Paket satın alma veya değiştirme, ödeme, faturalama, hesap ayarları ve yönetim işlemleri ajana açık değildir; bunlar müşteri panelinde kalır. Sunucu MCP kayıt defterinde `com.deployvera/mcp`, npm’de `deployvera-mcp` adıyla, Claude bağlayıcı dizininde (https://claude.ai/directory/connectors/deployvera) ve GitHub’da (https://github.com/deployvera/deployvera-mcp) listelenir. Ajan, sahip olduğunuz ve boş uygulama yuvası bulunan bir pakette proje oluşturup dağıtabilir; proje oluşturma her zaman onayınızı ister, paket sipariş etmek ise panelde kalır."
          ]
        },
        {
          "id": "claude-code",
          "title": "Kurulum: Claude Code",
          "body": [
            "Terminalde bir kez çalıştırılır. İlk araç çağrısında giriş için tarayıcı penceresi açılır (OAuth)."
          ],
          "code": "claude mcp add --transport http deployvera https://mcp.deployvera.com/mcp"
        },
        {
          "id": "cursor",
          "title": "Kurulum: Cursor",
          "body": [
            "Tek tıkla kurulum: https://cursor.com/install-mcp?name=deployvera&config=eyJ1cmwiOiJodHRwczovL21jcC5kZXBsb3l2ZXJhLmNvbS9tY3AifQ%3D%3D",
            "Elle eklemek için `~/.cursor/mcp.json` dosyasına şu eklenir:"
          ],
          "code": "{\n  \"mcpServers\": {\n    \"deployvera\": {\n      \"url\": \"https://mcp.deployvera.com/mcp\"\n    }\n  }\n}"
        },
        {
          "id": "vscode",
          "title": "Kurulum: VS Code",
          "body": [
            "VS Code MCP yapılandırmasına (`mcp.json`) sunucu eklenir:"
          ],
          "code": "{\n  \"servers\": {\n    \"deployvera\": {\n      \"type\": \"http\",\n      \"url\": \"https://mcp.deployvera.com/mcp\"\n    }\n  }\n}"
        },
        {
          "id": "codex",
          "title": "Kurulum: Codex",
          "body": [
            "Sunucu `~/.codex/config.toml` dosyasına eklenir; kişisel token (sonraki bölüme bakın) aşağıdaki adla ortam değişkeni olarak tanımlanır:"
          ],
          "code": "[mcp_servers.deployvera]\nurl = \"https://mcp.deployvera.com/mcp\"\nbearer_token_env_var = \"DEPLOYVERA_TOKEN\""
        },
        {
          "id": "stdio",
          "title": "Kurulum: stdio istemcisi",
          "body": [
            "Yalnızca yerel süreç başlatabilen istemciler barındırılan adres yerine npm paketini kullanabilir. Beklediği token değişkeni depo README dosyasında anlatılır."
          ],
          "code": "npx -y deployvera-mcp"
        },
        {
          "id": "auth",
          "title": "Giriş: tarayıcıdan OAuth veya kişisel token",
          "body": [
            "Varsayılan yol tarayıcıdan OAuth’tur: istemci DeployVera giriş ve izin ekranını açar, hesap sahibi hangi yetkilerin verileceğini seçer. Bağlı uygulamalar panelde Ayarlar > Yapay zekâ ajanı erişimi bölümünden kaldırılabilir.",
            "Tarayıcı akışı olmayan istemciler için alternatif kişisel tokendır. Panelde Ayarlar > Yapay zekâ ajanı erişimi bölümünde oluşturulur, `dvp_` ile başlar, yalnız bir kez gösterilir; bir adı, seçilmiş yetkileri ve geçerlilik süresi (30, 90 veya 365 gün) vardır ve her an iptal edilebilir; iptal edilen erişim hemen sona erer. Bir hesapta en fazla 10 etkin token bulunabilir. `Authorization: Bearer dvp_...` başlığıyla gönderilir. Parola gibi korunmalı ve bir depoya eklenmemelidir."
          ]
        },
        {
          "id": "scopes",
          "title": "Yetkiler (scope)",
          "body": [
            "Her token ve her OAuth girişi üç yetkiden bir alt küme taşır."
          ],
          "items": [
            "`read`: her zaman açık. Projeleri, veritabanlarını, build’leri, logları, ortam değişkenlerinin adlarını, kendi hizmetlerinizi, bağlanabilir depoları ve alan adı durumunu listeler.",
            "`deploy`: dağıtım başlatma, build iptali, geri alma, proje oluşturma ve özel alan adı yönetimi.",
            "`env`: ortam değişkeni yazma ve silme. Ajan bir değer yazabilir ama değeri hiçbir zaman geri okuyamaz."
          ]
        },
        {
          "id": "approvals",
          "title": "Tarayıcıda onay",
          "body": [
            "Beş işlem her zaman hesap sahibinin onayını ister: `rollback`, `delete_env_var`, `create_project`, `set_domain` ve `remove_domain`. Araç işlemi yapmak yerine bir onay bağlantısı döndürür. Hesap sahibi bağlantıyı açar (deployvera.com/approve), giriş yapar ve hesap parolası ile iki adımlı doğrulama koduyla onaylar. Ardından ajan aynı aracı onay kimliğiyle yeniden çağırır. Onay 10 dakika sonra geçersiz olur ve yalnız tek bir işlem için kullanılır; ajan kendi başına onaylayamaz, `check_approval` yalnızca durumu bildirir. `set_env_vars` de var olan bir değişkenin üzerine yazacaksa onay ister.",
            "Bir token veya giriş, her dağıtım için de onay isteyecek şekilde ayarlanabilir. Bu seçenek Ayarlar > Yapay zekâ ajanı erişimi bölümünde token veya giriş başına belirlenir."
          ]
        },
        {
          "id": "tools",
          "title": "Araçlar",
          "body": [
            "Sunucu 21 araç sunar."
          ],
          "items": [
            "`list_projects`, `get_project`: projeler ve güncel durumları.",
            "`list_databases`, `get_database_logs`: yönetilen veritabanları ve logları.",
            "`deploy`: bağlı bir projenin dağıtımını başlatır. `deploy` yetkisi gerekir.",
            "`get_build`: build durumu; `wait_seconds` (0 ile 120) çağrının build bitene kadar beklemesini sağlar.",
            "`get_build_logs`: build veya çalışma logları.",
            "`explain_build_failure`: build’in neden başarısız olduğunun kısa açıklaması.",
            "`cancel_build`: çalışan build’i durdurur.",
            "`rollback`: önceki sürüme döner. Her zaman onay ister.",
            "`list_env_vars`: yalnız adlar, değerler asla.",
            "`set_env_vars`: değişken yazar. `env` yetkisi gerekir.",
            "`delete_env_var`: değişkeni siler. Her zaman onay ister.",
            "`check_approval`: bekleyen bir onayın durumu.",
            "`list_services`: kendi hizmetleriniz; paket, durum ve boş uygulama yuvaları. Paylaşımlı hizmetler dahil değildir.",
            "`list_repositories`: bağlı GitHub veya GitLab hesaplarında (etkinse Gitea’da) dağıtım yapabileceğiniz depolar. Token döndürülmez.",
            "`create_project`: kendi hizmetlerinizden birinde bir Git deposundan proje oluşturur. Her zaman onay ister ve yalnızca hizmetin boş uygulama yuvası varsa çalışır; paket siparişi vermez veya değiştirmez.",
            "`start_domain_verification`: özel alan adı için oluşturmanız gereken DNS kayıtlarını döndürür. Yönlendirmeyi değiştirmez, onay gerektirmez.",
            "`set_domain`: DNS doğrulandıktan sonra özel alan adını bağlar. Her zaman onay ister.",
            "`remove_domain`: özel alan adını ayırır. Her zaman onay ister.",
            "`check_domain`: alan adının bağlı olup olmadığını ve her adın şu anda projeye yönlenip yönlenmediğini gösterir."
          ]
        },
        {
          "id": "limits",
          "title": "Güvenlik sınırları",
          "body": [
            "Ajan paket satın alamaz veya değiştiremez, ödeme yapamaz, faturalamayı ve hesap ayarlarını değiştiremez ve hiçbir yönetici işlevini kullanamaz. Ortam değişkeni değerleri ajana asla döndürülmez. İstekler dakikada 120 ile sınırlıdır. Her işlem giriş yapan hesap adına çalışır ve panelde olduğu gibi projenin sahipliğine göre denetlenir.",
            "Bununla birlikte bağlı bir ajan, verilen yetkiler içinde dağıtım başlatabilir. Yalnızca gereken yetkilerin verilmesi, kısa geçerlilik süresi seçilmesi, canlı projeler için her dağıtımda onayın açılması ve kullanılmayan tokenların iptal edilmesi önerilir."
          ]
        },
        {
          "id": "workflow",
          "title": "Tipik akış",
          "body": [
            "Kod gönderildikten sonra ajandan projeyi dağıtması istenir. Ajan `deploy`, ardından `wait_seconds` değeri 120 olan `get_build` çağırır. Build başarısız olursa `explain_build_failure` ve `get_build_logs` kullanılır. Geri alma yalnızca istendiğinde önerilir ve tarayıcıda onay bekler. Sık build hataları ve çözümleri /docs/tr/build-errors makalesindedir. Örnek istemlerle kısa bir anlatım https://deployvera.com/tr/claude-code-ile-deploy adresindedir.",
            "DeployVera üzerinde kendi uzak MCP sunucunuzu barındırmak için: https://deployvera.com/mcp-server-hosting"
          ]
        }
      ]
    },
    {
      "slug": "ai-reference",
      "title": "AI asistanları için referans",
      "summary": "Oturum açmadan okuyabileceğiniz kaynaklar.",
      "sections": [
        {
          "id": "sources",
          "title": "Kaynak önceliği",
          "body": [],
          "items": [
            "Güncel fiyat ve paket limiti: canlı /api/plans kataloğu.",
            "Özellik kapsamı: bu dokümantasyon ve platform.json.",
            "Belirli projenin durumu: kullanıcının yetkili paneli veya kimliği doğrulanmış API yanıtı.",
            "Anlık erişim: status sayfası ve ilgili uygulamanın sağlık uç noktası."
          ]
        },
        {
          "id": "skill",
          "title": "Ajanınız için skill",
          "body": [
            "DeployVera’nın ne olduğunu, ne olmadığını ve yayın adımlarını anlatan hazır bir ajan skill’i https://github.com/deployvera/skills adresindedir. Claude Code için kurulum:"
          ],
          "code": "git clone https://github.com/deployvera/skills.git deployvera-skills\nmkdir -p ~/.claude/skills && cp -r deployvera-skills/skills/deployvera ~/.claude/skills/"
        },
        {
          "id": "machine",
          "title": "Makine tarafından okunabilen sürüm",
          "body": [
            "Her makalenin Markdown bağlantısı vardır. `/docs/platform.json` özellik kapsamını, `/docs/llms.txt` dizini, `/llms-full.txt` İngilizce teknik içeriğin tamamını verir. Metinler sunucuda oluşturulur; okumak için giriş veya JavaScript gerekmez."
          ]
        },
        {
          "id": "api",
          "title": "API kapsamı",
          "body": [
            "Herkese açık ürün kataloğu GET https://api.deployvera.com/api/plans üzerinden okunabilir. Uygulama/API barındırma, DeployVera yönetim API’sine sınırsız erişim sağlamak anlamına gelmez.",
            "Müşteri kaynakları oturum ve sahiplik denetimi ister. Yayımlanmamış endpoint varsaymayın. AI ajanları için barındırılan MCP sunucusu mcp.deployvera.com/mcp adresindedir (https://github.com/deployvera/deployvera-mcp); riskli işlemler tarayıcıdan onay ister; kurulum ve yetkiler /docs/tr/mcp makalesindedir. Yönetici yetkileri müşteri yetkileriyle aynı değildir."
          ]
        },
        {
          "id": "limits",
          "title": "Bunları birbirine karıştırmayın",
          "body": [
            "Garanti verilmeyen bir özelliği (ör. Redis kalıcılığı) garantili gibi sunmayın. Uygulamanın yayında olması, son commit’i çalıştırdığı veya yedeğinin doğrulandığı anlamına gelmez. Proje dosya sistemi, kalıcı volume ve yönetilen veritabanını ayrı değerlendirin."
          ]
        }
      ]
    }
  ],
  "en": [
    {
      "slug": "overview",
      "title": "DeployVera technical documentation",
      "summary": "Verify scope, limits and data behaviour before moving an application.",
      "sections": [
        {
          "id": "start",
          "title": "Where to start",
          "body": [],
          "items": [
            "Deploying for the first time: /docs/en/quickstart",
            "A build or start failed: /docs/en/build-errors",
            "You need a database and a worker: /docs/en/database-and-worker",
            "Moving a Compose project: /docs/en/compose-migration",
            "Letting your AI coding tool deploy: /docs/en/mcp"
          ]
        },
        {
          "id": "scope",
          "title": "What the service price covers",
          "body": [
            "A web application or HTTP API uses an application slot and the service’s shared CPU, RAM and disk pool. API hosting does not require a separate product.",
            "Managed PostgreSQL attaches to an active container service, has a separate database quota, and shares that service’s resources. Database quota and application quota are different. Use the live catalog for current limits, prices and purchase terms."
          ]
        },
        {
          "id": "sleep",
          "title": "Idle sleep",
          "body": [
            "Current deployments run Docker containers. There is no automatic traffic-based idle sleep or scale-to-zero feature. User stops, service suspension, maintenance and application failures are separate conditions."
          ]
        },
        {
          "id": "data",
          "title": "Data across redeployments",
          "body": [
            "The application’s writable container layer is not persistent storage. Data on a correctly mounted persistent volume and in a separate managed database is independent of a normal application redeployment. Deletion, data migration and database recreation are different operations."
          ]
        },
        {
          "id": "backup",
          "title": "Backups and restoration",
          "body": [
            "Platform operations include daily backups and encrypted off-site copies. In the customer panel, PostgreSQL, MySQL and MongoDB databases are backed up automatically every day and this cannot be switched off (the last 7 are kept on the server; no off-server copy is offered yet); for PostgreSQL you can also download an instant backup from the panel (up to 256 MB) and restore a backup file in a single transaction (it overwrites current data and requires re-authentication plus typing the database name). Any scheduled backup can be restored from the panel (re-authentication, the database name and a safety snapshot first); Redis is not backed up. Confirm retention, RPO and RTO in writing."
          ]
        },
        {
          "id": "examples",
          "title": "Example: database and worker",
          "body": [
            "You can run a web app, managed PostgreSQL and a separate worker application together. Step-by-step guide with copyable code: /docs/en/database-and-worker"
          ]
        }
      ]
    },
    {
      "slug": "quickstart",
      "title": "Deploy your first application",
      "summary": "From a Git repository to a running API or website.",
      "sections": [
        {
          "id": "requirements",
          "title": "Before you start",
          "body": [],
          "items": [
            "A DeployVera account. The free plan needs no card.",
            "Your code on GitHub or GitLab, or in a public HTTPS repository.",
            "Your app listens for HTTP requests on a port.",
            "Your secrets are not in the repository; you will enter them in the panel as environment variables."
          ]
        },
        {
          "id": "prepare",
          "title": "Prepare the repository",
          "body": [
            "Connect GitHub or GitLab, or use a public HTTPS repository. Gitea is visible only for accounts whose connector DeployVera has enabled; it is not part of the general self-service flow.",
            "Choose the branch, Dockerfile or automatic build method, and listening port. Bind the HTTP server to `0.0.0.0`; a process listening only on localhost cannot be reached by the application proxy."
          ]
        },
        {
          "id": "create",
          "title": "Create it in the panel",
          "body": [],
          "items": [
            "Select an active service and check its available application slots.",
            "Choose the repository and branch. On paid plans you can turn on automatic deployment; it follows pushes to the connected branch only.",
            "Configure the build method, port and required environment variables.",
            "Start deployment, inspect build logs, then verify runtime status."
          ]
        },
        {
          "id": "python",
          "title": "Python API example",
          "body": [
            "Set the application port to 8000 for this example. Change the module path to match your project."
          ],
          "code": "FROM python:3.13-slim\nWORKDIR /app\nCOPY requirements.txt .\nRUN pip install --no-cache-dir -r requirements.txt\nCOPY . .\nCMD [\"uvicorn\", \"app.main:app\", \"--host\", \"0.0.0.0\", \"--port\", \"8000\"]"
        },
        {
          "id": "verify",
          "title": "Verify the live revision",
          "body": [
            "Runtime state and commit freshness are separate. Compare the live SHA with the head of the connected branch. A failed or cancelled build does not make the previous running version a deployment of the new commit. If a build fails, see /docs/en/build-errors for causes and fixes."
          ]
        },
        {
          "id": "node-version",
          "title": "When the Node.js version is too old (Railpack)",
          "body": [
            "With the automatic (Railpack) build, the Node.js version is chosen in Build and runtime settings or with the `RAILPACK_NODE_VERSION=22` environment variable. When a tool such as Astro needs Node.js 22.12 or newer and the selected version is too old, the build stops with an error like `Node.js v22.11.0 is not supported`.",
            "Fix: raise the major version (`RAILPACK_NODE_VERSION`) and keep `engines.node` in package.json consistent. If you need an exact minor version, switch to the Dockerfile build method and use a pinned image such as `FROM node:22.13-slim`."
          ]
        },
        {
          "id": "faster-builds",
          "title": "Make later builds faster",
          "body": [
            "To shorten build times, order the Dockerfile layers, add a `.dockerignore` and use package caches. Details are in /docs/en/faster-builds."
          ]
        }
      ]
    },
    {
      "slug": "build-errors",
      "title": "Build errors and fixes",
      "summary": "Common build failures: how they look in the log, why they happen, how to fix them in DeployVera and how to verify.",
      "sections": [
        {
          "id": "intro",
          "title": "How to read this",
          "body": [
            "When a build fails, open the build log in the panel and find the first real error line; the trailing `exit code: 1` is only a summary. The sections below start with the most common failures. Log lines are generic examples; names in your own log will differ."
          ]
        },
        {
          "id": "compile",
          "title": "Compile errors (especially Next.js)",
          "body": [
            "In the log: `Type error: ...`, `Failed to compile.` or `process \"npm run build\" did not complete successfully: exit code: 1`.",
            "Why it happens: `next build` stops on TypeScript and ESLint errors that the local `npm run dev` may not show. Case-sensitive import paths on Linux (`./UserCard` vs `./usercard`) and packages missing from package.json also break the build."
          ],
          "items": [
            "Run `npm ci && npm run build` in a clean local clone and fix the errors; do not silence types with `any`.",
            "For `Module not found`, match the import casing to the file name and add the package with `npm install <package>`.",
            "Add variables needed at build time (for example `NEXT_PUBLIC_*`) under Environment variables; they are inlined at build, so rebuild after changing them.",
            "Push the change and redeploy.",
            "Verify: `npm run build` exits 0 locally and the new build reaches 'Live' in the panel."
          ]
        },
        {
          "id": "nextjs-tip",
          "title": "Tip: Next.js",
          "body": [
            "Four steps prevent common Next.js deployment problems: set `output: 'standalone'` in `next.config`; set the Port field in the panel to 3000 and add `PORT=3000`; set `HOSTNAME=0.0.0.0`; and run `npm run build` locally to fix TypeScript errors before you push."
          ],
          "code": "// next.config.ts\nexport default { output: 'standalone' };\n\n// Environment variables\n// PORT=3000\n// HOSTNAME=0.0.0.0"
        },
        {
          "id": "node-version",
          "title": "Node.js version mismatch",
          "body": [
            "In the log: `Unsupported engine`, `EBADENGINE` or `Node.js v22.11.0 is not supported`.",
            "Why it happens: a dependency or tool needs a newer Node.js than the selected version of the automatic (Railpack) build provides."
          ],
          "items": [
            "Add `RAILPACK_NODE_VERSION=22` under Environment variables (or pick the Node.js version in Build and runtime settings) and keep `engines.node` in package.json consistent.",
            "If you need an exact minor version, switch to the Dockerfile method under Build and runtime settings and use an exact image such as `FROM node:22.12-slim`.",
            "Verify: the engine error no longer appears on redeploy."
          ]
        },
        {
          "id": "database",
          "title": "Database unreachable",
          "body": [
            "In the log: `P1001: Can't reach database server`, `ECONNREFUSED` or a `prisma migrate deploy` error at start.",
            "Why it happens: `DATABASE_URL` is missing or wrong, or the database was not created in the same service."
          ],
          "items": [
            "Add a managed database to the service; applications and databases in one service reach each other over a private network.",
            "Add the connection string as `DATABASE_URL` under Environment variables.",
            "If you run migrations in the start command and the error persists, split them out of it.",
            "Verify: the start log shows the migration completing and the container becomes healthy."
          ]
        },
        {
          "id": "port",
          "title": "Container not healthy (port)",
          "body": [
            "In the log: `New container is not healthy, rolling back to the old container` or `EADDRINUSE`.",
            "Why it happens: the app is not listening on `0.0.0.0:$PORT`; it listens on `localhost` only, uses a hard-coded port, or the Port field in the panel is wrong."
          ],
          "items": [
            "Make the app listen on `process.env.PORT` and `0.0.0.0`.",
            "Match the Port field in the panel with the app's port.",
            "Verify: the new version becomes healthy and is not rolled back."
          ]
        },
        {
          "id": "configuration",
          "title": "Configuration error (Dockerfile, branch, environment variables)",
          "body": [
            "In the log: `failed to compute cache key: \"/file\": not found`, `Remote branch ... not found` or `Missing required environment variable`.",
            "Why it happens: a `COPY` in the Dockerfile points at a file that is not in the repository, the selected branch does not exist, or a required variable is unset."
          ],
          "items": [
            "Check `COPY` paths against the repository root; confirm the file is committed and not in `.dockerignore`.",
            "Match the branch under Build and runtime settings with a real branch name.",
            "Add the variables named in the log under Environment variables.",
            "Verify: the error line is gone from the log."
          ]
        },
        {
          "id": "missing-start",
          "title": "Missing start command / process exits right away",
          "body": [
            "In the log: `Missing script: \"start\"`, `No start command could be found` or a container restarting with `exit code=0`.",
            "Why it happens: package.json has no `start` script, the Dockerfile has no `CMD`, or the command runs and exits immediately."
          ],
          "items": [
            "Add a `start` script to package.json that keeps the server running.",
            "If you use a Dockerfile, add a final `CMD [...]`.",
            "Check the start command under Build and runtime settings is not empty or wrong.",
            "Verify: the container stays running and the log shows the server listening."
          ]
        },
        {
          "id": "source-access",
          "title": "Repository access failed",
          "body": [
            "In the log: `Authentication failed`, `Repository not found` or `Permission denied (publickey)`.",
            "Why it happens: the Git connection was revoked, or the repository was deleted or made private."
          ],
          "items": [
            "Re-authorize the Git account in the panel.",
            "Check the repository name and branch; for a private repository the account needs read access.",
            "Verify: the repository is fetched without errors in the first log step."
          ]
        },
        {
          "id": "other",
          "title": "Other common errors",
          "body": [],
          "items": [
            "Native dependency: `apt-get install ... did not complete successfully`. Verify the package name; use the Dockerfile method for complex system dependencies.",
            "DNS: `getaddrinfo EAI_AGAIN/ENOTFOUND <host>`. Check the host name and the addresses in your environment variables.",
            "Write permission: `EACCES` or `EROFS` (for example `/data`). Give the directory to the app user; attach a volume for files that must persist and use `/tmp` for temporary files."
          ]
        },
        {
          "id": "platform",
          "title": "Platform-side errors",
          "body": [
            "Some failures come from the platform, not your code: a 504 from the internal Git proxy or being unable to reach the Git host, and transient transfer drops such as `fatal: early EOF`.",
            "What to do: wait a few minutes and redeploy; do not change code or settings. If it repeats, open a support ticket and include the build ID."
          ]
        },
        {
          "id": "faster",
          "title": "Speeding up the build",
          "body": [
            "If builds are slow, see /docs/en/faster-builds for how the cache works, Dockerfile layer order and cache mount points."
          ]
        }
      ]
    },
    {
      "slug": "faster-builds",
      "title": "Faster builds",
      "summary": "How the build cache works, and how to order your Dockerfile, .dockerignore and lockfile for quicker builds.",
      "sections": [
        {
          "id": "cache",
          "title": "How the DeployVera cache works",
          "body": [
            "DeployVera keeps a build cache for each application automatically and uses it on every build. The cache belongs to one application and is never shared between customers.",
            "The cache reuses layers and package downloads from earlier builds. This is not a guarantee: when a dependency file or source file changes, the affected steps run again. No specific build time is promised.",
            "In the build list, successful builds that finish at least 30% and at least 30 seconds faster than the median of the application's recent successful builds are marked \"Cached\". The label is based only on build time, and it needs at least three earlier successful builds."
          ]
        },
        {
          "id": "dockerfile-order",
          "title": "Order Dockerfile layers correctly",
          "body": [
            "Copy the dependency files and run the install first, then copy the rest of the source. When only source code changes, the dependency install is reused from the cache."
          ],
          "code": "FROM node:22-alpine\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci\nCOPY . .\nRUN npm run build\nCMD [\"npm\", \"start\"]"
        },
        {
          "id": "cache-mount-npm",
          "title": "BuildKit cache mount: npm",
          "body": [
            "`RUN --mount=type=cache` keeps the package manager's download cache outside the image and reuses it in later builds. This syntax needs BuildKit; the `# syntax=docker/dockerfile:1` line on the first line of the file enables it."
          ],
          "code": "# syntax=docker/dockerfile:1\nFROM node:22-alpine\nWORKDIR /app\nCOPY package*.json ./\nRUN --mount=type=cache,target=/root/.npm npm ci\nCOPY . .\nRUN npm run build\nCMD [\"npm\", \"start\"]"
        },
        {
          "id": "cache-mount-pnpm-pip",
          "title": "Cache mounts for pnpm and pip",
          "body": [
            "pnpm must be installed in the image before the pnpm step. Do not add `--no-cache-dir` to the pip command, because that disables the pip cache. The target path depends on the home directory of the image user; check it in your base image."
          ],
          "code": "# pnpm\nRUN --mount=type=cache,target=/root/.local/share/pnpm/store pnpm install --frozen-lockfile\n\n# pip\nRUN --mount=type=cache,target=/root/.cache/pip pip install -r requirements.txt"
        },
        {
          "id": "dockerignore",
          "title": "Exclude unneeded files with .dockerignore",
          "body": [
            "Unneeded files in the build context invalidate copy layers for no reason. Exclude local dependencies, Git history and build output, and add secret files such as `.env`."
          ],
          "code": "node_modules\n.git\n.next/cache\ndist"
        },
        {
          "id": "lockfile",
          "title": "Commit the lockfile",
          "body": [
            "Commit `package-lock.json` or `pnpm-lock.yaml` to the repository. `npm ci` does not work without a lockfile; when one exists, the same package versions are installed on every build and the dependency layer is reused more often."
          ]
        },
        {
          "id": "force",
          "title": "Avoid forced rebuilds",
          "body": [
            "The panel does not currently offer a forced rebuild (skipping the cache); every build uses the cache. If you suspect the cache is causing a problem, open a support ticket and include the build ID."
          ]
        },
        {
          "id": "nextjs",
          "title": "Next.js: standalone output",
          "body": [
            "Setting `output: 'standalone'` in `next.config.js` collects the files needed at runtime into a separate folder and makes the image smaller. It does not shorten the build itself. With a Dockerfile, copy the `.next/standalone` folder into the image."
          ],
          "code": "// next.config.js\nmodule.exports = {\n  output: 'standalone',\n};"
        }
      ]
    },
    {
      "slug": "static-html",
      "title": "Deploy a plain HTML site",
      "summary": "Publish an index.html site with no package.json or build step, without exposing the rest of the repository.",
      "sections": [
        {
          "id": "root",
          "title": "Why the repository root is not published",
          "body": [
            "Static frontend mode serves one folder with Nginx. The repository root (`/`) is rejected as the publish directory, because Nginx would then serve every file in the repository, including README, configuration files and anything committed by mistake. Put the files you want online in a subfolder."
          ]
        },
        {
          "id": "public-folder",
          "title": "Option 1: public folder (recommended)",
          "body": [],
          "items": [
            "Move `index.html` and the CSS, JavaScript and image files it uses into a `public/` folder at the repository root; relative links stay the same.",
            "Do not add a `package.json`. The automatic build method (Railpack) recognises the `public/` folder as a static site.",
            "In the panel, keep the automatic build method, enable Static frontend / SPA and set the publish directory to `/public`. The port is set to 80 automatically.",
            "Start the deployment and open the address once the build log finishes."
          ],
          "code": "my-site/\n├── README.md\n└── public/\n    ├── index.html\n    ├── styles.css\n    └── images/\n        └── logo.png"
        },
        {
          "id": "dockerfile",
          "title": "Option 2: Dockerfile",
          "body": [
            "To keep `index.html` at the repository root, add a Dockerfile that copies only the files to publish into the Nginx image. Choose the Dockerfile build method and set the application port to 80. Files that are not copied are not published, so list every file and folder the site needs."
          ],
          "code": "FROM nginx:alpine\nCOPY index.html /usr/share/nginx/html/index.html\n# Copy every other file or folder the site needs, for example:\n# COPY assets/ /usr/share/nginx/html/assets/"
        },
        {
          "id": "routing",
          "title": "Unknown paths",
          "body": [
            "Static frontend mode falls back to `index.html` for paths it cannot find, so a missing page returns the home page instead of a 404. Use the Dockerfile option for a multi-page site that needs real 404 responses."
          ]
        }
      ]
    },
    {
      "slug": "plans-and-databases",
      "title": "Plans and PostgreSQL",
      "summary": "Application slots, shared resources and database scope.",
      "sections": [
        {
          "id": "plans",
          "title": "Service resources are shared",
          "body": [
            "Applications and attached managed databases share the service’s CPU, RAM and disk limits. Do not assume each application receives the whole plan’s resources independently.",
            "The restricted free plan needs no card. Studio, the entry plan, is a paid plan from the first day and is billed monthly or yearly. Use the live catalog and pre-payment invoice for currency, tax and campaign eligibility."
          ]
        },
        {
          "id": "setup-packages",
          "title": "Optional setup packages",
          "body": [
            "Setup packages are optional, one-time services. You can always set up your applications yourself at no charge. Prices are fixed per currency (USD / EUR / TRY) and are not converted.",
            "Quick setup (49 USD / 49 EUR / 1,799 TRY, 2 business days): one app with a Git repository, Dockerfile or automatic detection, domain and SSL, environment variables, one database connection and a live check. Migration (149 USD / 149 EUR / 5,490 TRY, 5 business days): up to 3 apps and 1 database moved from Heroku, Vercel, a VPS or a Compose project. Agency starter (390 USD / 390 EUR / 14,490 TRY, 10 business days): up to 10 client projects plus an onboarding workshop.",
            "Quick setup is free for the first project of the first 10 design partners. Request one at /contact?topic=setup."
          ]
        },
        {
          "id": "free-limits",
          "title": "Not on the free plan",
          "body": [
            "The free plan is for trying things and small jobs. These are on paid plans only:"
          ],
          "items": [
            "Custom domains (the free plan gets a subdomain with HTTPS)",
            "Automatic deploy on Git push (on the free plan you start deployments from the panel or through MCP)",
            "WebSocket connections (on the free plan the request gets HTTP 426)",
            "Preview password protection",
            "Custom TCP/UDP ports",
            "Error tracking"
          ]
        },
        {
          "id": "postgres",
          "title": "Managed PostgreSQL",
          "body": [
            "PostgreSQL can be created as a managed database attached to a container service. The public installation’s default quota is three managed databases per service; the limit reported for the particular service is authoritative. Creating a database does not create a separate database subscription.",
            "Get the private endpoint and credentials from the panel. Connect the application and database through the service’s private network. Set DATABASE_URL in the actual application runtime; keep it out of the repository."
          ]
        },
        {
          "id": "separate",
          "title": "API and database are separate resources",
          "body": [
            "An API application consumes one application slot. A managed database uses the separate database quota. Installing a database inside an application image is a different arrangement with different resource, storage and backup responsibilities."
          ]
        }
      ]
    },
    {
      "slug": "persistence",
      "title": "Persistent data and redeployment",
      "summary": "Know which data belongs to the image and which belongs to storage.",
      "sections": [
        {
          "id": "layers",
          "title": "Three kinds of storage",
          "body": [],
          "items": [
            "Repository files: versioned content copied into the image during build.",
            "Writable container layer: runtime files that may disappear when the container is replaced.",
            "Persistent volume or database: image-independent data retained across normal redeployment."
          ]
        },
        {
          "id": "paths",
          "title": "Use the real persistent path",
          "body": [
            "Verify the actual mount path for uploads, SQLite files or generated models. Calling a folder storage does not make it persistent.",
            "A mounted volume can hide files copied into the same image directory by a new commit. Check that an import file is actually present in the running container."
          ]
        },
        {
          "id": "database",
          "title": "PostgreSQL persistence",
          "body": [
            "A separate managed PostgreSQL data volume is independent of the application container. Redeploying only the application does not reset that database. Deleting a database or service can delete data; deletion is not redeployment."
          ]
        },
        {
          "id": "schema",
          "title": "Schema changes",
          "body": [
            "Deploying code does not automatically make a database schema compatible. Manage application migrations and rollback compatibility explicitly. Persistent storage and a one-off seed/import step are separate concerns."
          ]
        }
      ]
    },
    {
      "slug": "backups",
      "title": "Backups, exports and restoration",
      "summary": "Understand the scope of operational platform backups.",
      "sections": [
        {
          "id": "operations",
          "title": "Operational backups",
          "body": [
            "Platform operations include scheduled local database backups and encrypted off-site copies. Integrity checks and restore drills are part of the operational procedure.",
            "That mechanism alone does not prove every customer database can be restored at any moment. Verify the latest evidence, coverage of that database, and a relevant restoration test separately."
          ]
        },
        {
          "id": "selfservice",
          "title": "Current customer-panel scope",
          "body": [
            "PostgreSQL, MySQL and MongoDB databases are backed up automatically every day (the last 7 are kept on the server; no off-server copy is offered yet). For PostgreSQL, you can also download an instant backup from the panel (up to 256 MB) and restore a backup file in a single transaction; restoring overwrites current data and requires re-authentication plus typing the database name. Any scheduled backup can be restored from the panel (re-authentication, the database name and a safety snapshot first); Redis is not backed up. Confirm retention, RPO and RTO in writing."
          ]
        },
        {
          "id": "export",
          "title": "Independent logical exports",
          "body": [
            "PostgreSQL tools such as pg_dump and pg_restore can be used with appropriate credentials and an available network path. Do not assume a private endpoint is directly reachable from the internet.",
            "Define an independent backup policy for critical application data. An image, commit or successful deployment record is not a database backup."
          ]
        },
        {
          "id": "restore",
          "title": "Include in a restoration request",
          "body": [],
          "items": [
            "Which database and service?",
            "Which backup date and target point?",
            "Overwrite existing data or restore into a separate database?",
            "How will schema compatibility and restored data be verified?"
          ]
        }
      ]
    },
    {
      "slug": "operations",
      "title": "One-off commands and project settings",
      "summary": "Use the same runtime configuration as the running application.",
      "sections": [
        {
          "id": "groups",
          "title": "Project settings groups",
          "body": [],
          "items": [
            "Access and security: project visitor password and public/private exposure.",
            "Deployment settings: repository, branch, service, domains and deployment actions.",
            "Technical settings: runtime version, port, build/start commands and environment variables."
          ]
        },
        {
          "id": "once",
          "title": "One-off imports and migrations",
          "body": [
            "Putting an import in the start command can run it on every restart. Verify whether a one-off script is idempotent and targets the intended database.",
            "The following command is for a server operator. Do not assume customer-panel users have host Docker or SSH access; request operator assistance if no shell is available."
          ],
          "code": "docker exec -w /app <application_container> \\\n  python scripts/import_data.py /data/import.json"
        },
        {
          "id": "runtime",
          "title": "The runtime environment matters",
          "body": [
            "docker exec does not automatically inherit variables exported by an entrypoint only to its own child process. In particular, verify DATABASE_URL matches the running application’s connection. Use the existing secure runtime configuration rather than putting passwords in shell history or chat."
          ]
        },
        {
          "id": "repeat",
          "title": "When must it run again?",
          "body": [
            "If the same persistent database is retained, a completed one-off import does not need to run on every deploy. A new dataset or recreated database may require another import. Determine repeat behaviour from the script’s insert/upsert logic, not its filename."
          ]
        }
      ]
    },
    {
      "slug": "compose-migration",
      "title": "Adapt a Compose project to DeployVera",
      "summary": "How to turn the services in a Docker Compose file into separate applications and managed databases.",
      "sections": [
        {
          "id": "status",
          "title": "Docker Compose is not supported yet",
          "body": [
            "The panel does not run a Docker Compose file as written. A customer-written Compose file can ask for privileged containers, host networking or host folder mounts, which is not safe on a multi-tenant server.",
            "Most Compose projects can be split into separate applications and managed databases inside one service. Applications and databases of the same service reach each other over a private network.",
            "This section describes the default state. When restricted Compose support is switched on, the new-deployment wizard shows a \"Docker Compose (restricted)\" method; if you do not see it, Compose support is not enabled yet."
          ]
        },
        {
          "id": "restricted-compose",
          "title": "Restricted Compose support (when enabled)",
          "body": [
            "When enabled, your Compose file is checked on the server before every deployment and only allowed options are accepted. The file must be in the repository root (docker-compose.yaml/yml or compose.yaml/yml) and come from GitHub, a connected GitLab or a connected Gitea repository. Up to 10 services, 100 KB and 50 YAML aliases are accepted. The domain is attached to the single service that exposes a port (expose).",
            "Accepted: image or in-repository build, environment, expose, depends_on, healthcheck, restart, declared named volumes, tmpfs, CPU/memory limits and declared bridge networks.",
            "Rejected: privileged, cap_add, devices, network_mode, host pid/ipc/uts/userns/cgroup, ports (use expose instead), extra_hosts, sysctls, container_name, links, host path mounts (absolute, relative ./ or .. paths and docker.sock included), external networks and volumes, a build context that leaves the repository, extends/configs/secrets/include, traefik/caddy/coolify labels and every unrecognised option. Each rejected rule is shown in the panel with its own explanation.",
            "Preview password protection, PRIVATE access, static site mode, build directory and source migration are not available for Compose deployments."
          ]
        },
        {
          "id": "mapping",
          "title": "Where each part goes",
          "body": [],
          "items": [
            "A service built from your code (`build:`): a separate application using the Dockerfile in the repository. Each application uses one application slot; the number of slots depends on your plan.",
            "`redis`, `postgres`, `mysql`, `mongo` images: managed Redis, PostgreSQL, MySQL and MongoDB databases. The database quota is separate from the application quota.",
            "`ports:`: the single port the application listens on. Choose public access if it must be reachable from the internet, or private (PRIVATE) access if only other applications use it.",
            "`environment:` and `env_file:`: the application's environment variables. Do not commit passwords or keys; enter them in the panel.",
            "Service names (`http://api:3000`, `redis:6379`): on the private network, addresses are internal addresses starting with `dv-`. The panel shows this address on the application detail page and for each database. Pass it to the other application as an environment variable.",
            "`depends_on:`: there is no start order. Your applications should retry when the service they depend on is not reachable yet.",
            "`volumes:`: not carried over. Use a managed database for persistent data."
          ]
        },
        {
          "id": "redis",
          "title": "Managed Redis",
          "body": [
            "Redis can be chosen as an engine on the Databases page. Copy the connection value from the panel and add it yourself to the application's environment variables as `REDIS_URL`; the user name is `default` and the database number is 0.",
            "Persistence of Redis data to disk is not guaranteed. Use it for cache, sessions and rebuildable queue data, not as the single source of truth. Redis has a memory limit; if it fills up, the process can stop and restart, so limit memory use in your application. There is no browser management screen for Redis."
          ]
        },
        {
          "id": "limits",
          "title": "What to know",
          "body": [],
          "items": [
            "To separate several services that live in one repository, give each application its own build directory in the panel (and, with the Dockerfile method, its own Dockerfile path).",
            "Host networking, privileged containers and host folder mounts are not supported.",
            "The service's CPU, RAM and disk limit is shared by the applications inside it; each managed database also has its own memory and CPU limit."
          ]
        },
        {
          "id": "help",
          "title": "Let's adapt it together",
          "body": [
            "Open a support ticket or write through the contact page and attach your Compose file and repository link. We will go through the first setup together.",
            "Before you move, you can paste your file into the free Compose compatibility check (/tools/compose-check). It runs in your browser; nothing is uploaded or stored."
          ]
        }
      ]
    },
    {
      "slug": "nextjs",
      "title": "Deploying Next.js (standalone, ISR, Proxy)",
      "summary": "Run a Next.js app as a Docker container: output standalone, PORT and HOSTNAME, and what works under next start (ISR, next/image with sharp, Proxy).",
      "sections": [
        {
          "id": "fit",
          "title": "What this covers",
          "body": [
            "DeployVera runs your Next.js app as a continuously running Docker container on Node.js. That is the self-hosting model described in the Next.js documentation, not the Vercel platform runtime.",
            "Framework features that depend on a Vercel-specific platform runtime, edge functions or a global CDN are outside this model. Features that work with `next start` on a Node.js server, such as the ones below, work in a container.",
            "Claims about Next.js on this page come from the Next.js documentation: the self-hosting guide (last updated 2026-10-15) and the `output` reference (last updated 2026-09-18), both retrieved 2026-11-16. Check the current Next.js documentation before relying on a detail."
          ]
        },
        {
          "id": "standalone",
          "title": "output: 'standalone'",
          "body": [
            "Set `output: 'standalone'` in the Next.js config. Per the documentation, this creates a `.next/standalone` folder that can be deployed on its own without installing `node_modules`, plus a minimal `server.js` that can be used instead of `next start`.",
            "The minimal server does not copy the `public` or `.next/static` folders by default. The documentation says they can be copied into `standalone/public` and `standalone/.next/static` after `next build`, after which `server.js` serves them."
          ],
          "code": "// next.config.js\nmodule.exports = {\n  output: 'standalone',\n}"
        },
        {
          "id": "port",
          "title": "PORT and HOSTNAME",
          "body": [
            "Per the documentation, if the project needs to listen on a specific port or hostname, define the `PORT` or `HOSTNAME` environment variables before running `server.js`; for example `PORT=8080 HOSTNAME=0.0.0.0 node server.js` starts the server on `http://0.0.0.0:8080`.",
            "In a container, set `HOSTNAME=0.0.0.0` so the server accepts connections from outside the container, and make `PORT` match the port you enter in the DeployVera panel."
          ]
        },
        {
          "id": "dockerfile",
          "title": "Example Dockerfile",
          "body": [
            "A multi-stage Dockerfile that builds the app and runs the standalone server. Adjust the Node.js version and the package manager to your project.",
            "Secret values belong in environment variables in the panel, not in the Dockerfile."
          ],
          "code": "FROM node:22-alpine AS build\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci\nCOPY . .\nRUN npm run build\n\nFROM node:22-alpine\nWORKDIR /app\nENV NODE_ENV=production\nENV HOSTNAME=0.0.0.0\nENV PORT=3000\nCOPY --from=build /app/.next/standalone ./\nCOPY --from=build /app/.next/static ./.next/static\nCOPY --from=build /app/public ./public\nEXPOSE 3000\nCMD [\"node\", \"server.js\"]"
        },
        {
          "id": "features",
          "title": "ISR, next/image and Proxy under next start",
          "body": [
            "Image Optimization through `next/image` works self-hosted with zero configuration when deploying using `next start` (self-hosting guide). If you prefer a separate service, an image loader can be configured. The `output` reference lists `node_modules/sharp/**/*` as an example include pattern when tracing misses native files. On glibc-based Linux systems the guide notes that image optimization may need additional configuration to prevent excessive memory usage; each plan’s RAM limit is in the live catalog, so watch memory.",
            "Proxy (the file convention that handles requests before routing) works self-hosted with zero configuration when deploying using `next start`; it is not supported with a static export.",
            "Incremental Static Regeneration and the cache: per the guide, ISR uses the same Next.js server cache, stored by default on the local filesystem of each server instance, and this works automatically for a single instance with persistent local disk. On DeployVera the container’s writable layer is ephemeral, so the cache is rebuilt after a redeploy unless you mount persistent storage; running several instances needs a shared cache handler as described in the guide."
          ]
        },
        {
          "id": "env",
          "title": "Environment variables",
          "body": [
            "By default, environment variables are only available on the server. Variables prefixed with `NEXT_PUBLIC_` are inlined into the JavaScript bundle during `next build` (self-hosting guide), so they must exist when the image is built; verify this in the build log.",
            "Define server-side variables in the DeployVera panel as runtime environment variables."
          ]
        },
        {
          "id": "limits",
          "title": "Limits",
          "body": [
            "Next.js features that rely on Vercel-specific infrastructure are not provided. See the Backups page for coverage (download and restore from a file are PostgreSQL-only).",
            "Where the Next.js documentation and your project’s Next.js version differ, the documentation for your version applies. Prices and plan limits are in the live catalog at /docker."
          ]
        }
      ]
    },
    {
      "slug": "mcp",
      "title": "Deploy from AI agents (MCP)",
      "summary": "Use the hosted DeployVera MCP server from Claude Code, Cursor, VS Code or Codex: install, sign-in, permissions, approvals and limits.",
      "sections": [
        {
          "id": "what",
          "title": "What it is",
          "body": [
            "DeployVera runs a hosted MCP (Model Context Protocol) server at https://mcp.deployvera.com/mcp (Streamable HTTP). An AI agent in Claude Code, Cursor, VS Code or Codex that is connected to it can list the projects of the signed-in account, start a deployment, wait for the build, read build and runtime logs, explain a failed build, roll back and manage environment variables.",
            "The agent acts with the permissions of the account or token that signed in, never more. Buying or changing plans, payments, billing, account settings and administration are not available to the agent and stay in the customer panel. The server is listed as `com.deployvera/mcp` in the MCP registry, as `deployvera-mcp` on npm, in the Claude connector directory (https://claude.ai/directory/connectors/deployvera) and on GitHub (https://github.com/deployvera/deployvera-mcp). The agent can create a project in a plan you already have, if it has a free application slot, and deploy it; creating a project always needs your approval, and ordering a plan stays in the panel."
          ]
        },
        {
          "id": "claude-code",
          "title": "Install: Claude Code",
          "body": [
            "Run this once in a terminal. The first tool call opens a browser window for sign-in (OAuth)."
          ],
          "code": "claude mcp add --transport http deployvera https://mcp.deployvera.com/mcp"
        },
        {
          "id": "cursor",
          "title": "Install: Cursor",
          "body": [
            "One-click install: https://cursor.com/install-mcp?name=deployvera&config=eyJ1cmwiOiJodHRwczovL21jcC5kZXBsb3l2ZXJhLmNvbS9tY3AifQ%3D%3D",
            "Or add the server by hand to `~/.cursor/mcp.json`:"
          ],
          "code": "{\n  \"mcpServers\": {\n    \"deployvera\": {\n      \"url\": \"https://mcp.deployvera.com/mcp\"\n    }\n  }\n}"
        },
        {
          "id": "vscode",
          "title": "Install: VS Code",
          "body": [
            "Add the server to the MCP configuration of VS Code (`mcp.json`):"
          ],
          "code": "{\n  \"servers\": {\n    \"deployvera\": {\n      \"type\": \"http\",\n      \"url\": \"https://mcp.deployvera.com/mcp\"\n    }\n  }\n}"
        },
        {
          "id": "codex",
          "title": "Install: Codex",
          "body": [
            "Add the server to `~/.codex/config.toml` and export the personal token (see the next section) as the environment variable named below:"
          ],
          "code": "[mcp_servers.deployvera]\nurl = \"https://mcp.deployvera.com/mcp\"\nbearer_token_env_var = \"DEPLOYVERA_TOKEN\""
        },
        {
          "id": "stdio",
          "title": "Install: stdio client",
          "body": [
            "Clients that can only start local processes can use the npm package instead of the hosted URL. The token variable it expects is described in the repository README."
          ],
          "code": "npx -y deployvera-mcp"
        },
        {
          "id": "auth",
          "title": "Sign-in: browser OAuth or personal token",
          "body": [
            "Browser OAuth is the default: the client opens a DeployVera sign-in and consent screen, and the account owner chooses which permissions to grant. Connected apps can be disconnected in the panel under Settings > AI agent access.",
            "A personal token is the alternative for clients without a browser flow. It is created in the panel under Settings > AI agent access, starts with `dvp_`, is shown only once, has a name, a chosen set of permissions and a validity period (30, 90 or 365 days), and can be revoked at any time; revoked access ends immediately. An account can hold at most 10 active tokens. Send it as `Authorization: Bearer dvp_...`. Treat it like a password and never commit it to a repository."
          ]
        },
        {
          "id": "scopes",
          "title": "Permissions (scopes)",
          "body": [
            "Every token and every OAuth login carries a subset of three scopes."
          ],
          "items": [
            "`read`: always on. Lists projects, databases, builds, logs, the names of environment variables, your own services, connectable repositories and domain status.",
            "`deploy`: start a deployment, cancel a build, roll back, create a project and manage a custom domain.",
            "`env`: write and delete environment variables. The agent can set a value but can never read a value back."
          ]
        },
        {
          "id": "approvals",
          "title": "Approvals in the browser",
          "body": [
            "Five actions always need approval from the account owner: `rollback`, `delete_env_var`, `create_project`, `set_domain` and `remove_domain`. The tool returns an approval link instead of acting. The owner opens it (deployvera.com/approve), signs in and confirms with the account password and two-factor code. Then the agent calls the same tool again with the approval id. An approval expires after 10 minutes and works for one action only; the agent cannot approve on its own, and `check_approval` only reports the state. `set_env_vars` also needs approval when it overwrites an existing variable.",
            "A token or login can also be set to require approval for every deploy. This is a per-token or per-login option in Settings > AI agent access."
          ]
        },
        {
          "id": "tools",
          "title": "Tools",
          "body": [
            "The server exposes 21 tools."
          ],
          "items": [
            "`list_projects`, `get_project`: projects and their current state.",
            "`list_databases`, `get_database_logs`: managed databases and their logs.",
            "`deploy`: start a deployment of a connected project. Needs the `deploy` scope.",
            "`get_build`: build status; `wait_seconds` (0 to 120) makes the call wait for the build to finish.",
            "`get_build_logs`: build or runtime logs.",
            "`explain_build_failure`: a short explanation of why a build failed.",
            "`cancel_build`: stop a running build.",
            "`rollback`: return to an earlier release. Always needs approval.",
            "`list_env_vars`: names only, never values.",
            "`set_env_vars`: write variables. Needs the `env` scope.",
            "`delete_env_var`: remove a variable. Always needs approval.",
            "`check_approval`: state of a pending approval.",
            "`list_services`: your own services with plan, status and free application slots. Shared services are not included.",
            "`list_repositories`: repositories you can deploy from in the connected GitHub or GitLab accounts (and Gitea where enabled). No tokens are returned.",
            "`create_project`: create a project in one of your own services from a Git repository. Always needs approval, and works only where the service has a free application slot; it never orders or changes a plan.",
            "`start_domain_verification`: returns the DNS records you must create for a custom domain. It changes no routing and needs no approval.",
            "`set_domain`: attach the custom domain once DNS is verified. Always needs approval.",
            "`remove_domain`: detach the custom domain. Always needs approval.",
            "`check_domain`: whether a domain is attached and whether each name currently points to the project."
          ]
        },
        {
          "id": "limits",
          "title": "Security limits",
          "body": [
            "The agent cannot buy or change plans, make payments, change billing or account settings, or use any administrator function. Environment variable values are never returned to the agent. Requests are limited to 120 per minute. Every action runs under the signed-in account and is checked against the ownership of the project, exactly like the panel.",
            "Even so, a connected agent can start deployments within the granted scopes. Grant only the scopes needed, prefer short validity periods, turn on approval for every deploy for production projects, and revoke tokens that are no longer used."
          ]
        },
        {
          "id": "workflow",
          "title": "Typical workflow",
          "body": [
            "After the code is pushed, ask the agent to deploy the project. It calls `deploy`, then `get_build` with `wait_seconds` set to 120. If the build fails it calls `explain_build_failure` and `get_build_logs`. A rollback is proposed only when asked, and waits for approval in the browser. Common build errors and fixes are in /docs/en/build-errors. A short walkthrough with example prompts is at https://deployvera.com/deploy-from-claude-code.",
            "To host your own remote MCP server on DeployVera instead, see https://deployvera.com/mcp-server-hosting"
          ]
        }
      ]
    },
    {
      "slug": "ai-reference",
      "title": "Reference for AI assistants",
      "summary": "Public sources you can read without signing in.",
      "sections": [
        {
          "id": "sources",
          "title": "Source priority",
          "body": [],
          "items": [
            "Current prices and plan limits: the live /api/plans catalog.",
            "Feature scope: these documents and platform.json.",
            "A specific project’s state: the owner’s authorized panel or authenticated API response.",
            "Current reachability: the status page and the application’s health endpoint."
          ]
        },
        {
          "id": "skill",
          "title": "A skill for your agent",
          "body": [
            "A ready-made agent skill that explains what DeployVera is, what it is not and how to deploy is at https://github.com/deployvera/skills. To install it for Claude Code:"
          ],
          "code": "git clone https://github.com/deployvera/skills.git deployvera-skills\nmkdir -p ~/.claude/skills && cp -r deployvera-skills/skills/deployvera ~/.claude/skills/"
        },
        {
          "id": "machine",
          "title": "Machine-readable versions",
          "body": [
            "Every article has a Markdown URL. /docs/platform.json describes capability scope, /docs/llms.txt indexes articles, and /llms-full.txt contains all English technical articles. Content is rendered on the server and needs neither authentication nor JavaScript to read."
          ]
        },
        {
          "id": "api",
          "title": "API scope",
          "body": [
            "The public product catalog is available at GET https://api.deployvera.com/api/plans. Hosting an API application does not grant unrestricted access to DeployVera’s management API.",
            "Customer resources require authentication and ownership checks. Do not invent unpublished endpoints. The hosted MCP server for AI agents is at mcp.deployvera.com/mcp (https://github.com/deployvera/deployvera-mcp); risky actions need approval in the browser; install steps and scopes are in /docs/en/mcp. Administrator permissions differ from customer permissions."
          ]
        },
        {
          "id": "limits",
          "title": "Keep these facts separate",
          "body": [
            "Do not describe a feature without a guarantee (for example Redis persistence) as guaranteed. A running application does not prove it runs the newest commit or has a verified backup. Distinguish container files, persistent volumes and managed databases."
          ]
        }
      ]
    }
  ]
};

/**
 * "Web app + PostgreSQL + background worker" guide (tr/en/de/fr/zh). Facts are checked against host-api:
 * - no Compose multi-service by default (each service is its own application);
 * - access mode "Yalnız iç ağ" (exposure PRIVATE) with an internal address dv-<id>:<port> for apps/databases of the same service;
 * - managed PostgreSQL under "Veritabanları"; env vars are per application;
 * - build directory / Dockerfile path is gated by SOURCE_LOCATION_ENABLED (default off), so the example uses one root Dockerfile
 *   and an APP_ROLE variable (or two Railpack start commands) instead;
 * - MCP create_project takes no exposure/startCommand field, so the access mode stays a panel step.
 * Code blocks are shared by every language so they cannot drift.
 */
const DATABASE_WORKER_SLUG = "database-and-worker";

const PACKAGE_JSON = `{
  "name": "web-worker-example",
  "private": true,
  "type": "module",
  "dependencies": { "pg": "^8.13.0" }
}`;

const DB_JS = `import pg from "pg";

export const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 5 });
export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Web and worker both call this at startup; the advisory lock makes it safe to run concurrently.
export async function migrate() {
  for (let attempt = 1; ; attempt++) {
    let client;
    try {
      client = await pool.connect();
      await client.query("SELECT pg_advisory_lock(727001)");
      await client.query(\`CREATE TABLE IF NOT EXISTS jobs (
        id BIGSERIAL PRIMARY KEY,
        payload JSONB NOT NULL,
        status TEXT NOT NULL DEFAULT 'pending',
        error TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        finished_at TIMESTAMPTZ
      )\`);
      await client.query("SELECT pg_advisory_unlock(727001)");
      return;
    } catch (error) {
      console.error(\`migrate attempt \${attempt} failed: \${error.message}\`);
      if (attempt >= 10) throw error;
      await sleep(3000);
    } finally {
      client?.release();
    }
  }
}`;

const WEB_JS = `import http from "node:http";
import { pool, migrate } from "./db.js";

await migrate();

const json = (res, status, body) => {
  res.writeHead(status, { "content-type": "application/json" });
  res.end(JSON.stringify(body));
};

const server = http.createServer(async (req, res) => {
  try {
    if (req.method === "POST" && req.url === "/jobs") {
      const { rows } = await pool.query(
        "INSERT INTO jobs (payload) VALUES ($1) RETURNING id",
        [JSON.stringify({ queuedAt: new Date().toISOString() })],
      );
      return json(res, 202, rows[0]);
    }
    if (req.url === "/jobs") {
      const { rows } = await pool.query(
        "SELECT id, status, error, created_at, finished_at FROM jobs ORDER BY id DESC LIMIT 20",
      );
      return json(res, 200, rows);
    }
    json(res, 200, { ok: true });
  } catch (error) {
    console.error(error);
    json(res, 500, { error: "internal" });
  }
});

server.listen(Number(process.env.PORT || 3000), "0.0.0.0", () => console.log("web listening"));
process.on("SIGTERM", () => server.close(() => process.exit(0)));`;

const WORKER_JS = `import http from "node:http";
import { pool, migrate, sleep } from "./db.js";

await migrate();

// The panel asks for a port on every application, so the worker answers on it too.
http.createServer((_req, res) => res.end("worker ok"))
  .listen(Number(process.env.PORT || 3000), "0.0.0.0");

let running = true;
process.on("SIGTERM", () => { running = false; });

// SKIP LOCKED lets several worker copies take different jobs without double processing.
async function claim() {
  const { rows } = await pool.query(\`UPDATE jobs SET status = 'running'
    WHERE id = (SELECT id FROM jobs WHERE status = 'pending' ORDER BY id FOR UPDATE SKIP LOCKED LIMIT 1)
    RETURNING id, payload\`);
  return rows[0];
}

while (running) {
  let job;
  try { job = await claim(); } catch (error) { console.error("claim failed:", error.message); }
  if (!job) { await sleep(2000); continue; }
  try {
    console.log(\`job \${job.id} started\`);
    await sleep(1000); // your real work goes here
    await pool.query("UPDATE jobs SET status = 'done', finished_at = now() WHERE id = $1", [job.id]);
    console.log(\`job \${job.id} done\`);
  } catch (error) {
    console.error(\`job \${job.id} failed:\`, error.message);
    await pool.query("UPDATE jobs SET status = 'failed', error = $2, finished_at = now() WHERE id = $1", [job.id, String(error.message)]);
  }
}
process.exit(0);`;

const DOCKERFILE = `FROM node:22-slim
WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev
COPY src ./src
# The web app uses this default; the worker application sets APP_ROLE=worker in its environment variables.
ENV APP_ROLE=web
CMD ["sh", "-c", "exec node src/\${APP_ROLE}.js"]`;

const TEST_CALLS = `curl -X POST https://YOUR-WEB-ADDRESS/jobs
curl https://YOUR-WEB-ADDRESS/jobs`;

const PROMPT_TR = `Bu depoyu DeployVera'ya yayına al: iki uygulama olarak. Web uygulaması internete açık olsun, worker uygulaması APP_ROLE=worker ile çalışsın. İkisine de aynı DATABASE_URL değerini ver. Derlemeler bitince her uygulamanın logunu oku.`;
const PROMPT_EN = `Ship this repo to DeployVera as two applications. The web app is public; the worker app runs with APP_ROLE=worker. Give both the same DATABASE_URL. When the builds finish, read the logs of each application.`;
const PROMPT_DE = `Bring dieses Repository als zwei Anwendungen auf DeployVera live. Die Web-App ist öffentlich, die Worker-App läuft mit APP_ROLE=worker. Beide erhalten dieselbe DATABASE_URL. Lies nach den Builds die Logs jeder Anwendung.`;
const PROMPT_FR = `Mets ce dépôt en ligne sur DeployVera sous forme de deux applications. L'application web est publique ; l'application worker tourne avec APP_ROLE=worker. Donne la même DATABASE_URL aux deux. Une fois les builds terminés, lis les logs de chaque application.`;
const PROMPT_ZH = `把这个仓库作为两个应用发布到 DeployVera：web 应用对外公开，worker 应用使用 APP_ROLE=worker 运行，两者使用同一个 DATABASE_URL。构建完成后分别读取每个应用的日志。`;

type Copy = {
  title: string;
  summary: string;
  supported: [string, string[], string[]];
  /** [package title, package text, db title, db text, web title, worker title] */
  repo: [string, string, string, string, string, string];
  database: [string, string[]];
  web: [string, string[]];
  worker: [string, string[]];
  test: [string, string[]];
  /** [title, body paragraphs, example prompt] */
  agent: [string, string[], string];
  limits: [string, string[]];
  next: [string, string[]];
};

const build = (c: Copy): DocPage => ({
  slug: DATABASE_WORKER_SLUG,
  title: c.title,
  summary: c.summary,
  sections: [
    { id: "supported", title: c.supported[0], body: c.supported[1], items: c.supported[2] },
    { id: "repo-package", title: c.repo[0], body: [c.repo[1]], code: PACKAGE_JSON },
    { id: "repo-db", title: c.repo[2], body: [c.repo[3]], code: DB_JS },
    { id: "repo-web", title: c.repo[4], body: [], code: WEB_JS },
    { id: "repo-worker", title: c.repo[5], body: [], code: WORKER_JS },
    { id: "repo-dockerfile", title: "Dockerfile", body: [], code: DOCKERFILE },
    { id: "database", title: c.database[0], body: c.database[1] },
    { id: "web", title: c.web[0], body: c.web[1] },
    { id: "worker", title: c.worker[0], body: c.worker[1] },
    { id: "test", title: c.test[0], body: c.test[1], code: TEST_CALLS },
    { id: "claude-code", title: c.agent[0], body: c.agent[1], code: c.agent[2] },
    { id: "limits", title: c.limits[0], body: c.limits[1] },
    { id: "next", title: c.next[0], body: c.next[1] },
  ],
});

export const databaseWorkerDocs: Record<"tr" | "en" | "de" | "fr" | "zh", DocPage> = {
  tr: build({
    title: "Veritabanı ve worker ile uygulama",
    summary: "Web uygulaması, PostgreSQL ve arka plan worker'ını DeployVera'da birlikte çalıştırma: kopyalanabilir, adım adım örnek.",
    supported: ["Neler çalışır", [
      "Yönetilen PostgreSQL, arka plan worker'ı ve web uygulaması aynı hizmette birlikte çalışır. Panel Docker Compose çoklu servis dağıtımını varsayılan olarak çalıştırmaz; bunun yerine her servis ayrı bir uygulama olur.",
      "Fiyat ve kota için canlı paketlere bakın: https://deployvera.com/docker. Her paketin uygulama kotası canlı katalogda yazılıdır; web ve worker iki ayrı uygulama olduğundan en az 2 uygulama hakkı gerekir. Veritabanı ayrı kotadan sayılır.",
    ], [
      "Web uygulaması: internete açık uygulama (erişim modu \"İnternete açık\").",
      "Worker: ikinci bir uygulama, erişim modu \"Yalnız iç ağ\". Aynı hizmetteki uygulama ve veritabanlarından `http://dv-xxxx:PORT` biçimindeki iç adresle ulaşılır. Worker işini veritabanındaki tablodan aldığı için dışarıdan adrese ihtiyaç duymaz.",
      "Veritabanı: Veritabanları sayfasından oluşturulan yönetilen PostgreSQL; bağlantı adresi panelden kopyalanır.",
      "Ortam değişkenleri her uygulamada ayrı girilir; bu yüzden `DATABASE_URL` iki uygulamaya da eklenir.",
      "Loglar her uygulamanın kendi sayfasındaki Konteyner kaydı bölümünden okunur.",
    ]],
    repo: ["Depo: package.json", "Web ve worker tek depoda durur. Bu rehberdeki tüm dosyalar depo kökünde olmalıdır (package.json, Dockerfile, src/).", "Depo: src/db.js", "Bağlantı havuzu ve tablo tabanlı iş kuyruğunun şeması. İki uygulama da açılışta çağırır; tablo yoksa oluşturur.", "Depo: src/web.js", "Depo: src/worker.js"],
    database: ["1. Veritabanı oluşturun", [
      "Panelde Veritabanları sayfasını açın, motor olarak PostgreSQL seçip hizmetinize bağlı bir veritabanı oluşturun. Çalışır duruma gelince bağlantı adresini kopyalayın. Adres `postgres://kullanici:parola@dv-...` biçimindedir ve yalnızca aynı hizmetteki uygulamalardan erişilebilir.",
      "Bağlantı adresini depoya yazmayın; sonraki adımlarda uygulamaların ortam değişkeni olarak girin.",
    ]],
    web: ["2. Web uygulamasını yayınlayın", [
      "Yeni uygulama sihirbazında depoyu ve dalı seçin, derleme yöntemi olarak Dockerfile'ı seçin ve portu 3000 yapın. Erişim modu \"İnternete açık\" kalır.",
      "Gelişmiş ayarlardan `DATABASE_URL` ortam değişkenini ekleyin (1. adımda kopyaladığınız adres). Dockerfile içindeki varsayılan `APP_ROLE=web` olduğundan başka bir değişken gerekmez. Dağıtımı başlatın; yayına çıkınca web adresinde `/jobs` yolu boş bir liste döndürür.",
      "Dockerfile yerine Otomatik algıla (Railpack) yöntemini kullanacaksanız başlatma komutu olarak web uygulamasında `node src/web.js`, worker uygulamasında `node src/worker.js` girin; bu durumda Dockerfile ve `APP_ROLE` gerekmez.",
    ]],
    worker: ["3. Worker'ı ikinci uygulama olarak yayınlayın", [
      "Aynı depodan ikinci bir uygulama oluşturun (aynı hizmet, aynı dal). Derleme yöntemi Dockerfile, port 3000, erişim modu \"Yalnız iç ağ\" olsun. Ortam değişkenleri: aynı `DATABASE_URL` ve `APP_ROLE=worker`.",
      "Uygulama zaten oluşturulduysa erişim modunu uygulama detayındaki \"Dış erişimi kapat\" düğmesiyle değiştirebilirsiniz; bu işlem çalışan uygulamayı kısa süreliğine yeniden başlatır.",
      "Worker, işleri `jobs` tablosundan `FOR UPDATE SKIP LOCKED` ile alır. Aynı anda birden fazla worker kopyası çalışsa bile bir iş iki kez alınmaz. Kuyruk için ayrı bir ürün gerekmez.",
    ]],
    test: ["4. Deneyin ve logları okuyun", [
      "Web adresinize bir iş ekleyip işleri listeleyin. Birkaç saniye içinde durum `pending` yerine `done` olmalıdır.",
      "Logları her uygulamanın detay sayfasında okuyun: web uygulamasında `web listening`, worker uygulamasında `job 1 started` ve `job 1 done` satırları görünmelidir. Derleme hatasında ilgili uygulamanın derleme kaydına bakın; yaygın hatalar /docs/tr/build-errors makalesindedir.",
    ]],
    agent: ["Claude Code'dan \"yayına al\"", [
      "DeployVera MCP sunucusu bağlıysa (kurulum: /docs/tr/mcp) depoda aşağıdaki gibi bir istek verebilirsiniz.",
      "Ajan `create_project` ile her uygulamayı oluşturur (bu işlem her zaman tarayıcıda onayınızı ister), `set_env_vars` ile değişkenleri yazar, `deploy` ve `get_build` ile derlemeyi izler, `get_build_logs` ile logları okur. Veritabanını oluşturmak ve worker'ın erişim modunu \"Yalnız iç ağ\" yapmak panelde yapılır; ajan bu iki adımı üstlenmez.",
    ], PROMPT_TR],
    limits: ["Sınırlar", [
      "Panelde Docker Compose dosyası olduğu gibi çalıştırılmaz; her servis ayrı uygulamadır. Kısıtlı Compose desteği yalnızca sunucuda açıksa görünür (/docs/tr/compose-migration).",
      "Derleme dizini ve Dockerfile yolu ayarı sunucuda kapalı olabilir; bu yüzden örnekte tek bir kök Dockerfile ve `APP_ROLE` kullanılır. Alt dizin derlemesine güvenmeyin.",
      "Aynı depoyu iki uygulama olarak yayınlamak depoyu iki kez derler; kaynaklar hizmetteki tüm uygulamalar arasında paylaşılır.",
      "Örnekteki kuyruk bilerek basittir: çöken bir worker'ın `running` bıraktığı işleri bir zaman aşımıyla `pending`'e almak size aittir. Veritabanı yedekleri için /docs/tr/backups makalesine bakın.",
    ]],
    next: ["Sonraki adımlar", [
      "Paketler ve güncel fiyatlar: https://deployvera.com/docker. Kalıcılık ve veritabanı davranışı için /docs/tr/persistence ve /docs/tr/plans-and-databases makalelerine bakın.",
    ]],
  }),
  en: build({
    title: "App with a database and a worker",
    summary: "Run a web app, PostgreSQL and a background worker together on DeployVera: a copyable, step-by-step example.",
    supported: ["What works", [
      "A managed PostgreSQL database, a background worker and a web app run together in one service. By default the panel does not run Docker Compose multi-service deployments; each service becomes its own application instead.",
      "For prices and quotas see the live plans: https://deployvera.com/docker. Each plan lists its application slots in the live catalog; the web app and the worker are two applications, so you need at least 2 slots. The database counts against a separate quota.",
    ], [
      "Web app: a public application (access mode \"Public\").",
      "Worker: a second application with access mode \"Internal network only\". Applications and databases in the same service reach it at an internal address like `http://dv-xxxx:PORT`. The worker takes its work from a table in the database, so it needs no outside address.",
      "Database: managed PostgreSQL created on the Databases page; you copy its connection URL from the panel.",
      "Environment variables are set per application, so `DATABASE_URL` is added to both.",
      "Logs are read per application in the Container log section of its page.",
    ]],
    repo: ["Repository: package.json", "Web and worker live in one repository. Every file in this guide sits at the repository root (package.json, Dockerfile, src/).", "Repository: src/db.js", "The pool and the schema of the table-based job queue. Both applications call it on start-up and create the table if it is missing.", "Repository: src/web.js", "Repository: src/worker.js"],
    database: ["1. Create the database", [
      "Open the Databases page in the panel, choose PostgreSQL as the engine and create a database attached to your service. When it is running, copy its connection URL. It looks like `postgres://user:password@dv-...` and is an internal address that only applications in the same service can reach.",
      "Do not commit the URL. You enter it as an environment variable in the next steps.",
    ]],
    web: ["2. Deploy the web app", [
      "In the new application wizard choose the repository and branch, pick Dockerfile as the build method and set the port to 3000. The access mode stays \"Public\".",
      "Under advanced settings add the environment variable `DATABASE_URL` (the URL you copied in step 1). The Dockerfile defaults to `APP_ROLE=web`, so no other variable is needed. Start the deployment; once it is live, the `/jobs` path on the web address returns an empty list.",
      "If you prefer Detect automatically (Railpack) over the Dockerfile, enter `node src/web.js` as the start command of the web app and `node src/worker.js` for the worker; the Dockerfile and `APP_ROLE` are then not needed.",
    ]],
    worker: ["3. Deploy the worker as a second application", [
      "Create a second application from the same repository (same service, same branch). Use the Dockerfile build method, port 3000 and access mode \"Internal network only\". Environment variables: the same `DATABASE_URL` and `APP_ROLE=worker`.",
      "If the application already exists, switch the access mode with \"Disable public access\" on its detail page; this briefly restarts the running application.",
      "The worker takes jobs from the `jobs` table with `FOR UPDATE SKIP LOCKED`, so even several worker copies never take the same job twice. No separate queue product is needed.",
    ]],
    test: ["4. Try it and read the logs", [
      "Add a job on your web address and list the jobs. Within a few seconds the status should change from `pending` to `done`.",
      "Read the logs on each application's detail page: the web app shows `web listening`, the worker shows `job 1 started` and `job 1 done`. For a build error, check that application's build log; common errors are in /docs/en/build-errors.",
    ]],
    agent: ["\"Ship it\" from Claude Code", [
      "With the DeployVera MCP server connected (setup: /docs/en/mcp) you can give a request like the one below in the repository.",
      "The agent creates each application with `create_project` (which always asks for your approval in the browser), writes the variables with `set_env_vars`, follows the build with `deploy` and `get_build`, and reads logs with `get_build_logs`. Creating the database and setting the worker's access mode to \"Internal network only\" happen in the panel; the agent does not take those two steps.",
    ], PROMPT_EN],
    limits: ["Limits", [
      "The panel does not run a Docker Compose file as is; each service is a separate application. Restricted Compose support only appears when it is enabled on the server (/docs/en/compose-migration).",
      "The build directory and Dockerfile path setting may be disabled on the server, which is why the example uses one root Dockerfile and `APP_ROLE`. Do not rely on subdirectory builds.",
      "Deploying the same repository as two applications builds it twice; resources are shared across all applications in the service.",
      "The queue here is deliberately simple: moving jobs that a crashed worker left as `running` back to `pending` after a timeout is up to you. For database backups see /docs/en/backups.",
    ]],
    next: ["Next steps", [
      "Plans and current prices: https://deployvera.com/docker. For persistence and database behaviour see /docs/en/persistence and /docs/en/plans-and-databases.",
    ]],
  }),
  de: build({
    title: "App mit Datenbank und Worker",
    summary: "Web-App, PostgreSQL und Hintergrund-Worker gemeinsam auf DeployVera betreiben: ein kopierbares Beispiel Schritt für Schritt.",
    supported: ["Was funktioniert", [
      "Eine verwaltete PostgreSQL-Datenbank, ein Hintergrund-Worker und eine Web-App laufen zusammen in einem Dienst. Das Panel führt standardmäßig keine Docker-Compose-Mehrdienst-Deployments aus; jeder Dienst wird stattdessen eine eigene Anwendung.",
      "Preise und Kontingente stehen in den Live-Tarifen: https://deployvera.com/docker. Die Anwendungsplätze jedes Tarifs stehen im Live-Katalog; Web-App und Worker sind zwei Anwendungen, Sie brauchen also mindestens 2 Plätze. Die Datenbank zählt zu einem eigenen Kontingent.",
    ], [
      "Web-App: öffentliche Anwendung (Zugriffsmodus \"Öffentlich\").",
      "Worker: zweite Anwendung mit Zugriffsmodus \"Nur internes Netzwerk\". Anwendungen und Datenbanken im selben Dienst erreichen sie über eine interne Adresse wie `http://dv-xxxx:PORT`. Der Worker holt seine Arbeit aus einer Tabelle der Datenbank und braucht keine externe Adresse.",
      "Datenbank: verwaltetes PostgreSQL, erstellt auf der Seite Datenbanken; die Verbindungs-URL kopieren Sie im Panel.",
      "Umgebungsvariablen werden pro Anwendung gesetzt; `DATABASE_URL` kommt also in beide.",
      "Logs lesen Sie pro Anwendung im Bereich Container-Logbuch ihrer Seite.",
    ]],
    repo: ["Repository: package.json", "Web und Worker liegen in einem Repository. Alle Dateien dieser Anleitung liegen im Repository-Stamm (package.json, Dockerfile, src/).", "Repository: src/db.js", "Verbindungspool und Schema der tabellenbasierten Job-Queue. Beide Anwendungen rufen es beim Start auf und legen die Tabelle bei Bedarf an.", "Repository: src/web.js", "Repository: src/worker.js"],
    database: ["1. Datenbank erstellen", [
      "Öffnen Sie im Panel die Seite Datenbanken, wählen Sie PostgreSQL und erstellen Sie eine Datenbank für Ihren Dienst. Läuft sie, kopieren Sie die Verbindungs-URL. Sie sieht aus wie `postgres://user:password@dv-...` und ist eine interne Adresse, die nur Anwendungen im selben Dienst erreichen.",
      "Committen Sie die URL nicht; Sie tragen sie in den nächsten Schritten als Umgebungsvariable ein.",
    ]],
    web: ["2. Web-App bereitstellen", [
      "Wählen Sie im Assistenten für neue Anwendungen Repository und Branch, als Build-Methode Dockerfile und Port 3000. Der Zugriffsmodus bleibt \"Öffentlich\".",
      "Fügen Sie unter den erweiterten Einstellungen die Umgebungsvariable `DATABASE_URL` hinzu (die URL aus Schritt 1). Das Dockerfile nutzt standardmäßig `APP_ROLE=web`, weitere Variablen sind nicht nötig. Starten Sie das Deployment; danach liefert `/jobs` unter der Web-Adresse eine leere Liste.",
      "Statt Dockerfile können Sie Automatisch erkennen (Railpack) nutzen: Startbefehl `node src/web.js` für die Web-App und `node src/worker.js` für den Worker; Dockerfile und `APP_ROLE` entfallen dann.",
    ]],
    worker: ["3. Worker als zweite Anwendung bereitstellen", [
      "Erstellen Sie aus demselben Repository eine zweite Anwendung (gleicher Dienst, gleicher Branch): Build-Methode Dockerfile, Port 3000, Zugriffsmodus \"Nur internes Netzwerk\". Umgebungsvariablen: dieselbe `DATABASE_URL` und `APP_ROLE=worker`.",
      "Existiert die Anwendung schon, ändern Sie den Zugriffsmodus auf ihrer Detailseite mit \"Öffentlichen Zugriff deaktivieren\"; die laufende Anwendung wird dabei kurz neu gestartet.",
      "Der Worker holt Jobs mit `FOR UPDATE SKIP LOCKED` aus der Tabelle `jobs`; auch mehrere Worker-Kopien nehmen denselben Job nie doppelt. Ein eigenes Queue-Produkt ist nicht nötig.",
    ]],
    test: ["4. Ausprobieren und Logs lesen", [
      "Legen Sie über Ihre Web-Adresse einen Job an und listen Sie die Jobs auf. Nach wenigen Sekunden sollte der Status von `pending` auf `done` wechseln.",
      "Lesen Sie die Logs auf der Detailseite jeder Anwendung: Die Web-App zeigt `web listening`, der Worker `job 1 started` und `job 1 done`. Bei Build-Fehlern sehen Sie in das Build-Protokoll der jeweiligen Anwendung.",
    ]],
    agent: ["\"Bring es live\" aus Claude Code", [
      "Ist der DeployVera-MCP-Server verbunden (Einrichtung: /docs/de/mcp), können Sie im Repository eine Anweisung wie die folgende geben.",
      "Der Agent legt jede Anwendung mit `create_project` an (das braucht immer Ihre Freigabe im Browser), schreibt Variablen mit `set_env_vars`, verfolgt den Build mit `deploy` und `get_build` und liest Logs mit `get_build_logs`. Die Datenbank anzulegen und den Zugriffsmodus des Workers auf \"Nur internes Netzwerk\" zu setzen, geschieht im Panel; diese beiden Schritte übernimmt der Agent nicht.",
    ], PROMPT_DE],
    limits: ["Grenzen", [
      "Das Panel führt eine Docker-Compose-Datei nicht unverändert aus; jeder Dienst ist eine eigene Anwendung.",
      "Build-Verzeichnis und Dockerfile-Pfad können auf dem Server deaktiviert sein; deshalb nutzt das Beispiel ein einziges Dockerfile im Stamm und `APP_ROLE`. Verlassen Sie sich nicht auf Unterverzeichnis-Builds.",
      "Dasselbe Repository als zwei Anwendungen zu betreiben, baut es zweimal; die Ressourcen werden von allen Anwendungen des Dienstes geteilt.",
      "Die Queue ist bewusst einfach: Jobs, die ein abgestürzter Worker auf `running` hinterlässt, müssen Sie selbst per Timeout zurück auf `pending` setzen.",
    ]],
    next: ["Nächste Schritte", [
      "Tarife und aktuelle Preise: https://deployvera.com/docker.",
    ]],
  }),
  fr: build({
    title: "Application avec base de données et worker",
    summary: "Exécuter ensemble une application web, PostgreSQL et un worker en arrière-plan sur DeployVera : un exemple copiable, pas à pas.",
    supported: ["Ce qui fonctionne", [
      "Une base PostgreSQL gérée, un worker en arrière-plan et une application web tournent ensemble dans un même service. Par défaut, le panneau n'exécute pas les déploiements Docker Compose multi-services ; chaque service devient une application distincte.",
      "Pour les prix et quotas, voir les offres en direct : https://deployvera.com/docker. Les emplacements d'application de chaque offre figurent dans le catalogue en direct ; l'application web et le worker sont deux applications, il en faut donc au moins 2. La base de données compte dans un quota séparé.",
    ], [
      "Application web : application publique (mode d'accès « Public »).",
      "Worker : seconde application en mode d'accès « Réseau interne uniquement ». Les applications et bases du même service l'atteignent par une adresse interne du type `http://dv-xxxx:PORT`. Le worker prend son travail dans une table de la base et n'a pas besoin d'adresse externe.",
      "Base de données : PostgreSQL géré, créé dans la page Bases de données ; vous copiez son URL de connexion depuis le panneau.",
      "Les variables d'environnement se définissent par application : `DATABASE_URL` est donc ajoutée aux deux.",
      "Les journaux se lisent par application, dans la section Registre des conteneurs de sa page.",
    ]],
    repo: ["Dépôt : package.json", "L'application web et le worker sont dans un seul dépôt. Tous les fichiers de ce guide se trouvent à la racine du dépôt (package.json, Dockerfile, src/).", "Dépôt : src/db.js", "Le pool de connexions et le schéma de la file de tâches basée sur une table. Les deux applications l'appellent au démarrage et créent la table si elle manque.", "Dépôt : src/web.js", "Dépôt : src/worker.js"],
    database: ["1. Créer la base de données", [
      "Ouvrez la page Bases de données du panneau, choisissez PostgreSQL et créez une base rattachée à votre service. Une fois en marche, copiez son URL de connexion. Elle ressemble à `postgres://user:password@dv-...` et c'est une adresse interne, accessible seulement aux applications du même service.",
      "Ne versionnez pas cette URL ; vous la saisirez comme variable d'environnement aux étapes suivantes.",
    ]],
    web: ["2. Déployer l'application web", [
      "Dans l'assistant de nouvelle application, choisissez le dépôt et la branche, la méthode de build Dockerfile et le port 3000. Le mode d'accès reste « Public ».",
      "Dans les paramètres avancés, ajoutez la variable `DATABASE_URL` (l'URL copiée à l'étape 1). Le Dockerfile utilise `APP_ROLE=web` par défaut, aucune autre variable n'est nécessaire. Lancez le déploiement ; une fois en ligne, `/jobs` sur l'adresse web renvoie une liste vide.",
      "Pour utiliser Détection automatique (Railpack) à la place du Dockerfile, saisissez comme commande de démarrage `node src/web.js` pour l'application web et `node src/worker.js` pour le worker ; le Dockerfile et `APP_ROLE` ne sont alors plus nécessaires.",
    ]],
    worker: ["3. Déployer le worker comme seconde application", [
      "Créez une seconde application depuis le même dépôt (même service, même branche) : méthode Dockerfile, port 3000, mode d'accès « Réseau interne uniquement ». Variables : la même `DATABASE_URL` et `APP_ROLE=worker`.",
      "Si l'application existe déjà, changez le mode d'accès avec « Désactiver l'accès public » sur sa page de détail ; l'application en cours redémarre brièvement.",
      "Le worker prend les tâches dans la table `jobs` avec `FOR UPDATE SKIP LOCKED` : même avec plusieurs copies, une tâche n'est jamais prise deux fois. Aucun produit de file séparé n'est nécessaire.",
    ]],
    test: ["4. Essayer et lire les journaux", [
      "Ajoutez une tâche via votre adresse web puis listez-les. En quelques secondes, le statut doit passer de `pending` à `done`.",
      "Lisez les journaux sur la page de détail de chaque application : l'application web affiche `web listening`, le worker `job 1 started` et `job 1 done`. En cas d'erreur de build, consultez le journal de build de l'application concernée.",
    ]],
    agent: ["« Mets en ligne » depuis Claude Code", [
      "Si le serveur MCP DeployVera est connecté (installation : /docs/fr/mcp), vous pouvez donner une demande comme celle ci-dessous dans le dépôt.",
      "L'agent crée chaque application avec `create_project` (qui demande toujours votre approbation dans le navigateur), écrit les variables avec `set_env_vars`, suit le build avec `deploy` et `get_build`, et lit les journaux avec `get_build_logs`. Créer la base et passer le worker en « Réseau interne uniquement » se fait dans le panneau ; l'agent ne prend pas en charge ces deux étapes.",
    ], PROMPT_FR],
    limits: ["Limites", [
      "Le panneau n'exécute pas un fichier Docker Compose tel quel ; chaque service est une application distincte.",
      "Le réglage du répertoire de build et du chemin du Dockerfile peut être désactivé sur le serveur ; l'exemple utilise donc un seul Dockerfile à la racine et `APP_ROLE`. Ne comptez pas sur les builds en sous-répertoire.",
      "Déployer le même dépôt en deux applications le construit deux fois ; les ressources sont partagées entre toutes les applications du service.",
      "La file est volontairement simple : remettre à `pending`, après un délai, les tâches laissées à `running` par un worker planté relève de vous.",
    ]],
    next: ["Étapes suivantes", [
      "Offres et prix actuels : https://deployvera.com/docker.",
    ]],
  }),
  zh: build({
    title: "带数据库和 worker 的应用",
    summary: "在 DeployVera 上同时运行 Web 应用、PostgreSQL 和后台 worker：可复制的分步示例。",
    supported: ["支持什么", [
      "托管 PostgreSQL、后台 worker 和 Web 应用可以在同一个服务中一起运行。面板默认不运行 Docker Compose 多服务部署，每个服务都是一个独立的应用。",
      "价格和配额请查看实时套餐：https://deployvera.com/docker。每个套餐的应用名额见实时目录；Web 应用和 worker 是两个应用，因此至少需要 2 个名额。数据库计入单独的配额。",
    ], [
      "Web 应用：对外公开的应用（访问模式“公开”）。",
      "Worker：第二个应用，访问模式为“仅内部网络”。同一服务中的应用和数据库可通过 `http://dv-xxxx:PORT` 这样的内部地址访问它。Worker 从数据库的表中领取任务，因此不需要外部地址。",
      "数据库：在“数据库”页面创建托管 PostgreSQL，并在面板中复制其连接地址。",
      "环境变量按应用分别设置，所以 `DATABASE_URL` 要加到两个应用中。",
      "日志在各应用页面的“容器日志”部分分别查看。",
    ]],
    repo: ["仓库：package.json", "Web 和 worker 放在同一个仓库中。本指南中的所有文件都位于仓库根目录（package.json、Dockerfile、src/）。", "仓库：src/db.js", "连接池以及基于数据表的任务队列结构。两个应用启动时都会调用它，表不存在时自动创建。", "仓库：src/web.js", "仓库：src/worker.js"],
    database: ["1. 创建数据库", [
      "在面板中打开“数据库”页面，选择 PostgreSQL，并为你的服务创建数据库。运行后复制连接地址。地址形如 `postgres://user:password@dv-...`，是内部地址，只有同一服务中的应用才能访问。",
      "不要把该地址提交到仓库；在后续步骤中把它作为环境变量填写。",
    ]],
    web: ["2. 部署 Web 应用", [
      "在新建应用向导中选择仓库和分支，构建方式选 Dockerfile，端口填 3000，访问模式保持“公开”。",
      "在高级设置中添加环境变量 `DATABASE_URL`（第 1 步复制的地址）。Dockerfile 默认 `APP_ROLE=web`，无需其他变量。启动部署；上线后访问 Web 地址的 `/jobs` 会返回空列表。",
      "如果想用“自动检测（Railpack）”代替 Dockerfile，请把 Web 应用的启动命令填为 `node src/web.js`，worker 填为 `node src/worker.js`；这时不再需要 Dockerfile 和 `APP_ROLE`。",
    ]],
    worker: ["3. 把 worker 部署为第二个应用", [
      "用同一个仓库创建第二个应用（同一服务、同一分支）：构建方式 Dockerfile，端口 3000，访问模式“仅内部网络”。环境变量：相同的 `DATABASE_URL` 和 `APP_ROLE=worker`。",
      "如果应用已存在，可在其详情页用“关闭公开访问”切换访问模式；该操作会让运行中的应用短暂重启。",
      "Worker 通过 `FOR UPDATE SKIP LOCKED` 从 `jobs` 表领取任务，即使同时运行多个 worker 副本，同一任务也不会被领取两次。无需单独的队列产品。",
    ]],
    test: ["4. 试用并查看日志", [
      "通过你的 Web 地址添加一个任务并列出任务。几秒内状态应从 `pending` 变为 `done`。",
      "在各应用的详情页查看日志：Web 应用显示 `web listening`，worker 显示 `job 1 started` 和 `job 1 done`。构建出错时请查看对应应用的构建日志。",
    ]],
    agent: ["在 Claude Code 中“上线”", [
      "连接 DeployVera MCP 服务器后（安装说明：/docs/zh/mcp），可在仓库中发出类似下面的请求。",
      "智能体会用 `create_project` 创建每个应用（该操作总是需要你在浏览器中批准），用 `set_env_vars` 写入变量，用 `deploy` 和 `get_build` 跟踪构建，并用 `get_build_logs` 读取日志。创建数据库以及把 worker 的访问模式设为“仅内部网络”需要在面板中完成，智能体不会代办这两步。",
    ], PROMPT_ZH],
    limits: ["限制", [
      "面板不会原样运行 Docker Compose 文件；每个服务都是单独的应用。",
      "服务器上可能关闭了构建目录和 Dockerfile 路径设置，因此示例使用根目录的单个 Dockerfile 和 `APP_ROLE`。请不要依赖子目录构建。",
      "把同一仓库部署为两个应用会构建两次；资源由服务内所有应用共享。",
      "这里的队列刻意保持简单：worker 崩溃后停留在 `running` 的任务，需要你自行加超时把它们改回 `pending`。",
    ]],
    next: ["后续步骤", [
      "套餐和当前价格：https://deployvera.com/docker。",
    ]],
  }),
};

// The database + worker guide lives in its own file (shared code blocks, five locales); tr/en list it after the Compose guide.
for (const lang of ["tr", "en"] as const) {
  const at = documentation[lang].findIndex((page) => page.slug === "compose-migration");
  documentation[lang].splice(at + 1, 0, databaseWorkerDocs[lang]);
}

export function articleMarkdown(lang: string, page: DocPage) {
  return `# ${page.title}\n\n${page.summary}\n\nLast reviewed: ${VERIFIED_AT}\n\n` + page.sections.map(section => `## ${section.title}\n\n${section.body.join("\n\n")}${section.items ? "\n\n"+section.items.map(item=>"- "+item).join("\n") : ""}${section.code ? "\n\n```\n"+section.code+"\n```" : ""}`).join("\n\n") + "\n\nSources: https://api.deployvera.com/api/plans · https://deployvera.com/docker · https://deployvera.com/help\n";
}

// Error tracking guide (five locales); tr/en list it after the database + worker guide.
export const ERROR_TRACKING_SLUG = "error-tracking";

type ErrorTrackingCopy = { title: string; summary: string; what: [string, string[]]; who: [string, string[]]; setup: [string, string[], string]; limits: [string, string[]] };

const SNIPPET = `npm install @sentry/node

import * as Sentry from "@sentry/node";
Sentry.init({ dsn: process.env.SENTRY_DSN });`;

const buildErrorTrackingDoc = (c: ErrorTrackingCopy): DocPage => ({
  slug: ERROR_TRACKING_SLUG,
  title: c.title,
  summary: c.summary,
  sections: [
    { id: "what", title: c.what[0], body: c.what[1] },
    { id: "who", title: c.who[0], body: c.who[1] },
    { id: "setup", title: c.setup[0], body: c.setup[1], code: c.setup[2] },
    { id: "limits", title: c.limits[0], body: c.limits[1] },
  ],
});

export const errorTrackingDocs: Record<"tr" | "en" | "de" | "fr" | "zh", DocPage> = {
  tr: buildErrorTrackingDoc({
    title: "Hata takibi",
    summary: "Uygulamanızdaki çalışma zamanı hatalarını panelden izleyin: hizmet başına tek tıkla açılır, Sentry SDK ile uyumludur.",
    what: ["Ne yapar", [
      "Hata takibi, uygulamanızın gönderdiği hataları toplar, benzerlerini gruplar ve panelde listeler. Her hata için yığın izi, ortam ve sürüm bilgisi görünür; hatayı çözüldü olarak işaretleyebilir ya da yoksayabilirsiniz.",
      "Daha önce görülmemiş bir hata türü ortaya çıktığında hizmet sahibine e-posta gider. Aynı hata için e-posta sıklığı sınırlıdır.",
      "Ayrı bir hesap açmanız gerekmez; her şey DeployVera panelinden yönetilir.",
    ]],
    who: ["Kimler kullanabilir", [
      "Hata takibi hizmet başına açılır (Hizmet sayfası, Hata takibi bölümü) ve konteyner hizmetleri içindir.",
      "Ücretli paketlerde kullanılabilir. Kısıtlı ücretsiz pakette kapalıdır; ücretli paket sona ererse veya ücretsiz pakete dönerseniz olay alımı durur.",
    ]],
    setup: ["Kurulum", [
      "Hata takibini açınca bu hizmet için bir DSN oluşturulur. Uygulamanıza bir Sentry SDK'sı ekleyin ve DSN'yi kodda değil, SENTRY_DSN ortam değişkeninde tutun. Node.js, Python, PHP ve tarayıcı JavaScript örnekleri panelde hazırdır.",
    ], SNIPPET],
    limits: ["Sınırlar", [
      "Olaylar için pakete bağlı bir hız sınırı vardır; geçerli sınır ve saklama süresi panelde, hata takibi kartında yazar.",
      "Hata takibini kapatırsanız toplanan tüm hata kayıtları silinir ve DSN geçersiz olur.",
      "Bu özellik uygulamanızın hatalarını toplar; SLA ya da kesinti bildirimi (uptime izleme) yerine geçmez.",
    ]],
  }),
  en: buildErrorTrackingDoc({
    title: "Error tracking",
    summary: "See runtime errors from your app in the panel: turned on per service in one click, compatible with the Sentry SDK.",
    what: ["What it does", [
      "Error tracking collects the errors your application reports, groups similar ones and lists them in the panel. Each error shows its stack trace, environment and release; you can mark it resolved or ignore it.",
      "When an error type that has not been seen before appears, the service owner gets an e-mail. E-mail frequency per error is limited.",
      "You do not need a separate account; everything is managed from the DeployVera panel.",
    ]],
    who: ["Who can use it", [
      "Error tracking is turned on per service (service page, Error tracking section) and is for container services.",
      "It is available on paid plans. It is off on the restricted free plan; if a paid plan ends or you move to the free plan, event intake stops.",
    ]],
    setup: ["Setup", [
      "Turning it on creates a DSN for this service. Add a Sentry SDK to your application and keep the DSN in the SENTRY_DSN environment variable, not in code. Ready-made Node.js, Python, PHP and browser JavaScript examples are in the panel.",
    ], SNIPPET],
    limits: ["Limits", [
      "Events are rate-limited depending on the plan; the current limit and the retention period are shown on the error tracking card in the panel.",
      "Turning error tracking off deletes all collected error records and invalidates the DSN.",
      "It collects your application's errors; it is not an SLA and does not replace uptime monitoring.",
    ]],
  }),
  de: buildErrorTrackingDoc({
    title: "Fehlerverfolgung",
    summary: "Laufzeitfehler Ihrer App im Panel sehen: pro Dienst mit einem Klick aktiviert, kompatibel mit dem Sentry-SDK.",
    what: ["Was sie leistet", [
      "Die Fehlerverfolgung sammelt die Fehler, die Ihre Anwendung meldet, gruppiert ähnliche und listet sie im Panel auf. Zu jedem Fehler sehen Sie Stacktrace, Umgebung und Release; Sie können ihn als gelöst markieren oder ignorieren.",
      "Tritt eine bisher unbekannte Fehlerart auf, erhält der Dienstinhaber eine E-Mail. Die E-Mail-Häufigkeit pro Fehler ist begrenzt.",
      "Ein separates Konto ist nicht nötig; alles wird im DeployVera-Panel verwaltet.",
    ]],
    who: ["Wer sie nutzen kann", [
      "Die Fehlerverfolgung wird pro Dienst aktiviert (Dienstseite, Abschnitt Fehlerverfolgung) und gilt für Container-Dienste.",
      "Sie ist in bezahlten Tarifen verfügbar. Im eingeschränkten kostenlosen Tarif ist sie aus; endet ein bezahlter Tarif oder wechseln Sie in den kostenlosen Tarif, stoppt die Ereigniserfassung.",
    ]],
    setup: ["Einrichtung", [
      "Beim Aktivieren wird ein DSN für diesen Dienst erstellt. Fügen Sie Ihrer Anwendung ein Sentry-SDK hinzu und halten Sie den DSN in der Umgebungsvariable SENTRY_DSN, nicht im Code. Fertige Beispiele für Node.js, Python, PHP und Browser-JavaScript finden Sie im Panel.",
    ], SNIPPET],
    limits: ["Grenzen", [
      "Ereignisse unterliegen einem tarifabhängigen Ratenlimit; das aktuelle Limit und die Aufbewahrungsdauer stehen auf der Karte zur Fehlerverfolgung im Panel.",
      "Beim Deaktivieren werden alle erfassten Fehler gelöscht und der DSN wird ungültig.",
      "Sie erfasst die Fehler Ihrer Anwendung; sie ist keine SLA und ersetzt kein Uptime-Monitoring.",
    ]],
  }),
  fr: buildErrorTrackingDoc({
    title: "Suivi des erreurs",
    summary: "Consultez les erreurs d'exécution de votre app dans le panel : activé par service en un clic, compatible avec le SDK Sentry.",
    what: ["Ce que ça fait", [
      "Le suivi des erreurs collecte les erreurs que votre application signale, regroupe les similaires et les liste dans le panel. Chaque erreur affiche sa pile d'appels, son environnement et sa version ; vous pouvez la marquer comme résolue ou l'ignorer.",
      "Lorsqu'un type d'erreur encore jamais vu apparaît, le propriétaire du service reçoit un e-mail. La fréquence des e-mails par erreur est limitée.",
      "Aucun compte séparé n'est nécessaire ; tout se gère depuis le panel DeployVera.",
    ]],
    who: ["Qui peut l'utiliser", [
      "Le suivi des erreurs s'active par service (page du service, section Suivi des erreurs) et concerne les services de conteneurs.",
      "Il est disponible sur les offres payantes. Il est désactivé sur l'offre gratuite restreinte ; si une offre payante prend fin ou si vous passez à l'offre gratuite, la réception des événements s'arrête.",
    ]],
    setup: ["Installation", [
      "L'activation crée un DSN pour ce service. Ajoutez un SDK Sentry à votre application et gardez le DSN dans la variable d'environnement SENTRY_DSN, pas dans le code. Des exemples prêts à l'emploi pour Node.js, Python, PHP et JavaScript navigateur sont dans le panel.",
    ], SNIPPET],
    limits: ["Limites", [
      "Les événements sont soumis à une limite de débit selon l'offre ; la limite actuelle et la durée de conservation figurent sur la carte de suivi des erreurs du panel.",
      "La désactivation supprime toutes les erreurs collectées et invalide le DSN.",
      "Il collecte les erreurs de votre application ; ce n'est pas un SLA et cela ne remplace pas une surveillance de disponibilité.",
    ]],
  }),
  zh: buildErrorTrackingDoc({
    title: "错误追踪",
    summary: "在面板中查看应用的运行时错误：按服务一键开启，兼容 Sentry SDK。",
    what: ["功能", [
      "错误追踪会收集应用上报的错误，把相似的错误归并，并在面板中列出。每个错误都可查看堆栈跟踪、环境和版本；您可以将其标记为已解决或忽略。",
      "出现此前从未见过的错误类型时，服务所有者会收到电子邮件。针对同一错误的邮件频率有限制。",
      "无需另开账号；一切都在 DeployVera 面板中管理。",
    ]],
    who: ["适用对象", [
      "错误追踪按服务开启（服务页面的“错误追踪”部分），适用于容器服务。",
      "付费套餐可用。受限的免费套餐不提供；付费套餐结束或改用免费套餐后，事件接收会停止。",
    ]],
    setup: ["接入", [
      "开启后会为该服务创建 DSN。请在应用中加入 Sentry SDK，并把 DSN 放在 SENTRY_DSN 环境变量中，不要写进代码。面板中提供 Node.js、Python、PHP 和浏览器 JavaScript 的现成示例。",
    ], SNIPPET],
    limits: ["限制", [
      "事件有按套餐而定的速率限制；当前限制和保留时间显示在面板的错误追踪卡片上。",
      "关闭错误追踪会删除所有已收集的错误记录，并使 DSN 失效。",
      "它收集的是应用自身的错误；不是 SLA，也不能替代可用性监控。",
    ]],
  }),
};
for (const lang of ["tr", "en"] as const) {
  const at = documentation[lang].findIndex((page) => page.slug === "database-and-worker");
  documentation[lang].splice(at + 1, 0, errorTrackingDocs[lang]);
}
