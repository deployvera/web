import type { Language } from "./config";

/**
 * Internal Workspace: para, deneme ve ödeme anlatan sözlük metinlerinin ödemesiz karşılıkları.
 * Workspace şirket içi kurulumdur; hiçbir şey ücretli değildir. Üretim sözlüğü değişmez:
 * bu katman yalnızca `dictionaryFor` içinde, Internal derlemesinde uygulanır.
 */
const text = (tr: string, en: string, de: string, fr: string, zh: string): Record<Language, string> => ({ tr, en, de, fr, zh });

const stoppedBanner = text(
  "Bu proje askıya alındı. Başlatmak veya yeniden dağıtmak için yöneticinizle iletişime geçin.",
  "This project is suspended. Contact your administrator to start or redeploy it.",
  "Dieses Projekt ist ausgesetzt. Wenden Sie sich zum Starten oder erneuten Bereitstellen an Ihre Administration.",
  "Ce projet est suspendu. Contactez votre administrateur pour le démarrer ou le redéployer.",
  "该项目已被暂停。如需启动或重新部署，请联系管理员。",
);
const domainUnavailable = text(
  "Bu proje için özel alan adı kullanılamıyor.",
  "Custom domains are not available for this project.",
  "Für dieses Projekt sind keine benutzerdefinierten Domains verfügbar.",
  "Les domaines personnalisés ne sont pas disponibles pour ce projet.",
  "该项目无法使用自定义域名。",
);

export const INTERNAL_COPY_OVERRIDES: Record<string, Record<Language, string>> = {
  "svc.cancelLead": text(
    "İptal edilen proje durdurulur. Kalıcı kaynak silme ayrıca onaylanır.",
    "A cancelled project is stopped. Permanent resource deletion requires separate confirmation.",
    "Ein storniertes Projekt wird gestoppt. Das dauerhafte Löschen der Ressourcen erfordert eine separate Bestätigung.",
    "Un projet annulé est arrêté. La suppression définitive des ressources nécessite une confirmation distincte.",
    "取消后项目将停止；永久删除资源需要单独确认。",
  ),
  "svc.cancelConfirm": text(
    "Bu projeyi iptal etmek istediğinize emin misiniz?",
    "Are you sure you want to cancel this project?",
    "Sind Sie sicher, dass Sie dieses Projekt stornieren möchten?",
    "Voulez-vous vraiment annuler ce projet ?",
    "确定要取消此项目吗？",
  ),
  "svc.deleteLead": text(
    "Dağıtımlar ve kaynaklar geri alınamaz biçimde silinir.",
    "Deployments and resources will be permanently deleted.",
    "Bereitstellungen und Ressourcen werden dauerhaft gelöscht.",
    "Les déploiements et les ressources seront définitivement supprimés.",
    "部署和资源将被永久删除。",
  ),
  "dp.suspendedBanner": stoppedBanner,
  "dp.trialEndedBanner": stoppedBanner,
  "dm.pendingLead": text("Kayıt işleniyor.", "The registration is being processed.", "Die Registrierung wird verarbeitet.", "L’enregistrement est en cours de traitement.", "注册正在处理中。"),
  "panel.healthStable": text(
    "{count} uygulama yayında; destek işlemi beklemiyor.",
    "{count} apps are live; no support action is waiting.",
    "{count} Apps sind live; keine Support-Aktion wartet.",
    "{count} apps sont en direct ; aucune action de support n’est en attente.",
    "{count} 个应用在线；没有待处理的支持操作。",
  ),
  "panel.healthLoadingLead": text(
    "Dağıtım ve destek durumunuz kontrol ediliyor.",
    "Checking your deployment and support status.",
    "Bereitstellungs- und Supportstatus werden geprüft.",
    "Vérification de vos déploiements et de votre support.",
    "正在检查您的部署和支持状态。",
  ),
  "panel.healthUnavailableLead": text(
    "Dağıtım veya destek durumu yenilenemedi. Tekrar denemek için sayfayı yenileyin.",
    "Deployment or support status could not be refreshed. Refresh the page to try again.",
    "Der Deployment- oder Supportstatus konnte nicht aktualisiert werden. Laden Sie die Seite erneut.",
    "Le statut des déploiements ou du support n’a pas pu être actualisé. Actualisez la page pour réessayer.",
    "无法刷新部署或支持状态。请刷新页面重试。",
  ),
  "dm.buyUnavailable": text(
    "Sahip olduğunuz bir alan adını projenize bağlayabilirsiniz.",
    "You can connect a domain you own to a project.",
    "Sie können eine Domain, die Ihnen gehört, mit einem Projekt verbinden.",
    "Vous pouvez connecter à un projet un domaine que vous possédez.",
    "您可以将已拥有的域名绑定到项目。",
  ),
  "dm.emptyLeadConnectOnly": text(
    "Sahip olduğunuz bir alan adını projenize bağlayın.",
    "Connect a domain you own to a project.",
    "Verbinden Sie eine Domain, die Ihnen gehört, mit einem Projekt.",
    "Connectez à un projet un domaine que vous possédez.",
    "将您拥有的域名绑定到项目。",
  ),
  "dm.registeringLead": text("Alan adı kaydediliyor. Birkaç dakika sürebilir.", "The domain is being registered. This can take a few minutes.", "Die Domain wird registriert. Das kann einige Minuten dauern.", "Le domaine est en cours d’enregistrement. Cela peut prendre quelques minutes.", "域名正在注册中。这可能需要几分钟。"),
  "dp.needService": text("Önce bir proje gerekiyor", "You need a project first", "Sie brauchen zuerst ein Projekt", "Vous avez d’abord besoin d’un projet", "需要先创建项目"),
  "dp.needServiceLead": text(
    "Dağıtım yapabilmek için etkin bir proje oluşturun.",
    "Create an active project before deploying.",
    "Erstellen Sie ein aktives Projekt, bevor Sie bereitstellen.",
    "Créez un projet actif avant de déployer.",
    "部署前需要创建一个已启用的项目。",
  ),
  "sv.orderTitle": text("Proje oluştur", "Create project", "Projekt erstellen", "Créer un projet", "创建项目"),
  "ad.servicesLead": text(
    "Tüm müşteri projeleri: kim neyi ne zaman oluşturdu.",
    "Every customer project: who created what, and when.",
    "Jedes Kundenprojekt: wer was erstellt hat und wann.",
    "Chaque projet client : qui a créé quoi, et quand.",
    "所有客户的项目：谁在何时创建了什么。",
  ),
  "dm.reason.TRIAL": domainUnavailable,
  "dm.reason.FREE_PLAN": domainUnavailable,
};

/** Sözlüğe Internal metinlerini uygular (kopya döner; girdiyi değiştirmez). */
export function applyInternalCopy<T extends Record<string, unknown>>(dictionary: T, lang: Language): T {
  const out: Record<string, unknown> = { ...dictionary };
  for (const [key, values] of Object.entries(INTERNAL_COPY_OVERRIDES)) {
    if (key in out) out[key] = values[lang];
  }
  return out as T;
}
