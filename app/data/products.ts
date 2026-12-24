/**
 * Ürün kataloğu — hem landing'deki "Hizmetlerimiz" menüsünü hem de panel
 * içindeki satın alma ekranını besler. Tek kaynak olduğu için iki yerde
 * fiyat/özellik ayrışması olmuyor.
 *
 * TODO: Gerçek API bağlandığında bu modül yerine loader'lar kullanılacak.
 */

import type { Localized } from "../i18n/config";

const L = (tr: string, en: string, zh: string, de: string, fr: string): Localized => ({ tr, en, zh, de, fr });

/** İkon bileşeni yerine anahtar tutulur; eşleme arayüz katmanında yapılır. */
export type ProductIcon =
  | "shared"
  | "vps"
  | "vds"
  | "container"
  | "domain"
  | "cloud";

export type ProductPackage = {
  id: string;
  name: Localized;
  /** ₺/ay — aylık ödemede */
  monthly: number;
  /** ₺/ay — yıllık ödemede */
  yearly: number;
  popular?: boolean;
  specs: Localized[];
};

export type ProductCategory = {
  id: string;
  icon: ProductIcon;
  name: Localized;
  tagline: Localized;
  /** Menüde ve satın alma ekranında gösterilen kısa açıklama. */
  description: Localized;
  /** Bu kategoriye özel öne çıkan not (ör. Docker vurgusu). */
  highlight?: Localized;
  /** Landing'de gidilecek bölüm ya da sayfa. */
  href: string;
  packages: ProductPackage[];
};

/** Docker vurgusu — VPS ve VDS kategorilerinde tekrar eder. */
const DOCKER_NOTE = L(
  "Docker ve Docker Compose kurulu gelir. Projenizi konteynerle dağıtın, sunucu yönetimini bize bırakın.",
  "Ships with Docker and Docker Compose. Deploy your project in containers and leave server management to us.",
  "预装 Docker 与 Docker Compose。用容器部署您的项目，服务器运维交给我们。", "Schiffe mit Docker und Docker Compose. Verlegen Sie Ihr Projekt in Containern und überlassen Sie uns die Serververwaltung.", "Expédié avec Docker et Docker Compose. Déployez votre projet dans des conteneurs et laissez-nous gérer le serveur.",
);

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  {
    id: "shared",
    icon: "shared",
    name: L("Paylaşımlı Hosting", "Shared Hosting", "共享主机", "Gemeinsames Hosting", "Hébergement partagé"),
    tagline: L("Web siteleri ve bloglar için", "For websites and blogs", "适合网站与博客", "Für Websites und Blogs", "Pour les sites Web et les blogs"),
    description: L(
      "cPanel, ücretsiz SSL ve otomatik yedeklerle sunucu bilgisi gerektirmeyen barındırma.",
      "Hosting that needs no server knowledge — cPanel, free SSL and automatic backups.",
      "无需服务器知识的主机服务——cPanel、免费 SSL 与自动备份。", "Hosting, das kein Serverwissen benötigt — cPanel, kostenlose SSL und automatische Backups.", "Hébergement qui n'a pas besoin de connaissance du serveur — cPanel, sauvegardes libres SSL et automatiques.",
    ),
    href: "/hosting",
    packages: [
      {
        id: "baslangic",
        name: L("Başlangıç", "Starter", "入门版", "Starter", "Démarreur"),
        monthly: 49,
        yearly: 39,
        specs: [
          L("1 web sitesi", "1 website", "1 个网站", "1 Website", "1 site Web"),
          L("10 GB SSD", "10 GB SSD", "10 GB SSD", "10 GB SSD", "10 Go de SSD"),
          L("Ücretsiz SSL", "Free SSL", "免费 SSL", "Kostenlose SSL", "SSL gratuit"),
        ],
      },
      {
        id: "profesyonel",
        name: L("Profesyonel", "Professional", "专业版", "Beruflich", "Professionnel"),
        monthly: 129,
        yearly: 99,
        popular: true,
        specs: [
          L("10 web sitesi", "10 websites", "10 个网站", "10 Websites", "10 sites Web"),
          L("50 GB SSD", "50 GB SSD", "50 GB SSD", "50 GB SSD", "50 Go de SSD"),
          L("Günlük yedek + CDN", "Daily backups + CDN", "每日备份 + CDN", "Tägliche Sicherungen + CDN", "Sauvegardes quotidiennes + CDN"),
        ],
      },
      {
        id: "isletme",
        name: L("İşletme", "Business", "企业版", "Unternehmen", "Entreprises"),
        monthly: 279,
        yearly: 219,
        specs: [
          L("50 web sitesi", "50 websites", "50 个网站", "50 Websites", "50 sites Web"),
          L("150 GB SSD", "150 GB SSD", "150 GB SSD", "150 GB SSD", "150 Go de SSD"),
          L("Redis + staging", "Redis + staging", "Redis + 预发布", "Ausgabe + Inszenierung", "Redis + mise en scène"),
        ],
      },
    ],
  },
  {
    id: "container",
    icon: "container",
    name: L("Konteyner (Docker)", "Containers (Docker)", "容器 (Docker)", "Behälter (Docker)", "Récipients (Docker)"),
    tagline: L(
      "Git'e bağlayın, biz dağıtalım",
      "Connect Git, we deploy",
      "连接 Git，我们来部署", "Connect Git, wir setzen ein", "Branchez Git, nous déployons",
    ),
    description: L(
      "Git deponuzu bağlayın, Docker uygulamanızı yayınlayın. Derleme ve çalışma durumunu tek panelden izleyin; CPU, RAM ve disk limitlerini baştan görün.",
      "Connect your Git repository and deploy your Docker app. Follow builds and runtime status in one panel, with clear CPU, RAM and disk limits.",
      "连接Git仓库并发布Docker应用。在同一控制台查看构建和运行状态，提前了解CPU、内存和磁盘配额。",
      "Git-Repository verbinden und Docker-App veröffentlichen. Builds und Laufzeitstatus in einem Panel verfolgen, mit klaren CPU-, RAM- und Speicherlimits.",
      "Connectez votre dépôt Git et déployez votre application Docker. Suivez builds et exécution dans un seul panel, avec des limites CPU, RAM et disque claires.",
    ),
    highlight: L(
      "Sunucu kurmak istemiyorsanız doğru yer burası.",
      "If you don't want to set up a server, this is the one.",
      "如果您不想搭建服务器，选它就对了。", "Wenn Sie keinen Server einrichten wollen, ist das der eine.", "Si vous ne voulez pas configurer un serveur, c'est celui-là.",
    ),
    href: "/docker",
    packages: [
      {
        id: "container-basic",
        name: L("Konteyner Başlangıç", "Container Starter", "容器入门版", "Container-Starter", "Démarreur de conteneur"),
        monthly: 190,
        yearly: 166,
        specs: [
          L("1 vCPU / 1 GB", "1 vCPU / 1 GB", "1 vCPU / 1 GB", "1 vCPU / 1 GB", "1 VCPU / 1 Go"),
          L("3 uygulamaya kadar", "Up to 3 apps", "最多 3 个应用", "Bis zu 3 Apps", "Jusqu'à 3 applications"),
          L("Otomatik SSL + dağıtım", "Automatic SSL + deploys", "自动 SSL + 部署", "Automatische SSL + Bereitstellungen", "Déploiement automatique SSL +"),
        ],
      },
      {
        id: "container-standard",
        name: L("Konteyner Standart", "Container Standard", "容器标准版", "Container Standard", "Norme relative aux conteneurs"),
        monthly: 399,
        yearly: 333,
        popular: true,
        specs: [
          L("2 vCPU / 2 GB", "2 vCPU / 2 GB", "2 vCPU / 2 GB", "2 vCPU / 2 GB", "2 VCPU / 2 Go"),
          L("6 uygulamaya kadar", "Up to 6 apps", "最多 6 个应用", "Bis zu 6 Apps", "Jusqu'à 6 applications"),
          L("Staging ortamı", "Staging environment", "预发布环境", "Staging-Umgebung", "Environnement stable"),
        ],
      },
      {
        id: "container-pro",
        name: L("Konteyner Pro", "Container Pro", "容器专业版", "Container Pro", "Conteneur Pro"),
        monthly: 899,
        yearly: 749,
        specs: [
          L("4 vCPU / 4 GB", "4 vCPU / 4 GB", "4 vCPU / 4 GB", "4 vCPU / 4 GB", "4 VCPU / 4 Go"),
          L("Otomatik ölçekleme", "Autoscaling", "自动扩缩容", "Autoskalierung", "Calibrage automatique"),
          L("Özel derleme önbelleği", "Dedicated build cache", "专用构建缓存", "Dedizierter Cache erstellen", "cache de construction dédié"),
        ],
      },
    ],
  },
  {
    id: "vps",
    icon: "vps",
    name: L("Sanal Sunucu (VPS)", "Virtual Server (VPS)", "虚拟服务器 (VPS)", "Virtueller Server (VPS)", "Serveur virtuel (VPS)"),
    tagline: L("Root erişimi sizde", "You get root", "您拥有 root 权限", "Du bekommst Wurzel", "Tu as de la racine."),
    description: L(
      "Paylaşılan donanım üzerinde ayrılmış kaynak. Kendi yığınınızı kurun; Docker hazır gelir.",
      "Dedicated resources on shared hardware. Install your own stack — Docker comes ready.",
      "共享硬件上的独享资源。自由搭建技术栈——Docker 开箱即用。", "Dedizierte Ressourcen auf geteilter Hardware. Installieren Sie Ihren eigenen Stack — Docker ist bereit.", "Des ressources dédiées sur le matériel partagé. Installez votre propre pile — Docker est prêt.",
    ),
    highlight: DOCKER_NOTE,
    href: "/vps",
    packages: [
      {
        id: "vps-2",
        name: L("VPS 2", "VPS 2", "VPS 2", "VPS 2", "VPS 2"),
        monthly: 289,
        yearly: 229,
        specs: [
          L("2 vCPU / 4 GB", "2 vCPU / 4 GB", "2 vCPU / 4 GB", "2 vCPU / 4 GB", "2 VCPU / 4 Go"),
          L("80 GB SSD", "80 GB SSD", "80 GB SSD", "80 GB SSD", "80 Go de SSD"),
          L("Docker kurulu", "Docker pre-installed", "预装 Docker", "Docker vorinstalliert", "Docker pré-installé"),
        ],
      },
      {
        id: "vps-4",
        name: L("VPS 4", "VPS 4", "VPS 4", "VPS 4", "VPS 4"),
        monthly: 579,
        yearly: 459,
        popular: true,
        specs: [
          L("4 vCPU / 8 GB", "4 vCPU / 8 GB", "4 vCPU / 8 GB", "4 vCPU / 8 GB", "4 VCPU / 8 Go"),
          L("160 GB SSD", "160 GB SSD", "160 GB SSD", "160 GB SSD", "160 Go de SSD"),
          L("Anlık görüntü + yedek", "Snapshots + backups", "快照 + 备份", "Snapshots + Backups", "Snapshots + sauvegardes"),
        ],
      },
      {
        id: "vps-8",
        name: L("VPS 8", "VPS 8", "VPS 8", "VPS 8", "VPS 8"),
        monthly: 1090,
        yearly: 869,
        specs: [
          L("8 vCPU / 16 GB", "8 vCPU / 16 GB", "8 vCPU / 16 GB", "8 vCPU / 16 GB", "8 VCPU / 16 Go"),
          L("320 GB SSD", "320 GB SSD", "320 GB SSD", "320 GB SSD", "320 Go de SSD"),
          L("Özel IP havuzu", "Dedicated IP pool", "专用 IP 池", "Dedizierter IP-Pool", "Pool de PI dédié"),
        ],
      },
    ],
  },
  {
    id: "vds",
    icon: "vds",
    name: L("Sanal Özel Sunucu (VDS)", "Virtual Dedicated Server (VDS)", "虚拟独享服务器 (VDS)", "Virtueller dedizierter Server (VDS)", "Serveur virtuel dédié (VDS)"),
    tagline: L("Ayrılmış güçlü kaynaklar", "Powerful dedicated resources", "强大的独享资源", "Leistungsfähige, dedizierte Ressourcen", "De puissantes ressources dédiées"),
    description: L(
      "Sanal ortamda size ayrılmış yüksek kaynaklar. Yoğun iş yükleri, veritabanları ve kararlı performans gereksinimleri için.",
      "High resources reserved for you in a virtual environment. For heavy workloads, databases and consistent performance.",
      "虚拟环境中的高规格独享资源，适合高负载、数据库与稳定性能需求。", "Hohe Ressourcen für Sie in einer virtuellen Umgebung. Für schwere Workloads, Datenbanken und konsistente Leistung.", "Des ressources élevées vous sont réservées dans un environnement virtuel. Pour de lourdes charges de travail, des bases de données et des performances cohérentes.",
    ),
    highlight: DOCKER_NOTE,
    href: "/vds",
    packages: [
      {
        id: "vds-start",
        name: L("VDS Başlangıç", "VDS Starter", "VDS 入门版", "VDS-Starter", "Démarreur VDS"),
        monthly: 2490,
        yearly: 1990,
        specs: [
          L("6 çekirdek / 32 GB", "6 cores / 32 GB", "6 核 / 32 GB", "6 Kerne / 32 GB", "6 carottes / 32 Go"),
          L("2 × 512 GB SSD", "2 × 512 GB SSD", "2 × 512 GB SSD", "2 × 512 GB SSD", "2 × 512 GB SSD"),
          L("Donanımsal RAID", "Hardware RAID", "硬件 RAID", "Hardware RAID", "Matériel RAID"),
        ],
      },
      {
        id: "vds-pro",
        name: L("VDS Pro", "VDS Pro", "VDS 专业版", "VDS Pro", "VDS Pro"),
        monthly: 4290,
        yearly: 3490,
        popular: true,
        specs: [
          L("12 çekirdek / 64 GB", "12 cores / 64 GB", "12 核 / 64 GB", "12 Kerne / 64 GB", "12 carottes / 64 Go"),
          L("2 × 1 TB SSD", "2 × 1 TB SSD", "2 × 1 TB SSD", "2 × 1 TB SSD", "2 × 1 TB SSD"),
          L("IPMI erişimi", "IPMI access", "IPMI 访问", "IPMI-Zugang", "Accès IPMI"),
        ],
      },
      {
        id: "vds-max",
        name: L("VDS Max", "VDS Max", "VDS 旗舰版", "VDS Max.", "VDS Max"),
        monthly: 7900,
        yearly: 6490,
        specs: [
          L("24 çekirdek / 128 GB", "24 cores / 128 GB", "24 核 / 128 GB", "24 Kerne / 128 GB", "24 carottes / 128 Go"),
          L("4 × 2 TB SSD", "4 × 2 TB SSD", "4 × 2 TB SSD", "4 × 2 TB SSD", "4 × 2 TB SSD"),
          L("10 Gbit bağlantı", "10 Gbit uplink", "10 Gbit 上行", "10 Gbit Uplink", "10 Gbits de liaison ascendante"),
        ],
      },
    ],
  },
  {
    id: "domain",
    icon: "domain",
    name: L("Alan Adı", "Domains", "域名", "Domänen", "Domaines"),
    tagline: L("Kaydedin ve yönetin", "Register and manage", "注册与管理", "Registrieren und verwalten", "Enregistrer et gérer"),
    description: L(
      "Uzantıları anında sorgulayın, isim sunucuları kayıttan hemen sonra otomatik ayarlansın.",
      "Check availability instantly; nameservers are configured automatically right after registration.",
      "即时查询可用性；注册后自动配置 DNS 服务器。", "Überprüfen Sie die Verfügbarkeit sofort; Nameserver werden automatisch direkt nach der Registrierung konfiguriert.", "Vérifiez la disponibilité instantanément; les serveurs de noms sont configurés automatiquement juste après l'enregistrement.",
    ),
    href: "/clientarea/domains/register",
    packages: [
      {
        id: "domain-com",
        name: L(".com", ".com", ".com", ".com", ".com"),
        monthly: 35,
        yearly: 419,
        specs: [
          L("Yıllık ₺419", "₺419 per year", "每年 ₺419", "419 pro Jahr", "419 par an"),
          L("Ücretsiz DNS yönetimi", "Free DNS management", "免费 DNS 管理", "Freie DNS-Verwaltung", "Gestion DNS gratuite"),
          L("WHOIS gizliliği", "WHOIS privacy", "WHOIS 隐私保护", "WHOIS-Datenschutz", "Confidentialité WHOIS"),
        ],
      },
      {
        id: "domain-comtr",
        name: L(".com.tr", ".com.tr", ".com.tr", ".com.tr", ".com.tr"),
        monthly: 24,
        yearly: 289,
        popular: true,
        specs: [
          L("Yıllık ₺289", "₺289 per year", "每年 ₺289", "289 pro Jahr", "289 par an"),
          L("Belge desteği", "Document assistance", "材料协助", "Unterstützung von Dokumenten", "Aide documentaire"),
          L("Ücretsiz DNS yönetimi", "Free DNS management", "免费 DNS 管理", "Freie DNS-Verwaltung", "Gestion DNS gratuite"),
        ],
      },
      {
        id: "domain-dev",
        name: L(".dev", ".dev", ".dev", ".dev", ".dev"),
        monthly: 44,
        yearly: 529,
        specs: [
          L("Yıllık ₺529", "₺529 per year", "每年 ₺529", "529 pro Jahr", "529 par an"),
          L("Zorunlu HTTPS", "HTTPS enforced", "强制 HTTPS", "HTTPS erzwungen", "HTTPS mis en œuvre"),
          L("Ücretsiz DNS yönetimi", "Free DNS management", "免费 DNS 管理", "Freie DNS-Verwaltung", "Gestion DNS gratuite"),
        ],
      },
    ],
  },
];

export function findCategory(id: string): ProductCategory | undefined {
  return PRODUCT_CATEGORIES.find((category) => category.id === id);
}
