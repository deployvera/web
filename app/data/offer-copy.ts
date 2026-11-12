import type { ApiPlan, FounderOffer } from "../api/client";
import type { Language } from "../i18n/config";

  return undefined;
}
export function isFreePlan(plan: ApiPlan) {
  return plan.id === "container-free" && plan.active && Number(plan.monthly_price) === 0 && Number(plan.yearly_price) === 0;
}

export function directPurchaseOffer(offer?: FounderOffer) {
  const percent = Number(offer?.discount_percent);
  return Number(offer?.remaining ?? 0) > 0 && Number.isFinite(percent) && percent > 0 && percent <= 100
    ? percent
    : 0;
}

export function planPrice(plan: ApiPlan, period: "monthly" | "yearly", discountPercent = 0) {
  const months = period === "yearly" ? 12 : 1;
  // The API rounds the period total, not each month's equivalent.
  return { monthly: total / months, total };
}

const copy = {
  tr: {
    regularPrice: "Liste fiyatı",
    monthlyEquivalent: "aylık karşılığı",
    trialScope: (count: number) => `${count} uygulama dağıtımı. Ayrı yayınlanan frontend ve API, ayrı uygulama kotası kullanır.`,
    trialPayment: "Kart gerekmez. Deneme sonrası devam faturası ödenmezse hizmet askıya alınır.",
    scopeLink: "Uygulama ve veritabanı kapsamını incele",
    invoiceBeforePayment: "Sipariş oluşturmak ödeme almaz. Kesin toplamı ve uygulanmış indirimi sonraki adımda faturanda inceleyebilirsin.",
  },
  en: {
    regularPrice: "List price",
    monthlyBilling: "Billed monthly.",
    monthlyEquivalent: "monthly equivalent",
    trialScope: (count: number) => `${count} application ${count === 1 ? "deployment" : "deployments"}. A separately deployed frontend and API each use an application slot.`,
    trialPayment: "No card required. If the continuation invoice is unpaid after the trial, the service is suspended.",
    scopeLink: "Review application and database scope",
    invoiceBeforePayment: "Creating an order does not charge you. Review the final total and applied discount on your invoice in the next step.",
  },
  de: {
    regularPrice: "Listenpreis",
    monthlyBilling: "Monatliche Abrechnung.",
    monthlyEquivalent: "monatlicher Gegenwert",
    trialScope: (count: number) => `${count} Anwendungsbereitstellungen. Ein separat bereitgestelltes Frontend und eine API belegen jeweils einen Anwendungsplatz.`,
    trialPayment: "Keine Karte erforderlich. Wird die Rechnung für die Fortsetzung nach der Testphase nicht bezahlt, wird der Dienst gesperrt.",
    scopeLink: "Anwendungs- und Datenbankumfang ansehen",
    invoiceBeforePayment: "Durch das Erstellen einer Bestellung wird keine Zahlung ausgelöst. Prüfen Sie im nächsten Schritt den Endbetrag und den angewendeten Rabatt auf Ihrer Rechnung.",
  },
  fr: {
    regularPrice: "Prix catalogue",
    monthlyBilling: "Facturation mensuelle.",
    monthlyEquivalent: "équivalent mensuel",
    trialScope: (count: number) => `${count} déploiements d’applications. Un frontend et une API déployés séparément occupent chacun un emplacement d’application.`,
    trialPayment: "Aucune carte requise. Si la facture de continuation reste impayée après l’essai, le service est suspendu.",
    scopeLink: "Consulter les limites des applications et des bases de données",
    invoiceBeforePayment: "Créer une commande ne déclenche aucun paiement. Consultez le montant final et la remise appliquée sur votre facture à l’étape suivante.",
  },
  zh: {
    regularPrice: "目录价格",
    monthlyEquivalent: "月均价格",
    trialScope: (count: number) => `可部署 ${count} 个应用。独立部署的前端和 API 分别占用一个应用名额。`,
    trialPayment: "无需银行卡。试用结束后，如未支付续用账单，服务将被暂停。",
    scopeLink: "查看应用与数据库范围",
    invoiceBeforePayment: "创建订单不会扣款。下一步可在账单中查看最终总额与已应用的优惠。",
  },
};

export const offerCopy = (lang: Language) => copy[lang];

export function founderDiscountTitle(lang: Language, percent: number) {
 return {tr:`Kurucu indirimi · %${percent}`,en:`Founder discount · ${percent}%`,de:`Gründerrabatt · ${percent}%`,fr:`Remise de lancement · ${percent} %`,zh:`创始优惠 · ${percent}%`}[lang];
}

/**
 * Single source for the offer sentences that public pages repeat (docs, llms
 */

const platform = {
  tr: {
    sources: "GitHub ve GitLab depoları",
    compose: "Docker Compose dosyaları olduğu gibi çalıştırılmaz; taşıma rehberi ve ücretsiz Compose denetimi ile uygulamalara ve veritabanlarına bölebilirsiniz.",
  },
  en: {
    sources: "GitHub and GitLab repositories",
    compose: "Docker Compose files are not run as-is; the migration guide and the free Compose check help you split them into applications and databases.",
  },
  de: {
    sources: "GitHub- und GitLab-Repositories",
    compose: "Docker-Compose-Dateien werden nicht unverändert ausgeführt; Migrationsleitfaden und kostenloser Compose-Check helfen beim Aufteilen in Anwendungen und Datenbanken.",
  },
  fr: {
    sources: "Dépôts GitHub et GitLab",
    compose: "Les fichiers Docker Compose ne sont pas exécutés tels quels ; le guide de migration et le contrôle Compose gratuit aident à les répartir en applications et bases de données.",
  },
  zh: {
    sources: "GitHub 和 GitLab 仓库",
    compose: "Docker Compose 文件不会原样运行；迁移指南和免费 Compose 检查可帮助您拆分为应用和数据库。",
  },
};

export const platformOffer = (lang: Language) => platform[lang];
