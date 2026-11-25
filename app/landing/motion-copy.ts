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
