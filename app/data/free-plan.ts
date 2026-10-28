import type { Language } from "../i18n/config";
export const FREE_PLAN_ID = "container-free";
const copy = {
  tr: {
    start: "Ücretsiz başla",
    activate: "Ücretsiz etkinleştir",
    scope:
    resources: "Paylaşımlı altyapıda CPU, RAM ve disk limitleri pakete bağlı uygulamalar arasında ortak kullanılır.",
    paidProfile:
    ready: "Ücretsiz paketin hazır",
  },
  en: {
    start: "Start free",
    activate: "Activate free plan",
    scope:
    resources: "On shared infrastructure, CPU, RAM and disk limits are shared by applications within the plan.",
    paidProfile:
    ready: "Your free plan is ready",
  },
  de: {
    start: "Kostenlos starten",
    activate: "Kostenlosen Tarif aktivieren",
    permanent: "Dauerhaft kostenlos. Keine Karte oder Rechnung.",
    scope:
    resources: "Auf gemeinsamer Infrastruktur teilen sich die Anwendungen eines Tarifs CPU, RAM und Speicher.",
    paidProfile:
    ready: "Dein kostenloser Tarif ist bereit",
  },
  fr: {
    start: "Commencer gratuitement",
    activate: "Activer le forfait gratuit",
    permanent: "Gratuit sans limite de temps. Sans carte ni facture.",
    scope:
    resources: "Sur une infrastructure partagée, les applications du forfait partagent les limites CPU, RAM et disque.",
    paidProfile:
    ready: "Votre forfait gratuit est prêt",
  },
  zh: {
    start: "免费开始",
    activate: "启用免费套餐",
    scope:
    resources: "在共享基础设施中，套餐内应用共享 CPU、内存和磁盘配额。",
    ready: "免费套餐已准备就绪",
  },
};
export const freePlanCopy = (lang: Language) => copy[lang];
