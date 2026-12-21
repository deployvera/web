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
    ],
    proof: { stat: "28", label: "Länder, aus denen Entwickler DeployVera nutzen." },
    faqTitle: "Häufige Fragen",
    twoFree: "2 Monate gratis",
    save: (amount) => `${amount} pro Jahr sparen`,
    privateLink: "Kontakt aufnehmen",
  },
  fr: {
    howTitle: "En ligne en trois étapes.",
    cards: [
      ["Connectez GitHub ou GitLab", "Choisissez un dépôt."],
    ],
    proof: { stat: "28", label: "pays d’où des développeurs utilisent DeployVera." },
    faqTitle: "Questions fréquentes",
    twoFree: "2 mois offerts",
    save: (amount) => `Économisez ${amount}/an`,
    privateLink: "Nous contacter",
  },
  zh: {
    howTitle: "三步上线。",
    cards: [
      ["连接 GitHub 或 GitLab", "选个仓库，就这么简单。"],
      ["推送代码，自动上线", "Dockerfile 或 Railpack，随你选。"],
    ],
    proof: { stat: "28", label: "个国家的开发者正在使用 DeployVera。" },
    faqTitle: "常见问题",
    plansTitle: "固定价格，没有意外账单。",
    twoFree: "送 2 个月",
    save: (amount) => `每年节省 ${amount}`,
    privateLink: "联系我们",
  },
};
