import type { ApiPlan, FounderOffer } from "../api/client";
import type { Language } from "../i18n/config";

export function availableTrialPlan(plans: ApiPlan[]): ApiPlan | undefined {
  // The 14-day trial is retired: Studio is paid from day one. Kept (always undefined) so the dormant
  // trial-start UI compiles; services that already run a trial are still rendered from service data.
  void plans;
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
  const rawPeriodTotal =
    period === "yearly" && plan.yearly_total != null && Number.isFinite(Number(plan.yearly_total))
      ? Number(plan.yearly_total)
      : Number(period === "yearly" ? plan.yearly_price : plan.monthly_price) * months;
  // The API rounds the period total, not each month's equivalent.
  const total = Math.round(rawPeriodTotal * (1 - discountPercent / 100) * 100) / 100;
  return { monthly: total / months, total };
}

/** Yearly saving and free months from catalog totals only (monthly*12 minus yearly total); never from per-month rounded prices. */
export function yearlyDeal(plan: ApiPlan, discountPercent = 0) {
  const monthlyTotal = planPrice(plan, "monthly", discountPercent).total;
  const yearlyTotal = planPrice(plan, "yearly", discountPercent).total;
  const saved = Math.round((monthlyTotal * 12 - yearlyTotal) * 100) / 100;
  return { saved, months: monthlyTotal > 0 ? saved / monthlyTotal : 0 };
}

const copy = {
  tr: {
    regularPrice: "Liste fiyatı",
    taxIncluded: "KDV dahil",
    taxNote: "Fiyatlara KDV ve geçerli vergiler dahil. İndirim ve vergi dökümü ödeme ekranında ve faturanızda görünür.",
    monthlyBilling: "Her ay faturalanır.",
    annualBilling: (amount: string) => `Yılda bir kez ${amount} ödenir (KDV dahil).`,
    monthlyEquivalent: "aylık karşılığı",
    directOffer: (percent: number, amount: string) => `Doğrudan ücretli siparişte, uygunsan %${percent} indirimle ${amount}/ay (KDV dahil).`,
    directOfferAnnual: (percent: number, amount: string) => `Doğrudan ücretli siparişte, uygunsan %${percent} indirimle yıllık ${amount} (KDV dahil).`,
    offerTerms: "Kurucu indirimi yalnızca uygun doğrudan ücretli siparişlerde uygulanır. Kesin indirim faturada gösterilir.",
    trialScope: (count: number) => `${count} uygulama dağıtımı. Ayrı yayınlanan frontend ve API, ayrı uygulama kotası kullanır.`,
    trialRenewal: (amount: string) => `Deneme sonrası devam: ${amount}/ay (KDV dahil), standart aylık fiyat. Yıllık seçim ve kurucu indirimi bu denemeye uygulanmaz.`,
    trialPayment: "Kart gerekmez. Deneme sonrası devam faturası ödenmezse hizmet askıya alınır.",
    scopeLink: "Uygulama ve veritabanı kapsamını incele",
    afterTrial: (amount: string) => `Deneme sonrası standart ücret: ${amount}/ay (KDV dahil).`,
    invoiceBeforePayment: "Sipariş oluşturmak ödeme almaz. Kesin toplamı ve uygulanmış indirimi sonraki adımda faturanda inceleyebilirsin.",
  },
  en: {
    regularPrice: "List price",
    taxIncluded: "Tax included",
    taxNote: "Prices include tax. You'll see the tax breakdown and any discount at checkout and on your invoice.",
    monthlyBilling: "Billed monthly.",
    annualBilling: (amount: string) => `Billed ${amount} once a year (tax included).`,
    monthlyEquivalent: "monthly equivalent",
    directOffer: (percent: number, amount: string) => `If eligible, direct paid orders receive ${percent}% off: ${amount}/month (tax included).`,
    directOfferAnnual: (percent: number, amount: string) => `If eligible, direct paid orders receive ${percent}% off: ${amount}/year (tax included).`,
    offerTerms: "The founder discount applies only to eligible direct paid orders. Your invoice confirms the discount.",
    trialScope: (count: number) => `${count} application ${count === 1 ? "deployment" : "deployments"}. A separately deployed frontend and API each use an application slot.`,
    trialRenewal: (amount: string) => `After the trial: ${amount}/month (tax included) at the standard monthly price. Annual billing and the founder discount do not apply to this trial.`,
    trialPayment: "No card required. If the continuation invoice is unpaid after the trial, the service is suspended.",
    scopeLink: "Review application and database scope",
    afterTrial: (amount: string) => `Standard price after the trial: ${amount}/month (tax included).`,
    invoiceBeforePayment: "Creating an order does not charge you. Review the final total and applied discount on your invoice in the next step.",
  },
  de: {
    regularPrice: "Listenpreis",
    taxIncluded: "Inkl. Steuern",
    taxNote: "Die Tarifpreise verstehen sich inklusive Steuern. Die Steueraufschlüsselung und eventuelle Rabatte werden vor der Zahlung angezeigt.",
    monthlyBilling: "Monatliche Abrechnung.",
    annualBilling: (amount: string) => `Jahresgesamtbetrag: ${amount} (inkl. Steuern), zahlbar in einer Zahlung.`,
    monthlyEquivalent: "monatlicher Gegenwert",
    directOffer: (percent: number, amount: string) => `Berechtigte Direktbestellungen erhalten ${percent}% Rabatt: ${amount}/Monat (inkl. Steuern).`,
    directOfferAnnual: (percent: number, amount: string) => `Berechtigte Direktbestellungen erhalten ${percent}% Rabatt: ${amount}/Jahr (inkl. Steuern).`,
    offerTerms: "Der Gründerrabatt gilt nur für berechtigte Direktbestellungen. Die Rechnung weist den Rabatt aus.",
    trialScope: (count: number) => `${count} Anwendungsbereitstellungen. Ein separat bereitgestelltes Frontend und eine API belegen jeweils einen Anwendungsplatz.`,
    trialRenewal: (amount: string) => `Nach der Testphase: ${amount}/Monat (inkl. Steuern) zum Standardmonatspreis. Jahresabrechnung und Gründerrabatt gelten nicht für diese Testphase.`,
    trialPayment: "Keine Karte erforderlich. Wird die Rechnung für die Fortsetzung nach der Testphase nicht bezahlt, wird der Dienst gesperrt.",
    scopeLink: "Anwendungs- und Datenbankumfang ansehen",
    afterTrial: (amount: string) => `Standardpreis nach der Testphase: ${amount}/Monat (inkl. Steuern).`,
    invoiceBeforePayment: "Durch das Erstellen einer Bestellung wird keine Zahlung ausgelöst. Prüfen Sie im nächsten Schritt den Endbetrag und den angewendeten Rabatt auf Ihrer Rechnung.",
  },
  fr: {
    regularPrice: "Prix catalogue",
    taxIncluded: "TTC (taxes comprises)",
    taxNote: "Les prix des offres incluent les taxes applicables. Le détail des taxes et des remises figure sur le récapitulatif et la facture.",
    monthlyBilling: "Facturation mensuelle.",
    annualBilling: (amount: string) => `Total annuel : ${amount} TTC, facturé en un seul paiement.`,
    monthlyEquivalent: "équivalent mensuel",
    directOffer: (percent: number, amount: string) => `Les commandes directes éligibles bénéficient de ${percent} % de remise : ${amount}/mois TTC.`,
    directOfferAnnual: (percent: number, amount: string) => `Les commandes directes éligibles bénéficient de ${percent} % de remise : ${amount}/an TTC.`,
    offerTerms: "La remise de lancement s’applique uniquement aux commandes directes éligibles. Votre facture confirme la remise.",
    trialScope: (count: number) => `${count} déploiements d’applications. Un frontend et une API déployés séparément occupent chacun un emplacement d’application.`,
    trialRenewal: (amount: string) => `Après l’essai : ${amount}/mois TTC au tarif mensuel standard. La facturation annuelle et la remise de lancement ne s’appliquent pas à cet essai.`,
    trialPayment: "Aucune carte requise. Si la facture de continuation reste impayée après l’essai, le service est suspendu.",
    scopeLink: "Consulter les limites des applications et des bases de données",
    afterTrial: (amount: string) => `Prix standard après l’essai : ${amount}/mois TTC.`,
    invoiceBeforePayment: "Créer une commande ne déclenche aucun paiement. Consultez le montant final et la remise appliquée sur votre facture à l’étape suivante.",
  },
  zh: {
    regularPrice: "目录价格",
    taxIncluded: "已含税",
    taxNote: "价格已含税。结账页面和发票会列出税费明细及优惠。",
    monthlyBilling: "按月付费。",
    annualBilling: (amount: string) => `每年一次性支付 ${amount}（含税）。`,
    monthlyEquivalent: "月均价格",
    directOffer: (percent: number, amount: string) => `符合条件的直接付费订单可优惠 ${percent}%，价格为每月 ${amount}（含税）。`,
    directOfferAnnual: (percent: number, amount: string) => `符合条件的直接付费订单可优惠 ${percent}%，全年 ${amount}（含税）。`,
    offerTerms: "创始用户优惠仅适用于符合条件的直接付费订单；具体优惠以账单为准。",
    trialScope: (count: number) => `可部署 ${count} 个应用。独立部署的前端和 API 分别占用一个应用名额。`,
    trialRenewal: (amount: string) => `试用后按标准月费续用：每月 ${amount}（含税）。此试用不适用年付价格或创始用户优惠。`,
    trialPayment: "无需银行卡。试用结束后，如未支付续用账单，服务将被暂停。",
    scopeLink: "查看应用与数据库范围",
    afterTrial: (amount: string) => `试用后的标准价格：每月 ${amount}（含税）。`,
    invoiceBeforePayment: "创建订单不会扣款。下一步可在账单中查看最终总额与已应用的优惠。",
  },
};

export const offerCopy = (lang: Language) => copy[lang];

export function founderDiscountTitle(lang: Language, percent: number) {
 return {tr:`Kurucu indirimi · %${percent}`,en:`Founder discount · ${percent}%`,de:`Gründerrabatt · ${percent}%`,fr:`Remise de lancement · ${percent} %`,zh:`创始优惠 · ${percent}%`}[lang];
}

/**
 * Single source for the offer sentences that public pages repeat (docs, llms
 * text, marketing, comparison, blog). Verified against the live catalogue
 * (two paid plans, one with trial_days = 14, no free plan, founder discount
 * 0) and host-api (src/lib/trial.js, src/lib/database-backups.js,
 * src/lib/database-dump.js). Prices and paid-plan limits are deliberately
 * absent: the live catalog is the only source. The founder discount has no
 * static sentence; it renders only when the API reports a discount above 0.
 */
export const ENTRY_SIGNUP_PATH = "/register?category=container&plan=container-basic&period=monthly";

const platform = {
  tr: {
    founderShort: "Yalnızca uygun doğrudan ücretli siparişlerde uygulanır.",
    trial: "Ücretsiz başlayabilirsiniz, kart gerekmez. Studio ilk günden ücretli bir pakettir; aylık ya da yıllık faturalandırılır.",
    trialNote: "Ücretsiz başlayın, kart gerekmez.",
    paidPlans: "Ücretli Studio ve Agency paketlerinin fiyatları ve sınırları canlı katalogdan gelir; şirkete özel kurulum için teklifle Private katman vardır.",
    sources: "GitHub ve GitLab depoları",
    databases: "Yönetilen PostgreSQL, MySQL, MongoDB ve Redis veritabanları",
    backups: "PostgreSQL, MySQL ve MongoDB veritabanları her zaman günlük otomatik yedeklenir; kapatılamaz. Yalnız son 7 yedek, sunucuda tutulur; sunucu dışı kopya henüz sunulmuyor. Panelde yedek listesi, son başarılı yedek zamanı ve zamanlanmış herhangi bir yedekten geri yükleme vardır (yeniden kimlik doğrulama ve veritabanı adı onayı ister; öncesinde güvenlik anlık görüntüsü alınır). PostgreSQL için ayrıca anlık yedek indirme (en çok 256 MB) ve dosyadan geri yükleme vardır. Redis yedeklenmez.",
    compose: "Docker Compose dosyaları olduğu gibi çalıştırılmaz; taşıma rehberi ve ücretsiz Compose denetimi ile uygulamalara ve veritabanlarına bölebilirsiniz.",
    honestLimits: "Otomatik günlük yedek PostgreSQL, MySQL ve MongoDB için vardır, Redis yedeklenmez; indirme ve dosyadan geri yükleme yalnız PostgreSQL içindir; Docker Compose dosyaları olduğu gibi çalıştırılmaz.",
  },
  en: {
    founderShort: "Applies to eligible direct paid orders only.",
    trial: "You can start free, no card required. Studio is a paid plan from the first day, billed monthly or yearly.",
    trialNote: "Start free. No card required.",
    paidPlans: "Prices and limits of the paid Studio and Agency plans come from the live catalog; a Private tier with a dedicated setup is available by quote.",
    sources: "GitHub and GitLab repositories",
    databases: "Managed PostgreSQL, MySQL, MongoDB and Redis databases",
    backups: "PostgreSQL, MySQL and MongoDB databases are backed up automatically every day, and this cannot be switched off. Only the last 7 backups are kept, on the server; off-server copies are not offered yet. The panel shows the backup list, the time of the last successful backup and restores from any scheduled backup (it asks for re-authentication and the database name, and takes a safety snapshot first). PostgreSQL also has an instant backup download (up to 256 MB) and restore from a file. Redis is not backed up.",
    compose: "Docker Compose files are not run as-is; the migration guide and the free Compose check help you split them into applications and databases.",
    honestLimits: "Automatic daily backups exist for PostgreSQL, MySQL and MongoDB, Redis is not backed up; download and restore from a file are PostgreSQL-only; Docker Compose files are not run as-is.",
  },
  de: {
    founderShort: "Gilt nur für berechtigte direkte kostenpflichtige Bestellungen.",
    trial: "Sie können kostenlos starten, ohne Karte. Studio ist vom ersten Tag an ein kostenpflichtiger Tarif mit monatlicher oder jährlicher Abrechnung.",
    trialNote: "Kostenlos starten. Keine Karte erforderlich.",
    paidPlans: "Preise und Limits der kostenpflichtigen Tarife Studio und Agency stammen aus dem Live-Katalog; für eine dedizierte Einrichtung gibt es auf Anfrage die Private-Stufe.",
    sources: "GitHub- und GitLab-Repositories",
    databases: "Verwaltete PostgreSQL-, MySQL-, MongoDB- und Redis-Datenbanken",
    backups: "PostgreSQL-, MySQL- und MongoDB-Datenbanken werden täglich automatisch gesichert; das lässt sich nicht abschalten. Nur die letzten 7 Backups liegen auf dem Server; Kopien außerhalb des Servers werden noch nicht angeboten. Das Panel zeigt die Backup-Liste, den Zeitpunkt des letzten erfolgreichen Backups und stellt aus jedem geplanten Backup wieder her (erneute Anmeldung und Datenbankname erforderlich, vorher wird ein Sicherheits-Snapshot erstellt). Für PostgreSQL gibt es zusätzlich einen sofortigen Backup-Download (bis 256 MB) und die Wiederherstellung aus einer Datei. Redis wird nicht gesichert.",
    compose: "Docker-Compose-Dateien werden nicht unverändert ausgeführt; Migrationsleitfaden und kostenloser Compose-Check helfen beim Aufteilen in Anwendungen und Datenbanken.",
    honestLimits: "Automatische tägliche Backups gibt es für PostgreSQL, MySQL und MongoDB, Redis wird nicht gesichert; Download und Wiederherstellung aus einer Datei nur für PostgreSQL; Docker-Compose-Dateien werden nicht unverändert ausgeführt.",
  },
  fr: {
    founderShort: "S’applique uniquement aux commandes directes payantes éligibles.",
    trial: "Vous pouvez commencer gratuitement, sans carte bancaire. Studio est un forfait payant dès le premier jour, facturé au mois ou à l’année.",
    trialNote: "Commencez gratuitement. Sans carte bancaire.",
    paidPlans: "Les prix et limites des forfaits payants Studio et Agency proviennent du catalogue en direct ; un niveau Private avec installation dédiée est disponible sur devis.",
    sources: "Dépôts GitHub et GitLab",
    databases: "Bases de données gérées PostgreSQL, MySQL, MongoDB et Redis",
    backups: "Les bases PostgreSQL, MySQL et MongoDB sont sauvegardées automatiquement chaque jour, sans possibilité de désactiver. Seules les 7 dernières sauvegardes sont conservées, sur le serveur ; les copies hors du serveur ne sont pas encore proposées. Le panneau affiche la liste des sauvegardes, l’heure de la dernière sauvegarde réussie et restaure depuis n’importe quelle sauvegarde planifiée (nouvelle authentification et nom de la base requis, avec un instantané de sécurité au préalable). PostgreSQL offre en plus le téléchargement instantané d’une sauvegarde (jusqu’à 256 Mo) et la restauration depuis un fichier. Redis n’est pas sauvegardé.",
    compose: "Les fichiers Docker Compose ne sont pas exécutés tels quels ; le guide de migration et le contrôle Compose gratuit aident à les répartir en applications et bases de données.",
    honestLimits: "Les sauvegardes quotidiennes automatiques existent pour PostgreSQL, MySQL et MongoDB, Redis n’est pas sauvegardé ; le téléchargement et la restauration depuis un fichier uniquement pour PostgreSQL ; les fichiers Docker Compose ne sont pas exécutés tels quels.",
  },
  zh: {
    founderShort: "仅适用于符合条件的直接付费订单。",
    trial: "可以免费开始，无需银行卡。Studio 从第一天起即为按月计费的付费套餐。",
    trialNote: "免费开始，无需绑卡。",
    paidPlans: "付费 Studio 和 Agency 套餐的价格与限制以实时目录为准；需要专属部署时可通过报价获得 Private 层级。",
    sources: "GitHub 和 GitLab 仓库",
    databases: "托管的 PostgreSQL、MySQL、MongoDB 和 Redis 数据库",
    backups: "PostgreSQL、MySQL 和 MongoDB 数据库每天自动备份，无法关闭。仅在服务器上保留最近 7 份；暂不提供服务器之外的副本。面板显示备份列表、最近一次成功备份的时间，并可从任意定时备份恢复（需重新验证身份并输入数据库名称，恢复前会先创建安全快照）。PostgreSQL 另支持即时下载备份（最大 256 MB）和从文件恢复。Redis 不做备份。",
    compose: "Docker Compose 文件不会原样运行；迁移指南和免费 Compose 检查可帮助您拆分为应用和数据库。",
    honestLimits: "PostgreSQL、MySQL 和 MongoDB 有每日自动备份，Redis 不做备份；下载和从文件恢复仅限 PostgreSQL；Docker Compose 文件不会原样运行。",
  },
};

export const platformOffer = (lang: Language) => platform[lang];

const renewal = {
  tr: { monthly: "ay", yearly: "yıl", text: (unit: string) => `Aboneliğiniz, iptal edene kadar her ${unit} gösterilen fiyattan kendiliğinden yenilenir. İstediğiniz an panelden iptal edebilirsiniz; hizmetiniz ödediğiniz dönemin sonuna kadar açık kalır.` },
  en: { monthly: "month", yearly: "year", text: (unit: string) => `Your subscription renews automatically each ${unit} at the price shown until you cancel. Cancel anytime from the panel; your service stays on until the end of the period you paid for.` },
  de: { monthly: "Monat", yearly: "Jahr", text: (unit: string) => `Ihr Abonnement verlängert sich automatisch jeden ${unit} zum angezeigten Preis, bis Sie kündigen. Sie können jederzeit im Panel kündigen; der Dienst bleibt bis zum Ende des bezahlten Zeitraums aktiv.` },
  fr: { monthly: "mois", yearly: "an", text: (unit: string) => `Votre abonnement se renouvelle automatiquement chaque ${unit} au prix affiché, jusqu’à votre résiliation. Vous pouvez résilier à tout moment dans le panneau ; le service reste actif jusqu’à la fin de la période payée.` },
  zh: { monthly: "月", yearly: "年", text: (unit: string) => `在你取消之前，订阅会按所示价格每${unit}自动续订。你可以随时在面板中取消，服务会持续到已付费周期结束。` },
};

/** Auto-renewal disclosure shown next to paid plans and before the payment page. Cancelling stops the next renewal; the service runs until period_ends_at. */
export function autoRenewNotice(lang: Language, period: "monthly" | "yearly") {
  const entry = renewal[lang];
  return entry.text(entry[period]);
}
