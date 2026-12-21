// Landing copy v3 (2026-11-25): one story (hosting for the bots and automations agencies and founders build),
// the plain-PaaS story only in the secondary "Not only bots" section and one FAQ item. Positioning and the
// section-by-section hierarchy: docs/LANDING-COPY-V3.md. Prices, plan limits and trial days never appear here;
// they come from the API at runtime.
export const motionCopy = {
  tr: {
    title: "Botunuz gece de çalışsın.",
    accent: "İlk kurulum birlikte, fiyat sabit.",
    audience: "Bot kuran ajanslar ve kurucular için",
    quote: "DeployVera ile commit atıp push'luyorum, gerisini o hallediyor.",
    role: "IoT Yazılım Geliştirme Takım Lideri",
    disclosure: "kurucunun iş arkadaşı",
    loop: {"panel": "yayın kaydı", "push": "git push origin main", "log": ["Depo klonlanıyor", "Node.js algılandı (Railpack)", "Bağımlılıklar kuruluyor", "İmaj derleniyor", "Konteyner başlatılıyor"], "building": "Derleniyor", "live": "Yayında", "url": "bot.example.com", "offline": "bilgisayar kapalı", "running": "bot çalışıyor", "ask": "orada mısın?", "reply": "Evet, buradayım.", "demo": "Örnek akış. Gerçek proje verisi değildir.", "label": "Örnek akış: derleme kaydı Yayında durumuna ulaşır; saat 03:14, bilgisayar kapalıyken bot gelen mesajı yanıtlar."},
    faq: [
      [
        "DeployVera kimler için?",
        "Müşterilerine ses botu, WhatsApp botu, n8n akışı ya da MCP sunucusu kuran ajanslar ve işi böyle bir bota dayanan kurucular için. Bot sizin bilgisayarınızda ya da boşta uyuyan ücretsiz bir planda değil, aylık fiyatı sabit bir sunucuda çalışır. Diğer web uygulamalarınız da hemen yanında çalışabilir.",
      ],
      [
        "Fiyat gerçekten sabit mi?",
        "Evet. Her paketin aylık fiyatı sabit; kullandıkça ek fatura çıkmaz. CPU, RAM, disk ve uygulama sınırları her paketin kartında yazıyor.",
      ],
      [
        "PostgreSQL, MySQL, MongoDB ya da Redis'i nasıl eklerim?",
        "Yönetilen PostgreSQL, MySQL, MongoDB ve Redis veritabanlarını hizmet ekranından eklersiniz; uygulama kontenjanından düşmezler. Veritabanı kotası ayrıdır ve hizmetin kaynak sınırları geçerlidir, yani sınırsız veritabanı yok. PostgreSQL, MySQL ve MongoDB her gün otomatik yedeklenir; bu kapatılamaz. Sunucuda son 7 yedek tutulur, sunucu dışı kopya henüz yok. PostgreSQL için ayrıca anlık yedek indirebilir (en çok 256 MB) ve yedek dosyasından geri yükleyebilirsiniz; bunlar yeniden kimlik doğrulama ve veritabanı adı onayı ister. Zamanlanmış yedeklerin her birini panelden geri yükleyebilirsiniz. Redis yedeklenmez ve verisinin diske yazılacağı garanti edilmez. Yüksek erişilebilirlik yok. PostgreSQL ve MySQL için Adminer panelden açılır.",
      ],
      [
        "Botum yok, sadece bir web uygulamam var. Olur mu?",
        "Olur. Dockerfile ya da Railpack ile derlenen web siteleri, API'ler ve arka plan işleri de aynı şekilde çalışır: GitHub ya da GitLab deposunu ve dalı seçersiniz, derleme yöntemini, portu ve ortam değişkenlerini girersiniz; DeployVera imajı derleyip uygulamayı başlatır. Durumu, derleme çıktısını ve logları panelden izlersiniz.",
      ],
      [
        "Kaynaklarımı sonradan artırabilir miyim?",
        "Paketi panelden kendiniz yükseltme özelliği henüz yok. Kaynak yetmezse destek talebi açın; onayınız olmadan hiçbir değişiklik yapılmaz, ücret de alınmaz.",
      ],
    ],
  },
  en: {
    title: "Close the laptop.",
    accent: "Your bot keeps running.",
    audience: "For agencies and bot builders",
    quote: "I just commit and push. DeployVera handles the rest.",
    role: "IoT Software Development Team Lead",
    disclosure: "colleague of the founder",
    loop: {"panel": "deploy log", "push": "git push origin main", "log": ["Cloning repository", "Detected Node.js (Railpack)", "Installing dependencies", "Building image", "Starting container"], "building": "Building", "live": "Live", "url": "bot.example.com", "offline": "laptop closed", "running": "bot running", "ask": "are you there?", "reply": "Yes, still here.", "demo": "Example flow. Not real project data.", "label": "Example flow: the build log reaches Live; at 03:14 with the laptop closed the bot still answers a message."},
    faq: [
      [
        "Who is DeployVera for?",
        "Agencies that build voice bots, WhatsApp bots, n8n flows or MCP servers for clients, and founders whose business runs on one. Your bot runs on a server with a fixed monthly price, not on your laptop or a free tier that goes to sleep. Your other web apps can live right next to it.",
      ],
      [
        "Is the price really fixed?",
        "Yes. Every plan has a fixed monthly price, with no usage-based bills on top. CPU, RAM, disk and app limits are listed on each plan card.",
      ],
      [
        "How do I add PostgreSQL, MySQL, MongoDB or Redis?",
        "You add managed PostgreSQL, MySQL, MongoDB and Redis databases from the service screen, and they don't use up application slots. Database quotas are separate and the service's resource limits apply, so databases aren't unlimited. PostgreSQL, MySQL and MongoDB are backed up automatically every day, and this can't be turned off. The last 7 backups are kept on the server; there is no off-server copy yet. For PostgreSQL you can also download an instant backup (up to 256 MB) and restore from a backup file; both ask you to re-authenticate and confirm the database name. You can restore any scheduled backup from the panel. Redis is not backed up, and its data isn't guaranteed to be written to disk. There is no high availability. Adminer opens from the panel for PostgreSQL and MySQL.",
      ],
      [
        "No bot, just a web app. Will it work?",
        "Yes. Websites, APIs and background workers that build with a Dockerfile or Railpack work the same way: pick a GitHub or GitLab repo and branch, set the build method, port and environment variables, and DeployVera builds the image and starts your app. Watch status, build output and logs from the panel.",
      ],
      [
        "Can I get more resources later?",
        "Self-serve upgrades aren't live yet. If you need more, open a support ticket. Nothing changes and nothing is charged without your OK.",
      ],
    ],
  },
  de: {
    title: "Laptop zu.",
    accent: "Ihr Bot läuft weiter.",
    audience: "Für Agenturen und Bot-Entwickler",
    quote:
      "Ich committe und pushe, den Rest macht DeployVera.",
    role: "Teamleiterin IoT-Softwareentwicklung",
    disclosure: "Kollegin des Gründers",
    loop: {"panel": "Deploy-Log", "push": "git push origin main", "log": ["Repository wird geklont", "Node.js erkannt (Railpack)", "Abhängigkeiten werden installiert", "Image wird gebaut", "Container startet"], "building": "Build läuft", "live": "Live", "url": "bot.example.com", "offline": "Laptop zugeklappt", "running": "Bot läuft", "ask": "bist du da?", "reply": "Ja, bin hier.", "demo": "Beispielablauf. Keine echten Projektdaten.", "label": "Beispielablauf: das Build-Log erreicht Live; um 03:14 antwortet der Bot bei zugeklapptem Laptop auf eine Nachricht."},
    faq: [
      [
        "Für wen ist DeployVera?",
        "Für Agenturen, die Sprachbots, WhatsApp-Bots, n8n-Flows oder MCP-Server für Kunden bauen, und für Gründer, deren Geschäft auf einem solchen Bot läuft. Der Bot läuft auf einem Server mit festem Monatspreis statt auf Ihrem Laptop oder in einem Gratis-Tarif, der bei Leerlauf schlafen geht. Ihre anderen Web-Apps können gleich daneben laufen.",
      ],
      [
        "Ist der Preis wirklich fest?",
        "Ja. Jeder Tarif hat einen festen Monatspreis, nach Verbrauch wird nichts zusätzlich berechnet. CPU-, RAM-, Speicher- und App-Limits stehen auf jeder Tarifkarte.",
      ],
      [
        "Wie füge ich PostgreSQL, MySQL, MongoDB oder Redis hinzu?",
        "Verwaltete PostgreSQL-, MySQL-, MongoDB- und Redis-Datenbanken werden im Servicebereich hinzugefügt und belegen keine Anwendungsplätze. Es gelten eigene Datenbankkontingente und Ressourcenlimits; Datenbanken sind nicht unbegrenzt. PostgreSQL, MySQL und MongoDB werden täglich automatisch gesichert, das lässt sich nicht abschalten. Die letzten 7 Backups bleiben auf dem Server, eine Kopie außerhalb des Servers gibt es noch nicht. Für PostgreSQL gibt es zusätzlich einen sofortigen Backup-Download (bis 256 MB) und die Wiederherstellung aus einer Backup-Datei, die erneute Anmeldung und den Datenbanknamen verlangen. Jedes geplante Backup lässt sich im Panel wiederherstellen. Für Redis gibt es kein Backup, und die Persistenz der Daten auf der Festplatte ist nicht garantiert. Hochverfügbarkeit wird nicht angeboten. Adminer lässt sich im Panel für PostgreSQL und MySQL öffnen.",
      ],
      [
        "Ich habe keinen Bot, nur eine Web-App. Geht das auch?",
        "Ja. Websites, APIs und Worker, die mit Dockerfile oder Railpack bauen, laufen genauso: GitHub- oder GitLab-Repository und Branch wählen, Build-Methode, Port und Umgebungsvariablen festlegen, und DeployVera baut das Image und startet die App. Status, Build-Ausgabe und Logs verfolgen Sie im Panel.",
      ],
      [
        "Kann ich die Ressourcen später erhöhen?",
        "Selbst upgraden können Sie im Panel noch nicht. Brauchen Sie mehr, schreiben Sie ein Support-Ticket. Ohne Ihr Okay wird nichts geändert und nichts berechnet.",
      ],
    ],
  },
  fr: {
    title: "Fermez l’ordinateur.",
    accent: "Votre bot continue de tourner.",
    audience: "Pour agences et créateurs de bots",
    quote:
      "Je commit, je push, et DeployVera s’occupe du reste.",
    role: "Responsable de l’équipe de développement logiciel IoT",
    disclosure: "collègue du fondateur",
    loop: {"panel": "journal de déploiement", "push": "git push origin main", "log": ["Clonage du dépôt", "Node.js détecté (Railpack)", "Installation des dépendances", "Construction de l’image", "Démarrage du conteneur"], "building": "Build en cours", "live": "En ligne", "url": "bot.example.com", "offline": "ordinateur fermé", "running": "bot actif", "ask": "tu es là ?", "reply": "Oui, je suis là.", "demo": "Exemple de flux. Pas de données de projet réelles.", "label": "Exemple de flux : le journal de build passe en ligne ; à 03:14, ordinateur fermé, le bot répond encore à un message."},
    faq: [
      [
        "À qui s’adresse DeployVera ?",
        "Aux agences qui créent des bots vocaux, bots WhatsApp, flux n8n ou serveurs MCP pour leurs clients, et aux fondateurs dont l’activité repose sur un tel bot. Le bot tourne sur un serveur à prix mensuel fixe, plutôt que sur votre ordinateur ou une offre gratuite mise en veille en cas d’inactivité. Vos autres applications web peuvent tourner juste à côté.",
      ],
      [
        "Le prix est-il vraiment fixe ?",
        "Oui. Les offres ont un prix mensuel fixe ; aucune facture à l’usage. Les limites de CPU, RAM, disque et applications figurent sur chaque carte d’offre.",
      ],
      [
        "Comment ajouter PostgreSQL, MySQL, MongoDB ou Redis ?",
        "Les bases gérées PostgreSQL, MySQL, MongoDB et Redis s’ajoutent depuis la page du service et ne comptent pas dans le nombre d’applications. Des quotas de bases de données et des limites de ressources spécifiques s’appliquent : les bases ne sont pas illimitées. PostgreSQL, MySQL et MongoDB sont sauvegardés automatiquement chaque jour, ce qui ne peut pas être désactivé. Les 7 dernières sauvegardes sont conservées sur le serveur ; il n’existe pas encore de copie hors serveur. PostgreSQL offre en plus le téléchargement instantané d’une sauvegarde (jusqu’à 256 Mo) et la restauration depuis un fichier, qui demandent une nouvelle authentification et le nom de la base. Toute sauvegarde planifiée peut être restaurée depuis le panneau. Redis n’est pas sauvegardé et la persistance de ses données sur disque n’est pas garantie. Aucune haute disponibilité n’est proposée. Adminer s’ouvre depuis le panneau pour PostgreSQL et MySQL.",
      ],
      [
        "Je n’ai pas de bot, juste une application web. Ça marche ?",
        "Oui. Les sites, API et workers qui se compilent avec un Dockerfile ou Railpack tournent de la même façon : choisissez le dépôt GitHub ou GitLab et la branche, définissez la méthode de build, le port et les variables d’environnement, et DeployVera construit l’image puis démarre l’application. Suivez son état, la sortie du build et les journaux dans le panneau.",
      ],
      [
        "Puis-je augmenter les ressources plus tard ?",
        "Les mises à niveau en libre-service ne sont pas encore disponibles. Si vous avez besoin de plus de ressources, ouvrez un ticket d’assistance ; aucun changement ni frais n’est appliqué sans votre accord.",
      ],
    ],
  },
  zh: {
    title: "合上电脑，",
    accent: "机器人照常运行。",
    audience: "面向开发机器人的代理商和创始人",
    quote: "我只管 commit 和 push，剩下的都交给 DeployVera。",
    role: "物联网软件开发团队负责人",
    disclosure: "创始人的同事",
    loop: {"panel": "部署日志", "push": "git push origin main", "log": ["正在克隆仓库", "检测到 Node.js（Railpack）", "正在安装依赖", "正在构建镜像", "正在启动容器"], "building": "构建中", "live": "已上线", "url": "bot.example.com", "offline": "电脑已合上", "running": "机器人运行中", "ask": "你在吗？", "reply": "在，一直都在。", "demo": "示例流程，并非真实项目数据。", "label": "示例流程：构建日志到达“已上线”；凌晨 03:14 电脑合上时，机器人仍在回复消息。"},
    faq: [
      [
        "DeployVera 适合谁？",
        "适合为客户搭建语音机器人、WhatsApp 机器人、n8n 工作流或 MCP 服务器的团队，以及业务依赖这类机器人的创业者。机器人跑在固定月费的服务器上，而不是你的电脑或一闲置就休眠的免费套餐里。你的其他 Web 应用也可以放在同一处运行。",
      ],
      [
        "价格真的固定吗？",
        "是的。每个套餐都是固定月费，不按用量额外收费。CPU、内存、磁盘和应用数量上限都写在套餐卡片上。",
      ],
      [
        "如何添加 PostgreSQL、MySQL、MongoDB 或 Redis？",
        "在服务页面即可添加托管的 PostgreSQL、MySQL、MongoDB 和 Redis，不占用应用名额。数据库有单独配额，并受服务资源上限约束，并非无限量。PostgreSQL、MySQL 和 MongoDB 每天自动备份，且无法关闭；服务器上保留最近 7 份备份，暂不提供异地副本。PostgreSQL 还支持即时下载备份（最大 256 MB）和从备份文件恢复，两者都需要重新验证身份并确认数据库名称。任意一份定时备份都可以在面板中恢复。Redis 不做备份，数据也不保证写入磁盘。不提供高可用。PostgreSQL 和 MySQL 可在面板中打开 Adminer。",
      ],
      [
        "没有机器人，只有一个 Web 应用，也能用吗？",
        "能。用 Dockerfile 或 Railpack 构建的网站、API 和后台任务都一样：选好 GitHub 或 GitLab 仓库和分支，设置构建方式、端口和环境变量，DeployVera 就会构建镜像并启动应用。运行状态、构建输出和日志都能在面板里查看。",
      ],
      [
        "之后可以增加资源吗？",
        "暂不支持在面板中自助升级。资源不够用时，提交工单即可；未经你确认，不会改动配置，也不会收费。",
      ],
    ],
  },
} as const;
