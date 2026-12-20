// Landing copy v3 (2026-11-25): one story (hosting for the bots and automations agencies and founders build),
// the plain-PaaS story only in the secondary "Not only bots" section and one FAQ item. Positioning and the
// section-by-section hierarchy: docs/LANDING-COPY-V3.md. Prices, plan limits and trial days never appear here;
// they come from the API at runtime.
export const motionCopy = {
  tr: {
    accent: "İlk kurulum birlikte, fiyat sabit.",
    audience: "Bot kuran ajanslar ve kurucular için",
    quote: "DeployVera ile commit atıp push'luyorum, gerisini o hallediyor.",
    role: "IoT Yazılım Geliştirme Takım Lideri",
    loop: {"panel": "yayın kaydı", "push": "git push origin main", "log": ["Depo klonlanıyor", "Node.js algılandı (Railpack)", "Bağımlılıklar kuruluyor", "İmaj derleniyor", "Konteyner başlatılıyor"], "building": "Derleniyor", "live": "Yayında", "url": "bot.example.com", "offline": "bilgisayar kapalı", "running": "bot çalışıyor", "ask": "orada mısın?", "reply": "Evet, buradayım.", "demo": "Örnek akış. Gerçek proje verisi değildir.", "label": "Örnek akış: derleme kaydı Yayında durumuna ulaşır; saat 03:14, bilgisayar kapalıyken bot gelen mesajı yanıtlar."},
    faq: [
      [
        "DeployVera kimler için?",
      ],
      [
        "Fiyat gerçekten sabit mi?",
      ],
      [
      ],
      [
      ],
      [
      ],
    ],
  },
  en: {
    title: "Close the laptop.",
    accent: "Your bot keeps running.",
    audience: "For agencies and bot builders",
    role: "IoT Software Development Team Lead",
    faq: [
      [
        "Who is DeployVera for?",
      ],
      [
        "Is the price really fixed?",
      ],
      [
      ],
      [
      ],
      [
      ],
    ],
  },
  de: {
    title: "Laptop zu.",
    accent: "Ihr Bot läuft weiter.",
    audience: "Für Agenturen und Bot-Entwickler",
    quote:
    role: "Teamleiterin IoT-Softwareentwicklung",
    disclosure: "Kollegin des Gründers",
    loop: {"panel": "Deploy-Log", "push": "git push origin main", "log": ["Repository wird geklont", "Node.js erkannt (Railpack)", "Abhängigkeiten werden installiert", "Image wird gebaut", "Container startet"], "building": "Build läuft", "live": "Live", "url": "bot.example.com", "offline": "Laptop zugeklappt", "running": "Bot läuft", "ask": "bist du da?", "reply": "Ja, bin hier.", "demo": "Beispielablauf. Keine echten Projektdaten.", "label": "Beispielablauf: das Build-Log erreicht Live; um 03:14 antwortet der Bot bei zugeklapptem Laptop auf eine Nachricht."},
    faq: [
      [
        "Für wen ist DeployVera?",
      ],
      [
        "Ist der Preis wirklich fest?",
      ],
      [
      ],
      [
        "Ich habe keinen Bot, nur eine Web-App. Geht das auch?",
        "Ja. Websites, APIs und Worker, die mit Dockerfile oder Railpack bauen, laufen genauso: GitHub- oder GitLab-Repository und Branch wählen, Build-Methode, Port und Umgebungsvariablen festlegen, und DeployVera baut das Image und startet die App. Status, Build-Ausgabe und Logs verfolgen Sie im Panel.",
      ],
      [
        "Kann ich die Ressourcen später erhöhen?",
      ],
    ],
  },
  fr: {
    title: "Fermez l’ordinateur.",
    accent: "Votre bot continue de tourner.",
    audience: "Pour agences et créateurs de bots",
    quote:
    role: "Responsable de l’équipe de développement logiciel IoT",
    loop: {"panel": "journal de déploiement", "push": "git push origin main", "log": ["Clonage du dépôt", "Node.js détecté (Railpack)", "Installation des dépendances", "Construction de l’image", "Démarrage du conteneur"], "building": "Build en cours", "live": "En ligne", "url": "bot.example.com", "offline": "ordinateur fermé", "running": "bot actif", "ask": "tu es là ?", "reply": "Oui, je suis là.", "demo": "Exemple de flux. Pas de données de projet réelles.", "label": "Exemple de flux : le journal de build passe en ligne ; à 03:14, ordinateur fermé, le bot répond encore à un message."},
    faq: [
      [
        "À qui s’adresse DeployVera ?",
      ],
      [
        "Le prix est-il vraiment fixe ?",
        "Oui. Les offres ont un prix mensuel fixe ; aucune facture à l’usage. Les limites de CPU, RAM, disque et applications figurent sur chaque carte d’offre.",
      ],
      [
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
    role: "物联网软件开发团队负责人",
    disclosure: "创始人的同事",
    loop: {"panel": "部署日志", "push": "git push origin main", "log": ["正在克隆仓库", "检测到 Node.js（Railpack）", "正在安装依赖", "正在构建镜像", "正在启动容器"], "building": "构建中", "live": "已上线", "url": "bot.example.com", "offline": "电脑已合上", "running": "机器人运行中", "ask": "你在吗？", "reply": "在，一直都在。", "demo": "示例流程，并非真实项目数据。", "label": "示例流程：构建日志到达“已上线”；凌晨 03:14 电脑合上时，机器人仍在回复消息。"},
    faq: [
      [
        "DeployVera 适合谁？",
      ],
      [
        "价格真的固定吗？",
      ],
      [
      ],
      [
      ],
      [
        "之后可以增加资源吗？",
      ],
    ],
  },
} as const;
