import { platformFacts } from "../docs/facts";
import type { ComposeCopyLang } from "./compose-check-copy";

/**
 * Server-rendered explanation below the tool (tr + en; other site languages use
 * en, like the tool). Every statement is backed by the analyser in
 * compose-analysis.ts (rules) or by docs/facts.ts (why Compose is not run as-is);
 * the example result was produced by running analyzeCompose on the example.
 */
export interface ComposeFaq {
  readonly question: string;
  readonly answer: string;
}

interface ExplainerCopy {
  readonly checkedTitle: string;
  readonly checkedIntro: string;
  readonly checked: readonly string[];
  readonly exampleTitle: string;
  readonly exampleIntro: string;
  readonly exampleInputLabel: string;
  readonly exampleOutputLabel: string;
  readonly exampleOutput: readonly string[];
  readonly whyTitle: string;
  readonly whyBody: string;
  readonly whyAlternative: string;
  readonly faqTitle: string;
  readonly faq: readonly ComposeFaq[];
  readonly linksTitle: string;
  readonly docsLink: string;
  readonly hostingLink: string;
  readonly breadcrumbHome: string;
  readonly breadcrumbTools: string;
  readonly applicationName: string;
  readonly applicationDescription: string;
}

export const EXAMPLE_INPUT = `services:
  web:
    build: .
    ports:
      - "3000:3000"
    environment:
      DATABASE_URL: postgres://app:password@db:5432/app
  db:
    image: postgres:16
  worker:
    build: ./worker
    privileged: true
`;

export const explainerCopy: Record<ComposeCopyLang, ExplainerCopy> = {
  en: {
    checkedTitle: "What the check looks at",
    checkedIntro: "The analysis is a static read of your file in the browser. It does not build, start or contact anything. It looks at:",
    checked: [
      "Service type: a service with `build:` becomes an application; `postgres`, `mysql`, `mongo` and `redis` images become managed databases; any other image is flagged.",
      "Settings that cannot be carried over: `privileged`, host networking, host namespaces, extra Linux capabilities, devices, the Docker socket and unconfined security options.",
      "Volumes and data: host folder mounts are not supported, and data in named volumes does not move with the project.",
      "Ports: an application listens on one port; several published ports are flagged.",
      "Wiring: environment variables that use another service's name as the host, `depends_on`, `env_file`, `healthcheck` and `restart`.",
      "Features it cannot resolve: `extends`, `include`, `configs` and `secrets`.",
    ],
    exampleTitle: "Example input and result",
    exampleIntro: "Pasting this file shows three services.",
    exampleInputLabel: "docker-compose.yml",
    exampleOutputLabel: "Result",
    exampleOutput: [
      "web: application, port 3000. Its DATABASE_URL uses the service name db; you replace it with the internal address the panel shows.",
      "db: managed PostgreSQL. Its data does not move; dump and import it.",
      "worker: application, blocked. `privileged: true` is not supported, and its build context is not at the repository root.",
    ],
    whyTitle: "Why Compose is not run as it is",
    whyBody: platformFacts.dockerCompose.reason,
    whyAlternative: "Instead, split the file into separate applications and managed databases inside one service; the migration guide describes each step.",
    faqTitle: "Frequently asked questions",
    faq: [
      { question: "Is my docker-compose.yml uploaded anywhere?", answer: "No. The file is analysed in your browser. Nothing is uploaded, stored or sent to a server, so you can paste a real file." },
      { question: "Will my docker-compose.yml run on DeployVera as written?", answer: "No. DeployVera does not run Compose files as they are. The check shows how to split yours into applications and managed databases." },
      { question: "Which databases become managed databases?", answer: "Services using a PostgreSQL, MySQL, MongoDB or Redis image. Redis data is not guaranteed to persist to disk." },
      { question: "What does a blocker mean?", answer: "A blocker is a setting that cannot be carried over, such as privileged mode, host networking or a host folder mount. Remove it or redesign that part before you move the service." },
      { question: "Does \"No blockers found\" mean the project will deploy?", answer: "No. It is a static check. It does not build the image, test the ports or secrets, or confirm that your plan has enough capacity." },
      { question: "How many applications and databases can I run?", answer: "That depends on your plan. Application and database quotas, prices and limits of each plan are in the live catalog on the Docker plans page." },
    ],
    linksTitle: "Next",
    docsLink: "Compose migration guide",
    hostingLink: "See Docker hosting plans",
    breadcrumbHome: "DeployVera",
    breadcrumbTools: "Docker Compose compatibility check",
    applicationName: "DeployVera Docker Compose compatibility check",
    applicationDescription: "Free browser-based check that shows how each service in a docker-compose.yml maps to DeployVera applications and managed databases. Nothing is uploaded.",
  },
  tr: {
    checkedTitle: "Denetim nelere bakar?",
    checkedIntro: "Analiz, dosyanızın tarayıcıda yapılan statik bir okumasıdır. Hiçbir şeyi derlemez, başlatmaz ya da bir yere bağlanmaz. Şunlara bakar:",
    checked: [
      "Servis türü: `build:` olan servis uygulama olur; `postgres`, `mysql`, `mongo` ve `redis` imajları yönetilen veritabanı olur; diğer imajlar işaretlenir.",
      "Taşınamayan ayarlar: `privileged`, ana makine ağı, ana makine isim alanları, ek Linux yetkileri, aygıtlar, Docker soketi ve korumayı kapatan güvenlik seçenekleri.",
      "Birimler ve veri: sunucu klasörü bağlama desteklenmez; adlandırılmış birimlerdeki veri projeyle taşınmaz.",
      "Portlar: bir uygulama tek bir portu dinler; birden fazla yayınlanan port işaretlenir.",
      "Bağlantılar: başka servisin adını sunucu olarak kullanan ortam değişkenleri, `depends_on`, `env_file`, `healthcheck` ve `restart`.",
      "Çözemediği özellikler: `extends`, `include`, `configs` ve `secrets`.",
    ],
    exampleTitle: "Örnek girdi ve sonuç",
    exampleIntro: "Bu dosyayı yapıştırdığınızda üç servis görürsünüz.",
    exampleInputLabel: "docker-compose.yml",
    exampleOutputLabel: "Sonuç",
    exampleOutput: [
      "web: uygulama, port 3000. DATABASE_URL değeri `db` servis adını kullanıyor; panelin gösterdiği iç adresle değiştirirsiniz.",
      "db: yönetilen PostgreSQL. Verisi taşınmaz; döküm alıp içe aktarın.",
      "worker: uygulama, engelli. `privileged: true` desteklenmez ve derleme bağlamı deponun kökünde değil.",
    ],
    whyTitle: "Compose neden olduğu gibi çalıştırılmıyor?",
    whyBody: "Kullanıcının yazdığı Compose dosyası ayrıcalıklı konteyner, ana makine ağı ya da sunucu klasörü bağlama gibi ayarlar isteyebilir; bu, çok kiracılı bir sunucuda güvenli değildir.",
    whyAlternative: "Bunun yerine dosyayı aynı hizmet içinde ayrı uygulamalara ve yönetilen veritabanlarına bölersiniz; taşıma rehberi her adımı anlatır.",
    faqTitle: "Sık sorulan sorular",
    faq: [
      { question: "docker-compose.yml dosyam bir yere yükleniyor mu?", answer: "Hayır. Dosya tarayıcınızda analiz edilir. Hiçbir şey yüklenmez, saklanmaz ya da sunucuya gönderilmez; gerçek dosyanızı yapıştırabilirsiniz." },
      { question: "docker-compose.yml dosyam DeployVera'da olduğu gibi çalışır mı?", answer: "Hayır. DeployVera Compose dosyalarını olduğu gibi çalıştırmaz. Denetim, dosyanızı uygulamalara ve yönetilen veritabanlarına nasıl böleceğinizi gösterir." },
      { question: "Hangi veritabanları yönetilen veritabanı olur?", answer: "PostgreSQL, MySQL, MongoDB veya Redis imajı kullanan servisler. Redis verisinin diske kalıcılığı garanti edilmez." },
      { question: "Engel (blocker) ne demek?", answer: "Engel, ayrıcalıklı mod, ana makine ağı veya sunucu klasörü bağlama gibi taşınamayan bir ayardır. Servisi taşımadan önce bu ayarı kaldırın ya da o bölümü yeniden tasarlayın." },
      { question: "\"Engelleyici ayar bulunmadı\" projenin yayınlanacağı anlamına mı gelir?", answer: "Hayır. Bu statik bir denetimdir. İmajı derlemez, portları ya da gizli değerleri denemez, paketinizin kapasitesinin yettiğini doğrulamaz." },
      { question: "Kaç uygulama ve veritabanı çalıştırabilirim?", answer: "Bu paketinize bağlıdır. Her paketin uygulama ve veritabanı kotaları, fiyatları ve sınırları Docker paketleri sayfasındaki canlı katalogdadır." },
    ],
    linksTitle: "Sonraki adım",
    docsLink: "Compose taşıma rehberi",
    hostingLink: "Docker hosting paketlerini gör",
    breadcrumbHome: "DeployVera",
    breadcrumbTools: "Docker Compose uyumluluk denetimi",
    applicationName: "DeployVera Docker Compose uyumluluk denetimi",
    applicationDescription: "docker-compose.yml içindeki her servisin DeployVera'da uygulama ya da yönetilen veritabanı olarak nasıl karşılandığını gösteren ücretsiz, tarayıcıda çalışan denetim. Hiçbir şey yüklenmez.",
  },
};
