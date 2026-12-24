// Copy for the simplified landing sections below the hero (why, how, proof, pricing labels).
// Prices, quotas and plan limits never appear here; they come from the API at runtime.
import type { Language } from "../../i18n/config";

type Pair = readonly [title: string, body: string];

export const simpleCopy: Record<Language, {
  howTitle: string;
  cards: readonly [Pair, Pair, Pair];
  /** Ülke sayısı platform verisinden (askıya alınmamış hesaplar, 2026-12-21: 28); elle güncellenir. */
  proof: { stat: string; label: string };
  faqTitle: string;
  plansTitle: string;
  twoFree: string;
  save: (amount: string) => string;
  privateLink: string;
}> = {
  tr: {
    howTitle: "Üç adımda yayında.",
    cards: [
      ["GitHub veya GitLab’ı bağlayın", "Depoyu seçin, o kadar."],
      ["Kodunuzu gönderin, yayına çıksın", "Dockerfile ya da Railpack ile derlenir."],
      ["Gece gündüz yayında", "HTTPS hazır gelir. Ücretli paketlerde kendi alan adınızı bağlarsınız."],
    ],
    proof: { stat: "28", label: "ülkeden geliştirici DeployVera kullanıyor." },
    faqTitle: "Sık sorulanlar",
    plansTitle: "Fiyat sabit. Sürpriz fatura yok.",
    twoFree: "2 ay bedava",
    save: (amount) => `Yılda ${amount} tasarruf`,
    privateLink: "Bize yaz",
  },
  en: {
    howTitle: "Live in three steps.",
    cards: [
      ["Connect GitHub or GitLab", "Pick a repo. That's it."],
      ["Push. We build and ship.", "Dockerfile or Railpack, your call."],
      ["Live, and it never sleeps", "HTTPS included. Bring your own domain on paid plans."],
    ],
    proof: { stat: "28", label: "countries where developers use DeployVera." },
    faqTitle: "Common questions",
    plansTitle: "One flat price. No surprise bills.",
    twoFree: "2 months free",
    save: (amount) => `Save ${amount}/yr`,
    privateLink: "Contact us",
  },
  de: {
    howTitle: "In drei Schritten live.",
    cards: [
      ["GitHub oder GitLab verbinden", "Repository wählen, fertig."],
      ["Einfach pushen", "Gebaut wird mit Dockerfile oder Railpack."],
      ["Immer online", "HTTPS inklusive, eigene Domain in den Bezahltarifen."],
    ],
    proof: { stat: "28", label: "Länder, aus denen Entwickler DeployVera nutzen." },
    faqTitle: "Häufige Fragen",
    plansTitle: "Ein fester Preis. Keine bösen Rechnungen.",
    twoFree: "2 Monate gratis",
    save: (amount) => `${amount} pro Jahr sparen`,
    privateLink: "Kontakt aufnehmen",
  },
  fr: {
    howTitle: "En ligne en trois étapes.",
    cards: [
      ["Connectez GitHub ou GitLab", "Choisissez un dépôt."],
      ["Poussez, ça se déploie", "Avec un Dockerfile ou Railpack, au choix."],
      ["En ligne, jamais en veille", "HTTPS inclus, votre propre domaine avec les offres payantes."],
    ],
    proof: { stat: "28", label: "pays d’où des développeurs utilisent DeployVera." },
    faqTitle: "Questions fréquentes",
    plansTitle: "Un prix fixe. Pas de facture surprise.",
    twoFree: "2 mois offerts",
    save: (amount) => `Économisez ${amount}/an`,
    privateLink: "Nous contacter",
  },
  zh: {
    howTitle: "三步上线。",
    cards: [
      ["连接 GitHub 或 GitLab", "选个仓库，就这么简单。"],
      ["推送代码，自动上线", "Dockerfile 或 Railpack，随你选。"],
      ["一直在线，从不休眠", "自带 HTTPS，付费套餐还能绑定自己的域名。"],
    ],
    proof: { stat: "28", label: "个国家的开发者正在使用 DeployVera。" },
    faqTitle: "常见问题",
    plansTitle: "固定价格，没有意外账单。",
    twoFree: "送 2 个月",
    save: (amount) => `每年节省 ${amount}`,
    privateLink: "联系我们",
  },
};
