import type { ComposeEngine, ComposeInputError, ComposeIssue, ComposeSeverity } from "./compose-types";

/** Full copy exists for Turkish and English; the other site languages fall back to English. */
export type ComposeCopyLang = "tr" | "en";
type Params = NonNullable<ComposeIssue["params"]>;
type Message = (params: Params) => string;

export const composeCopyLang = (lang: string): ComposeCopyLang => (lang === "tr" ? "tr" : "en");

export const ENGINE_NAMES: Record<ComposeEngine, string> = {
  postgresql: "PostgreSQL",
  mysql: "MySQL",
  mongodb: "MongoDB",
  redis: "Redis",
};

export const EXAMPLE_COMPOSE = `services:
  web:
    build: .
    ports:
      - "3000:3000"
    environment:
      DATABASE_URL: postgres://app:password@db:5432/app
      REDIS_URL: redis://cache:6379
    depends_on:
      - db
      - cache
    volumes:
      - ./uploads:/app/uploads
  worker:
    build:
      context: ./worker
    command: node worker.js
    environment:
      REDIS_URL: redis://cache:6379
    privileged: true
  db:
    image: postgres:16
    volumes:
      - pgdata:/var/lib/postgresql/data
  cache:
    image: redis:7
volumes:
  pgdata:
`;

export const CLEAN_EXAMPLE_COMPOSE = `services:
  web:
    build: .
    ports:
      - "3000:3000"
    environment:
      DATABASE_URL: postgres://app:password@db:5432/app
  db:
    image: postgres:16
`;

interface PageCopy {
  readonly metaTitle: string;
  readonly metaDescription: string;
  readonly eyebrow: string;
  readonly title: string;
  readonly lead: string;
  readonly privacy: string;
  readonly label: string;
  readonly hint: string;
  readonly placeholder: string;
  readonly analyse: string;
  readonly loadExample: string;
  readonly clear: string;
  readonly resultsTitle: string;
  readonly applications: string;
  readonly databases: string;
  readonly blocked: string;
  readonly allClear: string;
  readonly someBlocked: (count: number) => string;
  readonly staticCheck: string;
  readonly projectNotes: string;
  readonly kinds: Record<"application" | "database" | "unsupported", string>;
  readonly severities: Record<ComposeSeverity, string>;
  readonly listensOn: (port: number) => string;
  readonly connectAs: (variable: string) => string;
  readonly nextTitle: string;
  readonly nextSteps: readonly string[];
  readonly limitsNote: string;
  readonly docsCta: string;
  readonly registerCta: string;
  readonly helpTitle: string;
  readonly helpBody: string;
  readonly contactCta: string;
  readonly errors: Record<ComposeInputError, string>;
}

export const pageCopy: Record<ComposeCopyLang, PageCopy> = {
  tr: {
    metaTitle: "docker-compose.yml uyumluluk kontrolü — ücretsiz, tarayıcıda",
    metaDescription:
      "docker-compose.yml yapıştırın: hangi servis uygulama, hangisi yönetilen veritabanı olur, neler taşınamaz? Ücretsiz; tarayıcıda çalışır, hiçbir şey yüklenmez.",
    eyebrow: "ÜCRETSİZ ARAÇ",
    title: "docker-compose.yml dosyanızı taşımadan önce kontrol edin.",
    lead: "Bir Compose dosyası yapıştırın; her servisin DeployVera'da nereye gittiğini görün: hangileri uygulama, hangileri yönetilen veritabanı olur, hangileri olduğu gibi taşınamaz ve nedeni. DeployVera Compose dosyalarını olduğu gibi çalıştırmaz; bu denetim, dosyanızı nasıl böleceğinizi gösterir.",
    privacy: "Dosyanız tarayıcınızda işlenir. Hiçbir şey yüklenmez, saklanmaz ya da herhangi bir yere gönderilmez.",
    label: "docker-compose.yml içeriği",
    hint: "En çok 200 KB. Hiçbir şey tarayıcınızdan çıkmasa da gerçek parola ve anahtarları yapıştırmadan önce silin.",
    placeholder: "services:\n  web:\n    build: .\n  db:\n    image: postgres:16",
    analyse: "Analiz et",
    loadExample: "Örnek yükle",
    clear: "Temizle",
    resultsTitle: "Sonuç",
    applications: "Uygulama",
    databases: "Yönetilen veritabanı",
    blocked: "Olduğu gibi taşınamayan",
    allClear: "Bu dosyada engelleyici bir ayar bulunmadı. Bu statik bir denetimdir; uygulamanızın DeployVera'da derlenip çalışacağını doğrulayamaz. Aşağıdaki uyarıları yine de okuyun.",
    someBlocked: (count) => `${count} servis olduğu gibi taşınamıyor. Nedenleri aşağıda.`,
    staticCheck: "Sonuç yalnızca yapıştırdığınız dosyadan çıkarılır; sunucuda hiçbir şey denenmez.",
    projectNotes: "Dosya genelinde",
    kinds: { application: "Uygulama", database: "Yönetilen veritabanı", unsupported: "Taşınamaz" },
    severities: { blocker: "Engel", warning: "Uyarı", info: "Not" },
    listensOn: (port) => `Dinlenen port: ${port}`,
    connectAs: (variable) => `Bağlantıyı panelden kopyalayıp ${variable} adıyla ekleyin`,
    nextTitle: "Sonraki adımlar",
    nextSteps: [
      "`build:` ile derlenen her servise kendi Git deposunu ve bir Dockerfile verin; her birini ayrı uygulama olarak yayınlayın.",
      "Veritabanı servislerinin yerine yönetilen veritabanı oluşturun; bağlantıyı panelden kopyalayıp uygulamanın ortam değişkenlerine ekleyin.",
      "Servis adlarıyla verilen adresleri, panelin gösterdiği `dv-` ile başlayan iç adreslerle değiştirin.",
    ],
    limitsNote: "Uygulama ve veritabanı sayısı paketinize bağlıdır; servisleri oluşturmadan önce paketinizin sınırlarına bakın.",
    docsCta: "Taşıma rehberini oku",
    registerCta: "Hesap oluştur",
    helpTitle: "İlk kurulumda birlikte bakalım.",
    helpBody: "Projenizi uyarlamak için bize yazın; Compose dosyanızı ve depo bağlantınızı ekleyin. İlk kurulumda ekip olarak yardımcı oluruz.",
    contactCta: "Ekiple iletişime geç",
    errors: {
      empty: "Önce bir docker-compose.yml içeriği yapıştırın.",
      too_large: "Dosya 200 KB sınırını aşıyor. Gereksiz bölümleri çıkarıp yeniden deneyin.",
      invalid_yaml: "Bu metin geçerli bir YAML değil. Girintileri ve tırnakları kontrol edin; birden fazla YAML belgesi de desteklenmez.",
      not_compose: "YAML okundu, ancak içinde boş olmayan bir `services:` bölümü yok. Bir Compose dosyası yapıştırdığınızdan emin olun.",
    },
  },
  en: {
    metaTitle: "Docker Compose compatibility check for DeployVera",
    metaDescription:
      "Paste a docker-compose.yml to see how each service maps to DeployVera apps and managed databases, and what cannot move. Runs in-browser; nothing is uploaded.",
    eyebrow: "FREE TOOL",
    title: "Check your docker-compose.yml before you move it.",
    lead: "Paste a Compose file and see where each service goes on DeployVera: which parts become applications, which become managed databases, and which cannot be migrated as written, with the reason. DeployVera does not run Compose files as they are; this check shows how to split yours.",
    privacy: "Your file is processed in your browser. Nothing is uploaded, stored or sent anywhere.",
    label: "docker-compose.yml contents",
    hint: "Up to 200 KB. Even though nothing leaves your browser, remove real passwords and keys before pasting.",
    placeholder: "services:\n  web:\n    build: .\n  db:\n    image: postgres:16",
    analyse: "Analyse",
    loadExample: "Load example",
    clear: "Clear",
    resultsTitle: "Result",
    applications: "Applications",
    databases: "Managed databases",
    blocked: "Cannot move as written",
    allClear: "No blockers found in this file. This is a static check: it cannot confirm that your application builds or runs on DeployVera. Read the warnings below anyway.",
    someBlocked: (count) => `${count} ${count === 1 ? "service cannot" : "services cannot"} move as written. The reasons are below.`,
    staticCheck: "The result is derived only from the file you pasted; nothing is tried on a server.",
    projectNotes: "About the whole file",
    kinds: { application: "Application", database: "Managed database", unsupported: "Cannot migrate" },
    severities: { blocker: "Blocker", warning: "Warning", info: "Note" },
    listensOn: (port) => `Listening port: ${port}`,
    connectAs: (variable) => `Copy the connection from the panel and add it as ${variable}`,
    nextTitle: "Next steps",
    nextSteps: [
      "Give each service that has a `build:` its own Git repository with a Dockerfile, and deploy each one as a separate application.",
      "Create a managed database in place of each database service, copy the connection from the panel and add it to the application's environment variables.",
      "Replace addresses that use service names with the internal `dv-` addresses the panel shows.",
    ],
    limitsNote: "The number of applications and databases depends on your plan; check your plan's limits before you create the services.",
    docsCta: "Read the migration guide",
    registerCta: "Create an account",
    helpTitle: "We will go through the first setup together.",
    helpBody: "Write to us to adapt your project; attach your Compose file and repository link. The team helps with the first setup.",
    contactCta: "Talk to the team",
    errors: {
      empty: "Paste the contents of a docker-compose.yml first.",
      too_large: "The file is over the 200 KB limit. Remove unneeded parts and try again.",
      invalid_yaml: "This text is not valid YAML. Check indentation and quotes; files with several YAML documents are not supported either.",
      not_compose: "The YAML was read, but it has no non-empty `services:` section. Make sure you pasted a Compose file.",
    },
  },
};

const str = (params: Params, key: string) => String(params[key] ?? "");

export const issueMessages: Record<ComposeCopyLang, Record<string, Message>> = {
  tr: {
    privileged: () => "`privileged: true` desteklenmez. Ayrıcalıklı konteyner sunucuya neredeyse tam erişim verir; paylaşımlı (çok kiracılı) sunucuda güvenli değildir. Kaldırın ya da uygulamanın gerçekte neye ihtiyaç duyduğunu belirleyin.",
    host_network: () => "`network_mode: host` desteklenmez; ana makine ağı kullanılamaz. Aynı hizmetteki uygulamalar özel ağ üzerinden birbirine erişir.",
    host_namespace: (p) => `\`${str(p, "option")}: host\` konteyneri sunucunun ad alanıyla paylaştırır ve desteklenmez.`,
    cap_add: (p) => `\`cap_add\` (${str(p, "capabilities")}) konteynere ek Linux yetkileri verir ve desteklenmez.`,
    devices: () => "`devices` sunucu aygıtlarını konteynere bağlar ve desteklenmez.",
    unconfined_security: (p) => `\`${str(p, "option")}\` bir koruma katmanını kapatır ve desteklenmez.`,
    docker_socket: (p) => `Docker soketini (${str(p, "source")}) bağlamak konteynere sunucunun denetimini verir ve desteklenmez.`,
    host_mount: (p) => `\`${str(p, "source")}\` sunucudaki bir klasördür (host bind mount). Sunucu klasörü bağlama desteklenmez. Dosyaları Dockerfile içinde imaja kopyalayın; kalıcı veri için yönetilen veritabanı kullanın.`,
    named_volume: (p) => `\`${str(p, "volume")}\` birimindeki veri projeyle birlikte taşınmaz. Saklamanız gereken veri için yönetilen veritabanı kullanın. Kalıcı bağlama ayarlanmadıkça uygulama diskine yazılanlar yeniden yayınlamada kaybolur; ayrıntı için kalıcılık rehberine bakın.`,
    volume_variable: (p) => `\`${str(p, "source")}\` değişkenle verilmiş; sunucu klasörü mü adlandırılmış birim mi anlaşılamıyor. Sunucu klasörüyse desteklenmez; birimse verisi taşınmaz.`,
    multiple_ports: (p) => `Birden fazla port tanımlı (${str(p, "ports")}). Bir uygulama tek bir portu dinler: uygulamanızın trafiği karşıladığı portu seçip panelde girin.`,
    profiles: (p) => `\`profiles\` (${str(p, "profiles")}) kullanılmaz. Yalnızca çalıştırmak istediğiniz servisler için uygulama oluşturun.`,
    replicas: (p) => `\`deploy.replicas: ${str(p, "count")}\` taşınmaz. Birden fazla kopyaya dayanıyorsanız taşımadan önce bize danışın.`,
    command_override: (p) => `\`${str(p, "option")}\` imajın başlangıç komutunu değiştiriyor. Başlatma komutunu bunun yerine Dockerfile içinde (\`CMD\` / \`ENTRYPOINT\`) belirleyin.`,
    database_runtime_option: (p) => `Bu veritabanı servisindeki \`${str(p, "option")}\` uygulanmaz: DeployVera bu konteyneri çalıştırmaz, panelin kendi ayarlarıyla yönetilen bir veritabanı oluşturur.`,
    extra_hosts: () => "`extra_hosts` taşınmaz. Dış adresleri ortam değişkeniyle verin.",
    links: () => "`links` kullanılmaz. Diğer servisin adresi için panelin gösterdiği iç adresi kullanın.",
    network_mode_other: (p) => `\`network_mode: ${str(p, "mode")}\` başka bir konteynerin ağını paylaşır ve taşınmaz. Uygulamalar özel ağ üzerinden birbirine erişir.`,
    no_source: () => "Bu servisin `build:` ve `image:` alanı yok; yayınlanacak bir şey bulunmuyor.",
    image_only: (p) => `\`${str(p, "image")}\` yönetilen veritabanları arasında yok (PostgreSQL, MySQL, MongoDB, Redis). Bir Git deposuna \`FROM ${str(p, "image")}\` ile başlayan bir Dockerfile koyup uygulama olarak yayınlayın ya da harici bir yönetilen hizmet kullanın.`,
    build_location: (p) => `Derleme bağlamı ya da Dockerfile deponun kökünde değil (${[p.context ? `context: ${str(p, "context")}` : "", p.dockerfile ? `dockerfile: ${str(p, "dockerfile")}` : ""].filter(Boolean).join(", ")}). Güvenli yol, bu servis için ayrı bir depo ya da kökte bir Dockerfile kullanmaktır. Derleme dizini ayarı henüz genel olarak açık değildir.`,
    build_option: (p) => `Derleme seçeneği \`${str(p, "option")}\` taşınmaz. Dockerfile'ın bu olmadan derlendiğinden emin olun (varsayılanları Dockerfile içinde verin) ya da bize danışın.`,
    unsupported_feature: (p) => ({
      extends: "`extends` buradaki analizde çözülemez; temel servisin ayarları görünmez. Ayarları tek dosyada birleştirip yeniden denetleyin.",
      include: "`include` ile eklenen dosyalar okunamaz. Dosyaları tek bir Compose dosyasında birleştirip yeniden denetleyin.",
      configs: "`configs` taşınmaz; dosya tabanlı olanlar sunucu dosyası okur. Değerleri uygulamanın ortam değişkenlerine ya da imaja taşıyın.",
      secrets: "`secrets` taşınmaz; dosya tabanlı olanlar sunucu dosyası okur. Değerleri panelden ortam değişkeni olarak girin.",
    })[str(p, "feature")] ?? `\`${str(p, "feature")}\` analiz edilemiyor.`,
    database_data: (p) => `\`${str(p, "volume")}\` içindeki veri taşınmaz ve sunucudan bağlanan başlangıç betikleri çalışmaz. Mevcut veritabanından döküm alıp yeni yönetilen veritabanına aktarın.`,
    database_version: (p) => `İmaj etiketi \`${str(p, "version")}\`. Veritabanı oluştururken sunulan motor sürümlerine bakın; yeni sürümden alınan döküm eski sürüme aktarılamayabilir.`,
    depends_on: () => "Başlatma sırası yoktur. Uygulamanız bağımlı olduğu servise bağlanamazsa yeniden denemelidir.",
    env_file: () => "`env_file` okunmaz. Değişkenleri panelde uygulamanın ortam değişkenlerine girin; parola ve anahtarları depoya yazmayın.",
    environment: () => "`environment` değerleri uygulamanın ortam değişkenleri olur. Parola ve anahtarları depoya yazmak yerine panelden girin.",
    healthcheck: () => "Compose `healthcheck` tanımı okunmaz.",
    restart: () => "Compose `restart` ilkesi okunmaz.",
    resources: () => "Kaynak sınırları Compose dosyasından değil, paketinizden gelir. Paketinizin uygulama ve veritabanı sınırlarına bakın.",
    reverse_proxy_labels: () => "Ters vekil etiketleri (Traefik) kullanılmaz. Alan adları panelden bağlanır.",
    service_hostname: (p) => `\`${str(p, "variable")}\` değişkeni \`${str(p, "host")}\` servis adını kullanıyor. DeployVera her uygulama ve veritabanı için \`dv-\` ile başlayan bir iç adres gösterir; bu adresi (ya da veritabanı sayfasından kopyaladığınız bağlantıyı) ortam değişkeni olarak bu uygulamaya verin.`,
  },
  en: {
    privileged: () => "`privileged: true` is not supported. A privileged container gets almost full control of the server, which is not safe on a shared (multi-tenant) host. Remove it, or work out what the application really needs.",
    host_network: () => "`network_mode: host` is not supported; host networking is not available. Applications in one service reach each other over the private network.",
    host_namespace: (p) => `\`${str(p, "option")}: host\` shares the server's namespace with the container and is not supported.`,
    cap_add: (p) => `\`cap_add\` (${str(p, "capabilities")}) gives the container extra Linux capabilities and is not supported.`,
    devices: () => "`devices` maps server devices into the container and is not supported.",
    unconfined_security: (p) => `\`${str(p, "option")}\` switches off a protection layer and is not supported.`,
    docker_socket: (p) => `Mounting the Docker socket (${str(p, "source")}) gives the container control of the server and is not supported.`,
    host_mount: (p) => `\`${str(p, "source")}\` is a folder on the server (a host bind mount). Host folder mounts are not supported. Copy the files into the image in your Dockerfile; keep persistent data in a managed database.`,
    named_volume: (p) => `Data in volume \`${str(p, "volume")}\` does not move with the project. Use a managed database for data you need to keep. Unless a persistent mount is configured, files written to the application disk are lost on redeploy; see the persistence guide.`,
    volume_variable: (p) => `\`${str(p, "source")}\` is given by a variable, so it is unclear whether it is a host folder or a named volume. A host folder is not supported; a volume's data does not move.`,
    multiple_ports: (p) => `Several ports are defined (${str(p, "ports")}). An application listens on one port: choose the port your app serves traffic on and enter it in the panel.`,
    profiles: (p) => `\`profiles\` (${str(p, "profiles")}) are not used. Create applications only for the services you want to run.`,
    replicas: (p) => `\`deploy.replicas: ${str(p, "count")}\` is not carried over. If you rely on several copies, talk to us before moving.`,
    command_override: (p) => `\`${str(p, "option")}\` changes what the image starts with. Set the start command in the Dockerfile (\`CMD\` / \`ENTRYPOINT\`) instead.`,
    database_runtime_option: (p) => `\`${str(p, "option")}\` on this database service does not apply: DeployVera does not run this container, it creates a managed database with the panel's own settings.`,
    extra_hosts: () => "`extra_hosts` is not carried over. Provide external addresses as environment variables.",
    links: () => "`links` is not used. Use the internal address the panel shows for the other service.",
    network_mode_other: (p) => `\`network_mode: ${str(p, "mode")}\` shares another container's network and is not carried over. Applications reach each other over the private network.`,
    no_source: () => "This service has no `build:` and no `image:`, so there is nothing to deploy.",
    image_only: (p) => `\`${str(p, "image")}\` is not one of the managed databases (PostgreSQL, MySQL, MongoDB, Redis). Put a Dockerfile starting with \`FROM ${str(p, "image")}\` in a Git repository and deploy it as an application, or use an external managed service.`,
    build_location: (p) => `The build context or Dockerfile is not at the repository root (${[p.context ? `context: ${str(p, "context")}` : "", p.dockerfile ? `dockerfile: ${str(p, "dockerfile")}` : ""].filter(Boolean).join(", ")}). The safe route is a separate repository for this service, or a Dockerfile at the root. A build-directory setting is not generally available yet.`,
    build_option: (p) => `Build option \`${str(p, "option")}\` is not carried over. Make sure the Dockerfile builds without it (set defaults inside the Dockerfile), or ask us.`,
    unsupported_feature: (p) => ({
      extends: "`extends` cannot be resolved in this analysis; the base service's settings stay hidden. Merge the settings into one file and check again.",
      include: "Files added with `include` cannot be read. Merge them into a single Compose file and check again.",
      configs: "`configs` are not carried over; file-based ones read files from the server. Move the values to the application's environment variables or into the image.",
      secrets: "`secrets` are not carried over; file-based ones read files from the server. Enter the values as environment variables in the panel.",
    })[str(p, "feature")] ?? `\`${str(p, "feature")}\` cannot be analysed.`,
    database_data: (p) => `Data in \`${str(p, "volume")}\` does not move, and start-up scripts mounted from the server do not run. Take a dump of the existing database and import it into the new managed database.`,
    database_version: (p) => `The image tag is \`${str(p, "version")}\`. Check the engine versions offered when you create the database; a dump from a newer version may not import into an older one.`,
    depends_on: () => "There is no start order. Your application should retry when the service it depends on is not reachable yet.",
    env_file: () => "`env_file` is not read. Enter the variables in the application's environment variables in the panel; do not commit passwords or keys.",
    environment: () => "`environment` values become the application's environment variables. Enter passwords and keys in the panel instead of committing them.",
    healthcheck: () => "The Compose `healthcheck` definition is not read.",
    restart: () => "The Compose `restart` policy is not read.",
    resources: () => "Resource limits come from your plan, not from the Compose file. Check your plan's application and database limits.",
    reverse_proxy_labels: () => "Reverse-proxy labels (Traefik) are not used. Domains are connected in the panel.",
    service_hostname: (p) => `\`${str(p, "variable")}\` uses the service name \`${str(p, "host")}\`. DeployVera shows an internal address starting with \`dv-\` for each application and database; give that address (or the connection copied from the database page) to this application as an environment variable.`,
  },
};

const SEVERITY_ORDER: Record<ComposeSeverity, number> = { blocker: 0, warning: 1, info: 2 };

export const sortIssues = (issues: readonly ComposeIssue[]): ComposeIssue[] =>
  [...issues].sort((a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity]);

export function describeIssue(lang: ComposeCopyLang, issue: ComposeIssue): string {
  const message = issueMessages[lang][issue.code];
  return message ? message(issue.params ?? {}) : issue.code;
}
