import { formatNumber, type Language, type Localized } from "../i18n/config";

/** Kısa yardımcı: üç dilli metni tek satırda yazmak için. */
const L = (tr: string, en: string, zh: string, de: string, fr: string): Localized => ({ tr, en, zh, de, fr });

export type Plan = {
  id: string;
  name: Localized;
  tagline: Localized;
  /** Aylık ödemede ₺/ay */
  monthly: number;
  /** Yıllık ödemede ₺/ay karşılığı */
  yearly: number;
  popular?: boolean;
  highlights: Localized[];
};

export const PLANS: Plan[] = [
  {
    id: "baslangic",
    name: L("Başlangıç", "Starter", "入门版", "Starter", "Démarreur"),
    tagline: L(
      "İlk siteniz ve kişisel projeleriniz için",
      "For your first site and personal projects",
      "适合第一个网站与个人项目", "Für Ihre erste Website und persönliche Projekte", "Pour votre premier site et vos projets personnels",
    ),
    monthly: 49,
    yearly: 39,
    highlights: [
      L("1 web sitesi", "1 website", "1 个网站", "1 Website", "1 site Web"),
      L("10 GB SSD disk", "10 GB SSD storage", "10 GB SSD 存储", "10 GB SSD Speicher", "10 Go de stockage SSD"),
      L("Ücretsiz SSL sertifikası", "Free SSL certificate", "免费 SSL 证书", "Kostenloses SSL-Zertifikat", "Certificat SSL gratuit"),
      L("Haftalık otomatik yedek", "Weekly automatic backups", "每周自动备份", "Wöchentliche automatische Sicherungen", "Sauvegardes automatiques hebdomadaires"),
      L("5 e-posta hesabı", "5 email accounts", "5 个邮箱账户", "5 E-Mail-Konten", "5 comptes de messagerie"),
    ],
  },
  {
    id: "profesyonel",
    name: L("Profesyonel", "Professional", "专业版", "Beruflich", "Professionnel"),
    tagline: L(
      "Büyüyen siteler için en çok tercih edilen",
      "The most popular choice for growing sites",
      "成长型网站的热门之选", "Die beliebteste Wahl für wachsende Websites", "Le choix le plus populaire pour les sites en croissance",
    ),
    monthly: 129,
    yearly: 99,
    popular: true,
    highlights: [
      L("10 web sitesi", "10 websites", "10 个网站", "10 Websites", "10 sites Web"),
      L("50 GB SSD disk", "50 GB SSD storage", "50 GB SSD 存储", "50 GB SSD Speicher", "Stockage SSD de 50 Go"),
      L("LiteSpeed + ücretsiz CDN", "LiteSpeed + free CDN", "LiteSpeed + 免费 CDN", "LiteSpeed + kostenloses CDN", "LiteSpeed + CDN gratuit"),
      L("Günlük otomatik yedek", "Daily automatic backups", "每日自动备份", "Tägliche automatische Sicherungen", "Sauvegardes automatiques quotidiennes"),
      L("Otomatik proje algılama", "Automatic project detection", "自动识别项目", "Automatische Projekterkennung", "Détection automatique du projet"),
    ],
  },
  {
    id: "isletme",
    name: L("İşletme", "Business", "企业版", "Unternehmen", "Entreprises"),
    tagline: L(
      "E-ticaret ve yoğun trafikli projeler",
      "E-commerce and high-traffic projects",
      "电商与高流量项目", "E-Commerce und verkehrsstarke Projekte", "Commerce électronique et projets à fort trafic",
    ),
    monthly: 279,
    yearly: 219,
    highlights: [
      L("50 web sitesi", "50 websites", "50 个网站", "50 Websites", "50 sites Web"),
      L("150 GB SSD disk", "150 GB SSD storage", "150 GB SSD 存储", "150 GB SSD Speicher", "Stockage SSD de 150 GB"),
      L("Redis önbellek + staging", "Redis cache + staging", "Redis 缓存 + 预发布环境", "Cache + Staging wiederholen", "Redis cache + mise en scène"),
      L("Saatlik yedek", "Hourly backups", "每小时备份", "Stündliche Sicherungen", "Sauvegardes horaires"),
      L("Öncelikli destek", "Priority support", "优先支持", "Vorrangige Unterstützung", "Appui prioritaire"),
    ],
  },
  {
    id: "kurumsal",
    name: L("Kurumsal", "Enterprise", "旗舰版", "Unternehmen", "Entreprise"),
    tagline: L(
      "Ayrılmış kaynak ve SLA garantisi",
      "Dedicated resources with an SLA guarantee",
      "独享资源与 SLA 保障", "Dedizierte Mittel mit SLA-Garantie", "Ressources dédiées avec une garantie SLA",
    ),
    monthly: 649,
    yearly: 499,
    highlights: [
      L("Sınırsız web sitesi", "Unlimited websites", "无限网站", "Unbegrenzte Websites", "Sites Web illimités"),
      L("400 GB SSD disk", "400 GB SSD storage", "400 GB SSD 存储", "400 GB SSD Speicher", "Stockage SSD de 400 Go"),
      L("Ayrılmış CPU ve RAM", "Dedicated CPU and RAM", "独享 CPU 与内存", "Dedizierte CPU und RAM", "CPU et RAM dédiés"),
      L("%99,9 SLA taahhüdü", "99.9% SLA commitment", "99.9% SLA 承诺", "99,9% SLA-Verpflichtung", "Engagements au titre de l'ALS à 99,9 %"),
      L("Özel müşteri temsilcisi", "Dedicated account manager", "专属客户经理", "Dedizierter Kontomanager", "Gestionnaire de compte spécialisé"),
    ],
  },
];

export type ComparisonValue = boolean | Localized;

export type ComparisonGroup = {
  title: Localized;
  rows: Array<{
    label: Localized;
    /** PLANS ile aynı sırada: Başlangıç, Profesyonel, İşletme, Kurumsal */
    values: [ComparisonValue, ComparisonValue, ComparisonValue, ComparisonValue];
  }>;
};

/** Sık tekrar eden değerler. */
const UNLIMITED = L("Sınırsız", "Unlimited", "无限", "Unbegrenzt", "Illimité");
const num = (value: string): Localized => L(value, value, value, value, value);

export const COMPARISON_GROUPS: ComparisonGroup[] = [
  {
    title: L("Kaynaklar", "Resources", "资源", "Ressourcen", "Ressources"),
    rows: [
      {
        label: L("Web sitesi sayısı", "Number of websites", "网站数量", "Anzahl der Websites", "Nombre de sites Web"),
        values: [num("1"), num("10"), num("50"), UNLIMITED],
      },
      {
        label: L("SSD disk alanı", "SSD storage", "SSD 存储空间", "SSD-Speicherung", "Stockage SSD"),
        values: [num("10 GB"), num("50 GB"), num("150 GB"), num("400 GB")],
      },
      {
        label: L("Aylık trafik", "Monthly traffic", "月流量", "Monatlicher Verkehr", "Trafic mensuel"),
        values: [
          num("100 GB"),
          num("1 TB"),
          num("5 TB"),
          L("Adil kullanım", "Fair use", "合理使用", "Faire Nutzung", "Utilisation équitable"),
        ],
      },
      {
        label: L("Veritabanı", "Databases", "数据库", "Datenbanken", "Bases de données"),
        values: [num("2"), num("25"), UNLIMITED, UNLIMITED],
      },
      {
        label: L("E-posta hesabı", "Email accounts", "邮箱账户", "E-Mail-Konten", "Comptes de courrier électronique"),
        values: [num("5"), num("50"), UNLIMITED, UNLIMITED],
      },
      {
        label: L("Ayrılmış CPU / RAM", "Dedicated CPU / RAM", "独享 CPU / 内存", "Dedizierte CPU / RAM", "CPU / RAM dédié"),
        values: [false, false, num("2 vCPU / 4 GB"), num("4 vCPU / 8 GB")],
      },
    ],
  },
  {
    title: L("Performans", "Performance", "性能", "Leistung", "Résultats"),
    rows: [
      {
        label: L("LiteSpeed web sunucusu", "LiteSpeed web server", "LiteSpeed 网页服务器", "LiteSpeed Webserver", "Serveur web LiteSpeed"),
        values: [true, true, true, true],
      },
      {
        label: L("HTTP/3 ve Brotli sıkıştırma", "HTTP/3 and Brotli compression", "HTTP/3 与 Brotli 压缩", "HTTP/3 und Brotli-Komprimierung", "compression HTTP/3 et Brotli"),
        values: [true, true, true, true],
      },
      {
        label: L("Ücretsiz global CDN", "Free global CDN", "免费全球 CDN", "Kostenlose globale CDN", "CDN mondial gratuit"),
        values: [false, true, true, true],
      },
      {
        label: L("Redis / Memcached önbellek", "Redis / Memcached cache", "Redis / Memcached 缓存", "Redis / Memcached Cache", "Redis / cache memcached"),
        values: [false, false, true, true],
      },
      {
        label: L("Sunucu lokasyonu", "Server location", "服务器机房", "Standort des Servers", "Emplacement du serveur"),
        values: [
          L("Türkiye", "Türkiye", "土耳其", "Türkiye", "Türkiye"),
          L("Türkiye + AB", "Türkiye + EU", "土耳其 + 欧盟", "Türkiye + EU", "Türkiye + UE"),
          L("Türkiye + AB + ABD", "Türkiye + EU + US", "土耳其 + 欧盟 + 美国", "Türkiye + EU + USA", "Türkiye + UE + États-Unis"),
          L("Tümü + özel", "All + custom", "全部 + 定制", "Alle + benutzerdefinierten", "Tous + personnalisés"),
        ],
      },
    ],
  },
  {
    title: L("Güvenlik ve Yedekleme", "Security and Backups", "安全与备份", "Sicherheit und Sicherungen", "Sécurité et sauvegarde"),
    rows: [
      {
        label: L("Ücretsiz SSL (otomatik yenileme)", "Free SSL (auto-renewing)", "免费 SSL（自动续期）", "Kostenlose SSL (Auto-Erneuerung)", "SSL gratuit (renouvellement automatique)"),
        values: [true, true, true, true],
      },
      {
        label: L("Otomatik yedekleme", "Automatic backups", "自动备份", "Automatische Sicherungen", "Sauvegardes automatiques"),
        values: [
          L("Haftalık", "Weekly", "每周", "Wöchentlich", "Hebdomadaire"),
          L("Günlük", "Daily", "每日", "Täglich", "Tous les jours"),
          L("Saatlik", "Hourly", "每小时", "Stündlich", "Heures"),
          L("Saatlik", "Hourly", "每小时", "Stündlich", "Heures"),
        ],
      },
      {
        label: L("Yedek saklama süresi", "Backup retention", "备份保留时长", "Sicherungsretention", "Conservation des sauvegardes"),
        values: [
          L("7 gün", "7 days", "7 天", "7 Tage", "7 jours"),
          L("30 gün", "30 days", "30 天", "30 Tage", "30 jours"),
          L("90 gün", "90 days", "90 天", "90 Tage", "90 jours"),
          L("180 gün", "180 days", "180 天", "180 Tage", "180 jours"),
        ],
      },
      {
        label: L("Web uygulama güvenlik duvarı (WAF)", "Web application firewall (WAF)", "Web 应用防火墙 (WAF)", "Webanwendungs-Firewall (WAF)", "Pare-feu pour les applications Web (WAF)"),
        values: [false, true, true, true],
      },
      {
        label: L("DDoS koruması", "DDoS protection", "DDoS 防护", "DDoS-Schutz", "Protection DDoS"),
        values: [
          L("Temel", "Basic", "基础", "Grundlegende", "Données de base"),
          L("Gelişmiş", "Advanced", "进阶", "Erweitert", "Avancé"),
          L("Gelişmiş", "Advanced", "进阶", "Erweitert", "Avancé"),
          L("Kurumsal", "Enterprise", "企业级", "Unternehmen", "Entreprise"),
        ],
      },
      {
        label: L("Kötü amaçlı yazılım taraması", "Malware scanning", "恶意软件扫描", "Malware-Scanning", "Numérisation de logiciels malveillants"),
        values: [false, true, true, true],
      },
    ],
  },
  {
    title: L("Geliştirici Araçları", "Developer Tools", "开发者工具", "Entwickler-Werkzeuge", "Outils de développement"),
    rows: [
      {
        label: L("cPanel yönetim paneli", "cPanel control panel", "cPanel 控制面板", "cPanel-Bedienpult", "cPanneau de commande du panneau"),
        values: [true, true, true, true],
      },
      { label: L("SSH erişimi", "SSH access", "SSH 访问", "SSH-Zugang", "Accès SSH"), values: [false, true, true, true] },
      { label: L("Git ile dağıtım", "Git deployment", "Git 部署", "Einsatz von Git", "Déploiement Git"), values: [false, true, true, true] },
      {
        label: L("Staging (test) ortamı", "Staging environment", "预发布环境", "Staging-Umgebung", "Environnement stable"),
        values: [false, false, true, true],
      },
      {
        label: L("Node.js / Python / PHP sürüm seçimi", "Node.js / Python / PHP versions", "Node.js / Python / PHP 版本选择", "Node.js / Python / PHP-Versionen", "Node.js / Python / Versions PHP"),
        values: [
          num("PHP"),
          num("PHP + Node"),
          L("Tümü", "All", "全部", "Alle", "Tous"),
          L("Tümü", "All", "全部", "Alle", "Tous"),
        ],
      },
      {
        label: L("Cron görevleri", "Cron jobs", "定时任务", "Cron-Jobs", "Emplois en Cron"),
        values: [num("2"), num("20"), UNLIMITED, UNLIMITED],
      },
    ],
  },
  {
    title: L("Destek", "Support", "支持", "Support", "Assistance"),
    rows: [
      {
        label: L("7/24 canlı destek", "24/7 live support", "7×24 在线支持", "24/7 Live-Unterstützung", "Soutien en direct 24h/24 et 7j/7"),
        values: [true, true, true, true],
      },
      {
        label: L(
          "Otomatik proje algılama ve kurulum",
          "Automatic project detection and setup",
          "自动识别项目并完成部署", "Automatische Projekterkennung und -einrichtung", "Détection et configuration automatiques du projet",
        ),
        values: [true, true, true, true],
      },
      {
        label: L("Öncelikli kuyruk", "Priority queue", "优先队列", "Prioritätswarteschlange", "file d'attente prioritaire"),
        values: [false, false, true, true],
      },
      {
        label: L("SLA taahhüdü", "SLA commitment", "SLA 承诺", "Verpflichtung der SLA", "Engagement de l'ALS"),
        values: [
          false,
          false,
          L("%99,9", "99.9%", "99.9%", "99.9%", "99.9%"),
          L("%99,9 + kredi", "99.9% + credits", "99.9% + 服务抵扣", "99,9% + Kredite", "99,9% + crédits"),
        ],
      },
      {
        label: L("Özel müşteri temsilcisi", "Dedicated account manager", "专属客户经理", "Dedizierter Kontomanager", "Gestionnaire de compte spécialisé"),
        values: [false, false, false, true],
      },
    ],
  },
];

export function formatPrice(value: number, lang: Language = "tr", currency = "TRY"): string {
  const symbol = currency === "USD" ? "$" : currency === "TRY" ? "₺" : currency === "EUR" ? "€" : `${currency} `;
  return `${symbol}${formatNumber(value, lang)}`;
}

export const currencyForCountry = (country?: string | null) =>
  ["tr", "turkey", "turkiye", "türkiye"].includes(String(country || "").trim().toLocaleLowerCase("tr-TR"))
    ? "TRY"
    : "USD";

/**
 * Yıllık ödemede en yüksek indirim oranı — pazarlama rozetinde gösterilir.
 * Sabit bir sayı yazmak yerine veriden hesaplanıyor: fiyatlar değişince
 * rozet kendiliğinden doğru kalır. Aşağı yuvarlanır, böylece hiçbir zaman
 * gerçekte verilenden fazlası vaat edilmez.
 */
export function maxYearlyDiscount(): number {
  return Math.floor(
    Math.max(...PLANS.map((plan) => (1 - plan.yearly / plan.monthly) * 100)),
  );
}
