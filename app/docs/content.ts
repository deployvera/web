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
          "id": "scope",
          "title": "Ücretin kapsamı",
          "body": [
            "Web uygulaması veya HTTP API, hizmetinizin uygulama kotasını ve ortak CPU/RAM/disk havuzunu kullanır. API barındırma için ayrı bir ürün almanız gerekmez.",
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
          ]
        }
      ]
    },
    {
      "slug": "quickstart",
      "summary": "Git deposundan çalışan bir API veya web uygulamasına.",
      "sections": [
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
          "body": [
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
          ],
          "code": "// next.config.ts\nexport default { output: 'standalone' };\n\n// Ortam değişkenleri\n// PORT=3000\n// HOSTNAME=0.0.0.0"
        },
        {
          "id": "node-version",
          "title": "Node.js sürüm uyumsuzluğu",
          "body": [
            "Günlükte görünümü: `Unsupported engine`, `EBADENGINE` veya `Node.js v22.11.0 is not supported`.",
          ],
          "items": [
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
      "sections": [
        {
          "id": "plans",
          "title": "Kaynaklar hizmet içinde paylaşılır",
          "body": [
            "Aynı hizmetteki uygulamalar ve bağlı yönetilen veritabanları ortak CPU/RAM/disk sınırını paylaşır. Her uygulamaya ayrı ayrı paket kadar kaynak ayrıldığını varsaymayın.",
          ]
        },
        {
          "id": "setup-packages",
          "title": "İsteğe bağlı kurulum paketleri",
          "body": [
            "Hızlı Kurulum (49 USD / 49 EUR / 1.799 TRY, 2 iş günü): Git deposu, Dockerfile veya otomatik algılama, alan adı ve SSL, ortam değişkenleri, bir veritabanı bağlantısı ve canlı kontrol ile tek uygulama. Taşıma (149 USD / 149 EUR / 5.490 TRY, 5 iş günü): Heroku, Vercel, bir VPS veya Compose projesinden en fazla 3 uygulama ve 1 veritabanı. Ajans Başlangıç (390 USD / 390 EUR / 14.490 TRY, 10 iş günü): en fazla 10 müşteri projesi ve bir onboarding çalıştayı.",
          ]
        },
        {
          "id": "postgres",
          "title": "Yönetilen PostgreSQL",
          "body": [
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
      "sections": [
        {
          "id": "fit",
          "title": "Kapsam",
          "body": [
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
          ]
        }
      ]
    },
    {
      "slug": "ai-reference",
      "title": "AI asistanları için referans",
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
          "body": [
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
          "id": "scope",
          "title": "What the service price covers",
          "body": [
            "A web application or HTTP API uses an application slot and the service’s shared CPU, RAM and disk pool. API hosting does not require a separate product.",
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
          "body": [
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
          ],
          "code": "// next.config.ts\nexport default { output: 'standalone' };\n\n// Environment variables\n// PORT=3000\n// HOSTNAME=0.0.0.0"
        },
        {
          "id": "node-version",
          "title": "Node.js version mismatch",
          "body": [
            "In the log: `Unsupported engine`, `EBADENGINE` or `Node.js v22.11.0 is not supported`.",
          ],
          "items": [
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
      "sections": [
        {
          "id": "plans",
          "title": "Service resources are shared",
          "body": [
            "Applications and attached managed databases share the service’s CPU, RAM and disk limits. Do not assume each application receives the whole plan’s resources independently.",
          ]
        },
        {
          "id": "setup-packages",
          "title": "Optional setup packages",
          "body": [
            "Setup packages are optional, one-time services. You can always set up your applications yourself at no charge. Prices are fixed per currency (USD / EUR / TRY) and are not converted.",
            "Quick setup (49 USD / 49 EUR / 1,799 TRY, 2 business days): one app with a Git repository, Dockerfile or automatic detection, domain and SSL, environment variables, one database connection and a live check. Migration (149 USD / 149 EUR / 5,490 TRY, 5 business days): up to 3 apps and 1 database moved from Heroku, Vercel, a VPS or a Compose project. Agency starter (390 USD / 390 EUR / 14,490 TRY, 10 business days): up to 10 client projects plus an onboarding workshop.",
          ]
        },
        {
          "id": "postgres",
          "title": "Managed PostgreSQL",
          "body": [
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
          ]
        }
      ]
    },
    {
      "slug": "ai-reference",
      "title": "Reference for AI assistants",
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
          ]
        }
      ]
    }
  ]
};

export function articleMarkdown(lang: string, page: DocPage) {
  return `# ${page.title}\n\n${page.summary}\n\nLast reviewed: ${VERIFIED_AT}\n\n` + page.sections.map(section => `## ${section.title}\n\n${section.body.join("\n\n")}${section.items ? "\n\n"+section.items.map(item=>"- "+item).join("\n") : ""}${section.code ? "\n\n```\n"+section.code+"\n```" : ""}`).join("\n\n") + "\n\nSources: https://api.deployvera.com/api/plans · https://deployvera.com/docker · https://deployvera.com/help\n";
}
