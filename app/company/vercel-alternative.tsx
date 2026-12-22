import { Check, Minus } from "lucide-react";
import { Link, useLocation } from "react-router";
import type { Route } from "./+types/vercel-alternative";
import { ENTRY_SIGNUP_PATH } from "../data/offer-copy";
import PageShell from "../components/page-shell";
import StructuredData from "../components/structured-data";
import { usePreferences } from "../i18n/context";
import { canonicalTag, ogTags, langFromMatches } from "../i18n/meta";
import { comparedTo } from "../docs/comparisons";
import { VERCEL_PAGE_MODIFIED, vercelAlternateTags } from "./vercel-alternates";
import { decisionCopy } from "./vercel-decision";
import { guidesDe } from "./i18n-de";
import { guidesFr } from "./i18n-fr";
import { guidesZh } from "./i18n-zh";
import { listCopy, MCP_REPO_URL } from "./vercel-list";
import { alternativeSources } from "../docs/comparisons";

const content = {
  tr: {
    title: "Vercel Alternatifi (2026): Hangisi Ne Zaman? — DeployVera",
    description: "Vercel alternatifleri: Netlify, Render, Railway, Fly.io, Coolify ve DeployVera hangi projeye uygun? Kaynaklı karşılaştırma, TL paketler, Docker ve AI ile yayın.",
    eyebrow: "DeployVera PaaS · Vercel alternatifi",
    heading: "Vercel alternatifi arayanlar için: hangi platform ne zaman?",
    intro: "Her proje aynı dağıtım modeline ihtiyaç duymaz. Bu sayfada Vercel’e alternatif olabilecek altı seçeneği tek tek ele alıyor, ardından DeployVera ile Vercel’i Docker iş yükleri açısından karşılaştırıyoruz. DeployVera, GitHub veya GitLab’daki Docker uygulamasını görünür limitler ve TL paket fiyatıyla çalıştırmak isteyenler içindir.",
    pricing: "Paketleri incele",
    startFree: "Ücretsiz hesap oluştur",
    fitHeading: "Yönetilen Docker ne zaman uygun?",
    fit: ["Projeniz Dockerfile kullanıyorsa veya desteklenen bir projeyi platformun paketlemesini istiyorsanız.", "Node.js veya Python API’niz sürekli çalışan bir süreç gerektiriyorsa.", "CPU, RAM, SSD ve uygulama sınırlarını paket seçerken görmek istiyorsanız.", "Build çıktısı ve uygulama loglarını aynı panelde izlemek istiyorsanız."],
    comparisonHeading: "DeployVera ve Vercel: hangi projeye hangisi uygun?",
    comparisonLead: "Bu tablo bir “her koşulda daha iyi” iddiası değildir. Özellikler ve fiyatlar değişebilir; karar vermeden önce Vercel’in güncel resmi kaynaklarını kontrol edin.",
    caption: "DeployVera ve Vercel kullanım modeli karşılaştırması",
    category: "Konu",
    rows: [
      ["Dağıtım yaklaşımı", "GitHub veya GitLab’dan yönetilen Docker uygulaması", "Framework akışları ve Functions; Docker konteynerleri (beta) HTTP uygulamalarını boşta sıfıra ölçeklenen fonksiyon olarak çalıştırır, Daemons (beta) sürekli çalışan worker sağlar"],
      ["Kaynak ve ücret", "Aylık pakette CPU, RAM, SSD ve uygulama sınırları", "Ürüne göre limitler ve bazı kullanım bazlı ücretler; sabit CDN seçeneği de var"],
      ["Yayın ve izleme", "Build ve uygulama logları; tutulan başarılı imaja sınırlı geri dönüş", "Önizleme dağıtımları, loglar ve anında geri dönüş"],
      ["En uygun kullanım", "Belirli kaynaklarla çalışan Docker web/API projesi", "Frontend, önizleme ve otomatik ölçekleme öncelikli proje"],
    ],
    sources: "Vercel kaynakları:", dockerSource: "Dockerfile desteği", pricingSource: "fiyatlandırma", deploymentsSource: "dağıtımlar",
    costHeading: "Öngörülebilir fiyat burada ne demek?",
    costBody: "DeployVera aylık paket fiyatını CPU, RAM, SSD ve uygulama sınırlarıyla birlikte gösterir. Seçtiğiniz paketin kapsamını satın almadan önce görürsünüz.",
    costLink: "Canlı paketleri incele",
    limitsHeading: "DeployVera’nın henüz sunmadıkları",
    limits: ["Her iş yükünün Vercel’den daha ucuza çalışacağı iddia edilmez.", "Zamanlanmış yedek PostgreSQL, MySQL ve MongoDB için vardır, indirme ve dosyadan geri yükleme yalnız PostgreSQL içindir. Zamanlanmış yedeklerin herhangi birini panelden geri yükleyebilirsiniz. Docker Compose dosyaları olduğu gibi çalıştırılmaz.", "Geri dönüş yalnız imajı sunucuda tutulan başarılı uygulama sürümleri için geçerlidir; veritabanı ve kalıcı dosyalar geri alınmaz."],
    ctaHeading: "DeployVera’yı gerçek bir projede deneyin.",
    motto: "Gönder. Yayınla. Bitti.",
    ctaBody: "Ücretsiz paketle ilk uygulamanızı kart girmeden yayınlayın. Ücretli paketlerin fiyatları ve sınırları canlı katalogdadır.",
    ctaButton: "Ücretsiz hesap oluştur",
  },
  en: {
    title: "Vercel Alternatives for Docker & Always-On Apps (2026)",
    description: "Vercel alternatives compared: Netlify, Render, Railway, Fly.io, Coolify and DeployVera. Sourced facts, TRY plans, Docker and deploys from AI agents.",
    eyebrow: "DeployVera PaaS · Vercel alternative",
    heading: "Vercel alternative: which platform fits, and when?",
    intro: "No single platform replaces Vercel for every project. This page goes through six options one by one, then compares DeployVera with Vercel for Docker workloads. DeployVera turns a GitHub or GitLab repository into a managed Docker deployment with visible limits and a clear monthly plan.",
    pricing: "See DeployVera pricing",
    startFree: "Create a free account",
    fitHeading: "When is managed Docker a good fit?",
    fit: ["You already have a Dockerfile or want the platform to package a supported project.", "Your Node.js or Python API needs a continuously running process.", "You want CPU, memory, SSD and application limits stated before you buy.", "You need build output and application logs together in one panel."],
    comparisonHeading: "DeployVera vs Vercel: which fits your project?",
    comparisonLead: "This is a fit comparison, not a claim that one platform is universally better. Capabilities and pricing can change; check Vercel’s current official sources before deciding.",
    caption: "DeployVera and Vercel platform fit comparison",
    category: "Category",
    rows: [
      ["Deployment model", "Managed Docker app from GitHub or GitLab", "Framework workflows and Functions; Docker containers (beta) run HTTP apps as functions that scale to zero when idle, and Daemons (beta) run always-on workers"],
      ["Resources and cost", "Monthly plan shows CPU, RAM, SSD and app limits", "Product-specific limits and some usage-based charges; a flat-rate CDN option exists"],
      ["Deploy and observe", "Build and app logs; limited rollback to retained successful images", "Preview deployments, logs and instant rollback"],
      ["Best fit", "Docker web/API app with defined resources", "Frontend, previews and automatic scaling as priorities"],
    ],
    sources: "Vercel sources:", dockerSource: "Dockerfile support", pricingSource: "pricing", deploymentsSource: "deployments",
    costHeading: "What predictable pricing means here",
    costBody: "DeployVera publishes the monthly plan price alongside CPU, memory, SSD and application limits. You can review the selected plan’s scope before buying.",
    costLink: "Review live plans",
    limitsHeading: "What DeployVera does not promise",
    limits: ["No claim that every workload costs less than Vercel.", "Scheduled backups exist for PostgreSQL, MySQL and MongoDB, download and restore from a file are PostgreSQL-only, any scheduled backup can be restored from the panel; Docker Compose files are not run as-is.", "Rollback is limited to successful application versions whose images remain on the server; databases and persistent files are not restored."],
    ctaHeading: "Try DeployVera on a real project.",
    motto: "Git · Build · Live",
    ctaBody: "Deploy your first application on the free plan without entering a card. Paid plan prices and limits are in the live catalog.",
    ctaButton: "Create a free account",
  },
 de: {
    title: "DeployVera: PaaS mit festen Preisen und Vercel-Alternative",
    description: "DeployVera und Vercel im Vergleich: Docker-Deployments, sichtbare Ressourcenlimits, Build-Protokolle und planbare Monatspreise.",
    eyebrow: "DeployVera PaaS · Vercel-Alternative",
    heading: "Die Vercel-Alternative für Docker, mit planbaren Preisen",
    intro: "DeployVera macht aus einem GitHub- oder GitLab-Repository ein verwaltetes Docker-Deployment mit festen Limits für CPU, RAM, Speicher und Anwendungen. Gedacht für Teams, denen ein klarer Monatstarif lieber ist.",
    pricing: "Preise ansehen",
    startFree: "Kostenloses Konto erstellen",
    fitHeading: "Wann ist verwaltetes Docker die richtige Wahl?",
    fit: ["Sie haben schon ein Dockerfile, oder die Plattform soll ein unterstütztes Projekt selbst paketieren.", "Ihre Node.js- oder Python-API braucht einen dauerhaft laufenden Prozess.", "Sie wollen CPU, RAM, SSD und Anwendungslimits vor dem Kauf kennen.", "Sie wollen Build- und Anwendungsprotokolle in einem Panel sehen."],
    comparisonHeading: "DeployVera oder Vercel: Was passt zu Ihrem Projekt?",
    comparisonLead: "Der Vergleich zeigt, wofür sich welche Plattform eignet; keine ist in allem besser. Funktionen und Preise ändern sich, prüfen Sie vor der Entscheidung die aktuellen Angaben von Vercel.",
    caption: "Eignung von DeployVera und Vercel im Vergleich",
    category: "Kategorie",
    rows: [
      ["Art des Deployments", "Verwaltete Docker-App aus GitHub oder GitLab", "Framework-Workflows und Functions; HTTP-Server aus einem Dockerfile werden ebenfalls unterstützt"],
      ["Ressourcen und Kosten", "Monatstarif mit Limits für CPU, RAM, SSD und Apps", "Limits je Produkt und teils nutzungsabhängige Gebühren; fürs CDN gibt es auch eine Pauschale"],
      ["Deployment und Überwachung", "Build- und App-Protokolle; begrenztes Rollback auf aufbewahrte erfolgreiche Images", "Vorschau-Deployments, Protokolle und sofortiges Rollback"],
      ["Besonders geeignet für", "Docker-Web-App oder API mit festen Ressourcen", "Projekte, bei denen Frontend, Vorschauen und automatische Skalierung zählen"],
    ],
    sources: "Vercel-Quellen:", dockerSource: "Unterstützung von Dockerfiles", pricingSource: "Preisgestaltung", deploymentsSource: "Bereitstellungen",
    costHeading: "Was „planbare Preise“ hier heißt",
    costBody: "DeployVera nennt den Monatspreis zusammen mit CPU, RAM, SSD und Anwendungslimits. Was der Tarif umfasst, sehen Sie vor dem Kauf.",
    costLink: "Aktuelle Tarife ansehen",
    limitsHeading: "Was DeployVera nicht verspricht",
    limits: ["Wir behaupten nicht, dass jede Last günstiger läuft als bei Vercel.", "Geplante Backups gibt es für PostgreSQL, MySQL und MongoDB, Download und Wiederherstellung aus einer Datei nur für PostgreSQL, jedes geplante Backup lässt sich im Panel wiederherstellen; Docker-Compose-Dateien werden nicht unverändert ausgeführt.", "Rollback beschränkt sich auf erfolgreiche Anwendungsversionen, deren Images noch auf dem Server liegen; Datenbanken und persistente Dateien werden nicht wiederhergestellt."],
    ctaHeading: "Probieren Sie DeployVera mit einem echten Projekt aus.",
    motto: "Git · Build · Live",
    ctaBody: "Stellen Sie Ihre erste Anwendung im kostenlosen Tarif ohne Karte bereit. Preise und Limits der Bezahltarife stehen im Live-Katalog.",
    ctaButton: "Kostenloses Konto erstellen",
  },
 fr: {
    title: "DeployVera : PaaS à prix fixe et alternative à Vercel",
    description: "DeployVera face à Vercel : déploiement Docker, limites de ressources affichées, journaux de build et prix mensuels prévisibles.",
    eyebrow: "DeployVera PaaS · Alternative à Vercel",
    heading: "L’alternative à Vercel pour Docker, à prix prévisible",
    intro: "DeployVera transforme un dépôt GitHub ou GitLab en déploiement Docker géré, avec des limites annoncées pour le CPU, la mémoire, le stockage et le nombre d’applications. Pour les équipes qui préfèrent un forfait mensuel lisible.",
    pricing: "Voir les tarifs",
    startFree: "Créer un compte gratuit",
    fitHeading: "Quand choisir un hébergement Docker géré ?",
    fit: ["Vous avez déjà un Dockerfile, ou vous voulez que la plateforme empaquette un projet pris en charge.", "Votre API Node.js ou Python doit tourner en permanence.", "Vous voulez connaître CPU, mémoire, SSD et limite d’applications avant d’acheter.", "Vous voulez les journaux de build et d’application dans le même panneau."],
    comparisonHeading: "DeployVera ou Vercel : lequel convient à votre projet ?",
    comparisonLead: "On compare ici ce à quoi chaque plateforme convient ; aucune n’est meilleure en tout. Fonctions et prix évoluent : vérifiez les sources officielles de Vercel avant de décider.",
    caption: "DeployVera et Vercel : à quoi chacun convient",
    category: "Catégorie",
    rows: [
      ["Modèle de déploiement", "Application Docker gérée à partir de GitHub ou GitLab", "Workflows de frameworks et Functions ; les serveurs HTTP fournis par un Dockerfile sont aussi pris en charge"],
      ["Ressources et coût", "Forfait mensuel avec limites de CPU, RAM, SSD et applications", "Limites propres à chaque produit et certains frais à l’usage ; le CDN existe aussi au forfait"],
      ["Déploiement et suivi", "Journaux de build et d’application ; retour arrière limité aux images réussies conservées", "Déploiements de prévisualisation, journaux et retour arrière immédiat"],
      ["Idéal pour", "Une application web ou une API sous Docker, aux ressources définies", "Un projet centré sur le front-end, les prévisualisations et la mise à l’échelle automatique"],
    ],
    sources: "Sources Vercel :", dockerSource: "Prise en charge de Dockerfile", pricingSource: "prix", deploymentsSource: "déploiements",
    costHeading: "Ce que « prix prévisible » veut dire ici",
    costBody: "DeployVera affiche le prix mensuel avec le CPU, la mémoire, le stockage SSD et la limite d’applications. Vous savez ce que couvre le forfait avant de l’acheter.",
    costLink: "Voir les forfaits actuels",
    limitsHeading: "Ce que DeployVera ne promet pas",
    limits: ["Nous n’affirmons pas que tout projet coûtera moins cher que chez Vercel.", "Les sauvegardes planifiées existent pour PostgreSQL, MySQL et MongoDB, le téléchargement et la restauration depuis un fichier uniquement pour PostgreSQL, toute sauvegarde planifiée peut être restaurée depuis le panneau ; les fichiers Docker Compose ne sont pas exécutés tels quels.", "Le retour arrière ne vaut que pour les versions réussies dont l’image est encore sur le serveur ; les bases de données et les fichiers persistants ne sont pas restaurés."],
    ctaHeading: "Essayez DeployVera sur un vrai projet.",
    motto: "Git · Build · Live",
    ctaBody: "Déployez votre première application avec l’offre gratuite, sans carte bancaire. Les prix et limites des forfaits payants figurent dans le catalogue en direct.",
    ctaButton: "Créer un compte gratuit",
  },
  zh: {
    title: "DeployVera：定价清晰的 PaaS 与 Vercel 替代方案",
    description: "比较 DeployVera 与 Vercel 的 Docker 部署方式、资源限制、构建日志和月付套餐。",
    eyebrow: "DeployVera PaaS · Vercel 替代方案",
    heading: "面向 Docker 应用、定价清晰的 Vercel 替代方案",
    intro: "DeployVera 将 GitHub 或 GitLab 仓库部署为托管 Docker 应用，并明确列出 CPU、内存、存储和应用数量限制。适合希望提前了解月付套餐范围的团队。",
    pricing: "查看 DeployVera 套餐",
    startFree: "创建免费账户",
    fitHeading: "何时适合使用托管 Docker？",
    fit: ["项目已有 Dockerfile，或希望平台为受支持的项目完成打包。", "Node.js 或 Python API 需要持续运行的进程。", "希望购买前了解 CPU、内存、SSD 和应用数量限制。", "希望在同一面板查看构建输出和应用日志。"],
    comparisonHeading: "DeployVera 与 Vercel：哪种更适合你的项目？",
    comparisonLead: "此表用于比较适用场景，并不表示某个平台适合所有项目。功能和价格可能变化；决定前请查看 Vercel 的最新官方资料。",
    caption: "DeployVera 与 Vercel 适用场景对比",
    category: "对比项",
    rows: [
      ["部署方式", "从 GitHub 或 GitLab 部署托管 Docker 应用", "框架工作流和 Functions；Docker 容器（测试版）以空闲时缩容到零的函数形式运行 HTTP 应用，Daemons（测试版）提供常驻 worker"],
      ["资源与费用", "月付套餐列明 CPU、内存、SSD 和应用数量限制", "按产品设限，部分项目按用量计费；也提供固定价格的 CDN 选项"],
      ["部署与监控", "构建和应用日志；可有限回退到仍保留镜像的成功版本", "预览部署、日志和即时回退"],
      ["适用场景", "需要明确资源边界的 Docker Web/API 应用", "优先考虑前端、预览和自动扩缩容的项目"],
    ],
    sources: "Vercel 官方资料：", dockerSource: "Dockerfile 支持", pricingSource: "定价", deploymentsSource: "部署",
    costHeading: "这里的定价清晰意味着什么？",
    costBody: "DeployVera 同时公布月付价格以及 CPU、内存、SSD 和应用数量限制。购买前即可查看所选套餐的范围。",
    costLink: "查看当前套餐",
    limitsHeading: "DeployVera 目前不承诺什么？",
    limits: ["不保证所有工作负载都比 Vercel 便宜。", "定时备份适用于 PostgreSQL、MySQL 和 MongoDB，下载和从文件恢复仅限 PostgreSQL，可从任意定时备份在面板中恢复；Docker Compose 文件不会原样运行。", "仅能回退到服务器仍保留镜像的成功应用版本；数据库和持久化文件不会恢复。"],
    ctaHeading: "用真实项目体验 DeployVera。",
    motto: "推送。部署。完成。",
    ctaBody: "无需银行卡，即可用免费套餐部署第一个应用。付费套餐的价格与限制见实时目录。",
    ctaButton: "创建免费账户",
  },
} as const;

const RETRIEVED_WORD = { tr: "erişim", en: "retrieved", de: "abgerufen", fr: "consulté le", zh: "访问日期" } as const;
const REVIEWED_WORD = { tr: "Son gözden geçirme", en: "Last reviewed", de: "Zuletzt geprüft", fr: "Dernière révision", zh: "最后审阅" } as const;
const RETRIEVED_AT = comparedTo[0].sources[0].retrievedAt;

const faqByLanguage = {
  tr: {
    heading: "Vercel alternatifi hakkında sık sorulan sorular",
    items: [
      ["DeployVera hangi durumda Vercel alternatifi olabilir?", "Sürekli çalışan Node.js veya Python API’niz, Dockerfile’ınız ya da belirli CPU ve RAM sınırlarıyla çalıştırmak istediğiniz bir web uygulamanız varsa yönetilen Docker modeli uygun olabilir."],
      ["DeployVera doğrudan Dockerfile çalıştırıyor mu?", "Evet. Git deposundaki Dockerfile ile dağıtım yapabilir veya desteklenen projelerde otomatik paketleme seçeneklerinden birini kullanabilirsiniz."],
      ["Vercel’den DeployVera’ya geçerken kodu değiştirmek gerekir mi?", "Projeye göre değişir. Dockerfile kullanan bir HTTP uygulamasında çoğunlukla depo, port ve ortam değişkenlerini tanımlamak yeterlidir. Vercel’e özel Functions veya platform API’leri kullanıyorsanız bunları uzun yaşayan uygulama modeline uyarlamanız gerekebilir."],
    ],
  },
  en: {
    heading: "Frequently asked questions about Vercel alternatives",
    items: [
      ["When can DeployVera be a Vercel alternative?", "Managed Docker can fit when you run a continuously available Node.js or Python API, already use a Dockerfile, or want explicit CPU and memory limits for a web application."],
      ["Does DeployVera run a Dockerfile directly?", "Yes. You can deploy the Dockerfile in your Git repository or use an automatic packaging option for a supported project."],
      ["Do I need to change code when moving from Vercel?", "It depends on the project. A Dockerized HTTP application usually needs its repository, port and environment variables configured. Vercel-specific Functions or platform APIs may need to be adapted to a long-running application model."],
    ],
  },
  de: {
    heading: "Häufige Fragen zu Vercel-Alternativen",
    items: [
      ["Wann kann DeployVera eine Vercel-Alternative sein?", "Managed Docker passt zu dauerhaft laufenden APIs, Dockerfile-Projekten und Anwendungen mit klaren CPU- und RAM-Grenzen."],
      ["Führt DeployVera ein Dockerfile direkt aus?", "Ja. Sie können das Dockerfile im Git-Repository bereitstellen oder eine automatische Paketierung für unterstützte Projekte verwenden."],
      ["Muss ich beim Wechsel Code ändern?", "Das hängt vom Projekt ab. Vercel-spezifische Functions oder Plattform-APIs müssen möglicherweise an ein dauerhaft laufendes Anwendungsmodell angepasst werden."],
      ["Sind die Preise fest?", "Der Kaufablauf zeigt Monatspreis, CPU, RAM, SSD-Speicher und Anwendungslimits gemeinsam. Maßgeblich ist die aktuelle Paketseite."],
    ],
  },
  fr: {
    heading: "Questions fréquentes sur les alternatives à Vercel",
    items: [
      ["Quand DeployVera peut-il remplacer Vercel ?", "Docker géré convient aux API toujours actives, aux projets Dockerfile et aux applications qui nécessitent des limites CPU et RAM explicites."],
      ["DeployVera exécute-t-il directement un Dockerfile ?", "Oui. Vous pouvez déployer le Dockerfile du dépôt Git ou utiliser l’empaquetage automatique d’un projet pris en charge."],
      ["Faut-il modifier le code lors d’une migration ?", "Cela dépend du projet. Les Functions et API propres à Vercel peuvent devoir être adaptées à un modèle d’application à exécution continue."],
      ["Les prix sont-ils fixes ?", "Le parcours d’achat affiche ensemble le prix mensuel, le CPU, la RAM, le stockage SSD et les limites d’applications. La page des offres en direct fait foi."],
    ],
  },
  zh: {
    heading: "关于 Vercel 替代方案的常见问题",
    items: [
      ["DeployVera 何时适合作为 Vercel 替代方案？", "当项目需要持续运行的 API、Dockerfile，或明确的 CPU 与内存限制时，托管 Docker 模式可能更合适。"],
      ["DeployVera 能直接运行 Dockerfile 吗？", "可以。你可以部署 Git 仓库中的 Dockerfile，也可以为受支持的项目使用自动打包。"],
      ["从 Vercel 迁移需要修改代码吗？", "这取决于项目。基于 Docker 的 HTTP 应用通常只需配置仓库、端口和环境变量。使用 Vercel 专属 Functions 或平台 API 时，可能需要适配持续运行的应用模式。"],
      ["DeployVera 是固定价格吗？", "购买流程会同时显示月费、CPU、内存、SSD 存储和应用数量限制。当前价格以实时套餐页面为准。"],
    ],
  },
} as const;

const migrationByLanguage = {
  tr: { heading: "Vercel’den DeployVera’ya geçiş kontrol listesi", intro: "Sürekli çalışan bir web uygulaması veya API taşıyorsanız önce çalışma modelini doğrulayın. Çoğu Docker projesinde geçiş şu dört adımla başlar:", steps: ["Uygulamanın 0.0.0.0 adresinde ve tanımladığınız servis portunda dinlediğini doğrulayın.", "Dockerfile’ı veya desteklenen otomatik build yöntemini seçin.", "Ortam değişkenlerini koda eklemek yerine DeployVera panelinde tanımlayın.", "İlk dağıtımdan sonra build loglarını, uygulama loglarını ve kritik API uçlarını test edin."], guide: "Docker projesi yayınlama rehberini aç", comparison: "Serverless ve yönetilen Docker rehberini oku", author: "Yusuf Celal Çelik · DeployVera kurucusu" },
  en: { heading: "Vercel to DeployVera migration checklist", intro: "For a continuously running web app or API, confirm the runtime model first. Most Docker migrations start with these four steps:", steps: ["Make sure the app listens on 0.0.0.0 and the configured service port.", "Choose the repository Dockerfile or a supported automatic build method.", "Set environment variables in DeployVera instead of committing secrets.", "After the first deployment, test build logs, application logs and critical API endpoints."], guide: "Open the Docker deployment guide", comparison: "Read the serverless and managed Docker guide", author: "Yusuf Celal Çelik · Founder of DeployVera" },
  de: { heading: "Checkliste für den Wechsel zu DeployVera", intro: "Prüfen Sie bei einer dauerhaft laufenden Webanwendung oder API zuerst das Laufzeitmodell. Die meisten Docker-Migrationen beginnen mit diesen vier Schritten:", steps: ["Stellen Sie sicher, dass die Anwendung auf 0.0.0.0 und dem konfigurierten Port lauscht.", "Wählen Sie das Dockerfile oder eine unterstützte automatische Build-Methode.", "Hinterlegen Sie Umgebungsvariablen in DeployVera, statt Secrets einzuchecken.", "Testen Sie nach dem ersten Deployment Build-Logs, App-Logs und wichtige API-Endpunkte."], guide: "Docker-Bereitstellungsanleitung öffnen", comparison: "Serverless- und Managed-Docker-Anleitung lesen", author: "Yusuf Celal Çelik · Gründer von DeployVera" },
  fr: { heading: "Liste de contrôle pour migrer vers DeployVera", intro: "Pour une application web ou une API toujours active, vérifiez d’abord le modèle d’exécution. La plupart des migrations Docker commencent par ces quatre étapes :", steps: ["Vérifiez que l’application écoute sur 0.0.0.0 et sur le port configuré.", "Choisissez le Dockerfile du dépôt ou une méthode de build automatique prise en charge.", "Définissez les variables d’environnement dans DeployVera sans enregistrer les secrets dans le code.", "Après le premier déploiement, testez les logs de build, les logs applicatifs et les API critiques."], guide: "Ouvrir le guide de déploiement Docker", comparison: "Lire le guide serverless et Docker géré", author: "Yusuf Celal Çelik · Fondateur de DeployVera" },
  zh: { heading: "从 Vercel 迁移到 DeployVera 的检查清单", intro: "迁移持续运行的 Web 应用或 API 时，请先确认运行模式。大多数 Docker 迁移从以下四步开始：", steps: ["确认应用监听 0.0.0.0 和已配置的服务端口。", "选择仓库中的 Dockerfile 或受支持的自动构建方式。", "在 DeployVera 中设置环境变量，不要将密钥提交到代码仓库。", "首次部署后检查构建日志、应用日志和关键 API。"], guide: "打开 Docker 部署指南", comparison: "阅读 Serverless 与托管 Docker 指南", author: "Yusuf Celal Çelik · DeployVera 创始人" },
} as const;

export function meta({ matches }: Route.MetaArgs) {
  const lang = langFromMatches(matches);
  const { title, description } = content[lang];
  return [
    { title }, { name: "description", content: description }, canonicalTag("/vercel-alternative"),
    ...vercelAlternateTags(),
    ...ogTags({ title, description, path: "/vercel-alternative", lang }),
  ];
}

export function VercelAlternativePage() {
  const { lang } = usePreferences();
  const { pathname } = useLocation();
  const copy = content[lang];
  const local = lang === "de" ? guidesDe : lang === "fr" ? guidesFr : lang === "zh" ? guidesZh : null;
  const decisionLang = lang;
  const decision = local ? local.decision : decisionCopy[lang === "tr" ? "tr" : "en"];
  const baseFaq = faqByLanguage[lang];
  const list = local ? local.list : listCopy[lang === "tr" ? "tr" : "en"];
  const faq = decision ? { ...baseFaq, items: [...baseFaq.items, ...list.faq, ...decision.faq] } : baseFaq;
  const docsLang = lang === "tr" || local ? lang : "en";
  const prefix = local ? `/${lang}` : "";
  const guidePaths = lang === "tr" ? { netlify: "/tr/netlify-alternatifi", supabase: "/tr/supabase-gecis", agent: "/tr/claude-code-ile-deploy" } : { netlify: `${prefix}/netlify-alternative`, supabase: `${prefix}/supabase-migration`, agent: `${prefix}/deploy-from-claude-code` };
  const migration = migrationByLanguage[lang];
  return (
    <PageShell>
      <StructuredData value={{
        "@context": "https://schema.org",
        "@graph": [
          { "@type": "WebPage", name: copy.title, url: `https://deployvera.com${pathname}`, description: copy.description, inLanguage: lang, dateModified: VERCEL_PAGE_MODIFIED, author: { "@type": "Person", name: "Yusuf Celal Çelik", url: "https://yusufcelalcelik.com" }, reviewedBy: { "@type": "Person", name: "Yusuf Celal Çelik" } },
          { "@type": "BreadcrumbList", itemListElement: [
            { "@type": "ListItem", position: 1, name: "DeployVera", item: "https://deployvera.com/" },
            { "@type": "ListItem", position: 2, name: copy.heading, item: `https://deployvera.com${pathname}` },
          ] },
          { "@type": "FAQPage", mainEntity: faq.items.map(([question, answer]) => ({
            "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer },
          })) },
        ],
      }} />
      <article>
        <header className="border-b border-line bg-bg-2">
          <div className="mx-auto max-w-5xl px-5 py-20 sm:px-6 sm:py-28">
            <p className="nv-mono font-medium text-accent">{copy.eyebrow}</p>
            <h1 className="mt-5 max-w-4xl text-5xl leading-[1.02] tracking-[-0.055em] text-fg sm:text-7xl">{copy.heading}</h1>
            <p className="mt-7 max-w-3xl text-lg leading-8 text-fg-muted">{copy.intro}</p>
            <p className="mt-5 text-sm text-fg-subtle"><a href="https://yusufcelalcelik.com" rel="author" className="font-medium text-fg hover:text-accent">{migration.author}</a><span aria-hidden="true"> · </span>{REVIEWED_WORD[lang]}: <time dateTime={VERCEL_PAGE_MODIFIED}>{VERCEL_PAGE_MODIFIED}</time></p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link viewTransition to="/docker" className="nv-btn nv-btn-primary">{copy.pricing}</Link>
              <Link viewTransition to={ENTRY_SIGNUP_PATH} className="nv-btn nv-btn-ghost">{copy.startFree}</Link>
            </div>
          </div>
        </header>
        <div className="mx-auto max-w-5xl px-5 py-20 sm:px-6 sm:py-28">
          <section>
            <h2 className="text-3xl tracking-[-0.04em] text-fg sm:text-5xl">{copy.fitHeading}</h2>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">{copy.fit.map((item) => <div key={item} className="flex gap-3 rounded-2xl border border-line bg-surface p-5 text-sm leading-6 text-fg-muted"><Check className="mt-0.5 shrink-0 text-accent" size={18} />{item}</div>)}</div>
          </section>
          {decision && (
            <section className="mt-24" aria-labelledby="vercel-list-heading" lang={decisionLang}>
              <h2 id="vercel-list-heading" className="text-3xl tracking-[-0.04em] text-fg sm:text-5xl">{list.heading}</h2>
              <p className="mt-5 max-w-3xl leading-7 text-fg-muted">{list.lead}</p>
              <ul className="mt-8 grid gap-4 sm:grid-cols-2">
                {list.items.map(([name, text]) => <li key={name} className="rounded-2xl border border-line bg-surface p-5"><h3 className="text-base font-medium text-fg">{name}</h3><p className="mt-2 text-sm leading-6 text-fg-muted">{text}</p></li>)}
              </ul>
              <div className="mt-8 overflow-x-auto rounded-2xl border border-line">
                <table className="w-full min-w-[720px] border-collapse text-left">
                  <caption className="sr-only">{list.tableCaption}</caption>
                  <thead className="bg-elev"><tr>{list.columns.map((column) => <th key={column} scope="col" className="p-4 text-sm font-medium text-fg">{column}</th>)}</tr></thead>
                  <tbody>{list.rows.map((row) => <tr key={row.name} className="border-t border-line"><th scope="row" className="p-4 text-sm font-medium text-fg">{row.name}</th><td className="p-4 text-sm leading-6 text-fg-muted">{row.model} <a href={row.source} className="underline hover:text-accent">[{new URL(row.source).hostname}]</a></td><td className="p-4 text-sm leading-6 text-fg-muted">{row.bestWhen}</td></tr>)}</tbody>
                </table>
              </div>
              <p className="mt-4 text-sm leading-6 text-fg-subtle">{list.note} ({list.retrievedWord} {alternativeSources.netlifyPricing.retrievedAt})</p>
              <div className="mt-5 flex flex-wrap gap-x-6 gap-y-3">
                <Link viewTransition to={guidePaths.netlify} className="text-sm font-semibold text-accent underline underline-offset-4">{list.links.netlify}</Link>
                <Link viewTransition to={guidePaths.supabase} className="text-sm font-semibold text-accent underline underline-offset-4">{list.links.supabase}</Link>
              </div>
            </section>
          )}
          {decision && (
            <section className="mt-24 rounded-3xl border border-accent/35 bg-accent/[0.05] p-6 sm:p-9" aria-labelledby="vercel-agent-heading" lang={decisionLang}>
              <h2 id="vercel-agent-heading" className="text-3xl tracking-[-0.04em] text-fg sm:text-5xl">{list.agentHeading}</h2>
              <p className="mt-5 max-w-3xl leading-7 text-fg-muted">{list.agentIntro}</p>
              <ul className="mt-6 list-disc space-y-2 pl-5 text-sm leading-6 text-fg-muted">{list.agentItems.map((item) => <li key={item}>{item}</li>)}</ul>
              <div className="mt-7 flex flex-wrap gap-x-6 gap-y-3">
                <a href={MCP_REPO_URL} className="text-sm font-semibold text-accent underline underline-offset-4">{list.repoLabel}</a>
                <Link viewTransition to={guidePaths.agent} className="text-sm font-semibold text-accent underline underline-offset-4">{list.links.agent}</Link>
                <Link viewTransition to={`/docs/${docsLang}/mcp`} className="text-sm font-semibold text-accent underline underline-offset-4">{docsLang === "tr" ? "MCP teknik makalesi" : "MCP technical article"}</Link>
                <Link viewTransition to="/docs/en/ai-reference" className="text-sm font-semibold text-accent underline underline-offset-4">{list.docsLabel}</Link>
              </div>
            </section>
          )}
          <section className="mt-24">
            <h2 className="text-3xl tracking-[-0.04em] text-fg sm:text-5xl">{copy.comparisonHeading}</h2>
            <p className="mt-5 max-w-3xl leading-7 text-fg-muted">{copy.comparisonLead}</p>
            <div className="mt-9 overflow-x-auto rounded-2xl border border-line">
              <table className="w-full min-w-[720px] border-collapse text-left">
                <caption className="sr-only">{copy.caption}</caption>
                <thead className="bg-elev"><tr><th scope="col" className="p-4 text-sm font-medium text-fg">{copy.category}</th><th scope="col" className="p-4 text-sm font-medium text-accent">DeployVera</th><th scope="col" className="p-4 text-sm font-medium text-fg">Vercel</th></tr></thead>
                <tbody>{copy.rows.map(([label, deployvera, vercel]) => <tr key={label} className="border-t border-line"><th scope="row" className="p-4 text-sm font-medium text-fg">{label}</th><td className="p-4 text-sm leading-6 text-fg-muted">{deployvera}</td><td className="p-4 text-sm leading-6 text-fg-muted">{vercel}</td></tr>)}</tbody>
              </table>
            </div>
            <p className="mt-4 text-sm leading-6 text-fg-subtle">{copy.sources} <a href="https://vercel.com/changelog/bring-your-dockerfile-to-vercel-functions" className="underline hover:text-accent">{copy.dockerSource}</a>, <a href="https://vercel.com/docs/pricing" className="underline hover:text-accent">{copy.pricingSource}</a> {lang === "de" ? "und" : lang === "fr" ? "et" : lang === "zh" ? "和" : lang === "tr" ? "ve" : "and"} <a href="https://vercel.com/docs/deployments" className="underline hover:text-accent">{copy.deploymentsSource}</a>. ({RETRIEVED_WORD[lang]} {RETRIEVED_AT})</p>
          </section>
          {decision && (
            <section className="mt-24" aria-labelledby="vercel-decision-heading" lang={decisionLang}>
              <h2 id="vercel-decision-heading" className="text-3xl tracking-[-0.04em] text-fg sm:text-5xl">{decision.heading}</h2>
              <div className="mt-8 grid gap-4 lg:grid-cols-3">
                {[decision.chooseDeployvera, decision.chooseVercel, decision.ourLimits].map((block) => (
                  <div key={block.heading} className="rounded-2xl border border-line bg-surface p-6">
                    <h3 className="text-lg font-medium text-fg">{block.heading}</h3>
                    <ul className="mt-4 space-y-3 text-sm leading-6 text-fg-muted">{block.items.map((item) => <li key={item} className="flex gap-3"><Check className="mt-0.5 shrink-0 text-accent" size={16} />{item}</li>)}</ul>
                  </div>
                ))}
              </div>
              <div className="mt-6 rounded-2xl border border-line bg-bg-2 p-6">
                <h3 className="text-lg font-medium text-fg">{decision.verifiedHeading}</h3>
                <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-6 text-fg-muted">{decision.verifiedItems.map((item) => <li key={item}>{item}</li>)}</ul>
                <p className="mt-5 text-sm font-medium text-fg">{decision.sourcesLabel}</p>
                <ul className="mt-2 space-y-1 text-sm leading-6 text-fg-subtle">
                  {comparedTo[0].sources.map((source) => (
                    <li key={source.url}><a href={source.url} className="underline hover:text-accent">{source.url.replace("https://", "")}</a> — {decision.retrieved} {source.retrievedAt}{source.publisherLastUpdated ? `; ${decision.publisherUpdated} ${source.publisherLastUpdated}` : ""}</li>
                  ))}
                </ul>
                <p className="mt-4 text-sm leading-6 text-fg-subtle">{decision.reviewedNote}</p>
              </div>
            </section>
          )}
          <section className="mt-24 grid gap-6 lg:grid-cols-2">
            <div className="rounded-3xl border border-accent/35 bg-accent/[0.05] p-7">
              <h2 className="text-2xl tracking-[-0.03em] text-fg">{copy.costHeading}</h2>
              <p className="mt-4 leading-7 text-fg-muted">{copy.costBody}</p>
              <Link viewTransition to="/docker" className="mt-6 inline-flex text-sm font-medium text-accent hover:underline">{copy.costLink} →</Link>
            </div>
            <div className="rounded-3xl border border-line bg-surface p-7">
              <h2 className="text-2xl tracking-[-0.03em] text-fg">{copy.limitsHeading}</h2>
              <ul className="mt-4 space-y-3 text-sm leading-6 text-fg-muted">{copy.limits.map((item) => <li key={item} className="flex gap-3"><Minus className="mt-0.5 shrink-0 text-fg-subtle" size={17} />{item}</li>)}</ul>
            </div>
          </section>
          <section className="mt-24 rounded-3xl border border-line bg-surface p-6 sm:p-9" aria-labelledby="migration-heading">
            <h2 id="migration-heading" className="text-3xl tracking-[-0.04em] text-fg sm:text-5xl">{migration.heading}</h2>
            <p className="mt-5 max-w-3xl leading-7 text-fg-muted">{migration.intro}</p>
            <ol className="mt-8 grid gap-4 sm:grid-cols-2">
              {migration.steps.map((step, index) => <li key={step} className="flex gap-4 rounded-2xl border border-line bg-bg p-5 text-sm leading-6 text-fg-muted"><span className="font-semibold text-accent">{index + 1}.</span>{step}</li>)}
            </ol>
            <div className="mt-7 flex flex-wrap gap-x-6 gap-y-3">
              <Link viewTransition to={lang === "tr" ? "/tr/blog/docker-projesi-nasil-yayinlanir" : "/blog/deploy-docker-project-from-github"} className="text-sm font-semibold text-accent underline underline-offset-4">{migration.guide}</Link>
              <Link viewTransition to={lang === "tr" ? "/tr/blog/vercel-alternatifi-serverless-docker" : "/blog/vercel-alternative-serverless-vs-docker"} className="text-sm font-semibold text-accent underline underline-offset-4">{migration.comparison}</Link>
            </div>
          </section>
          <section className="mt-24" aria-labelledby="vercel-faq-heading">
            <h2 id="vercel-faq-heading" className="text-3xl tracking-[-0.04em] text-fg sm:text-5xl">{faq.heading}</h2>
            <div className="mt-8 divide-y divide-line rounded-2xl border border-line bg-surface px-5 sm:px-7">
              {faq.items.map(([question, answer], index) => (
                <details key={question} className="group py-5" open={index === 0}>
                  <summary className="cursor-pointer list-none pr-8 text-base font-medium text-fg marker:hidden">{question}</summary>
                  <p className="mt-3 max-w-3xl text-sm leading-7 text-fg-muted">{answer}</p>
                </details>
              ))}
            </div>
          </section>
          <section className="mt-24 rounded-3xl border border-accent/35 bg-accent/[0.05] px-6 py-12 text-center text-fg sm:px-12">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-fg-subtle">{copy.motto}</p>
            <h2 className="mx-auto mt-4 max-w-2xl text-3xl tracking-[-0.04em] sm:text-5xl">{copy.ctaHeading}</h2>
            <p className="mx-auto mt-5 max-w-xl leading-7 text-fg-muted">{copy.ctaBody}</p>
            <Link viewTransition to={ENTRY_SIGNUP_PATH} className="nv-btn nv-btn-primary mt-8 inline-flex">{copy.ctaButton}</Link>
          </section>
        </div>
      </article>
    </PageShell>
  );
}

export default VercelAlternativePage;
