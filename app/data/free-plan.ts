import type { Language } from "../i18n/config";
export const FREE_PLAN_ID = "container-free";
const copy = {
  tr: {
    start: "Ücretsiz başla",
    activate: "Ücretsiz etkinleştir",
    scope:
    paidProfile:
    ready: "Ücretsiz paketin hazır",
  },
  en: {
    start: "Start free",
    activate: "Activate free plan",
    scope:
    paidProfile:
    ready: "Your free plan is ready",
  },
  de: {
    start: "Kostenlos starten",
    activate: "Kostenlosen Tarif aktivieren",
    permanent: "Dauerhaft kostenlos. Keine Karte oder Rechnung.",
    scope:
    paidProfile:
    ready: "Dein kostenloser Tarif ist bereit",
  },
  fr: {
    start: "Commencer gratuitement",
    activate: "Activer le forfait gratuit",
    permanent: "Gratuit sans limite de temps. Sans carte ni facture.",
    scope:
    paidProfile:
    ready: "Votre forfait gratuit est prêt",
  },
  zh: {
    start: "免费开始",
    activate: "启用免费套餐",
    scope:
    ready: "免费套餐已准备就绪",
  },
};
export const freePlanCopy = (lang: Language) => copy[lang];
