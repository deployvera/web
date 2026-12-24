import type { Language } from "../i18n/config";

type Item = readonly [title: string, body: string];
export type TrustCopy = {
  metaTitle: string; eyebrow: string; title: string; lead: string;
  items: readonly Item[];
  statusTitle: string; statusBody: string; statusCta: string;
  supportCta: string; emailCta: string;
};

/** Only commitments the product and existing site copy support. No user counts, no uptime figures. */
export const trustCopy: Record<Language, TrustCopy> = {
  tr: {
    metaTitle: "Güven ve şeffaflık: çıkış, destek, durum sayfası",
    eyebrow: "GÜVEN VE ŞEFFAFLIK",
    title: "Bir şey ters giderse ne olur? Önceden yazıyoruz.",
    lead: "DeployVera'yı kurucu işletiyor. Kodunuzun ve alan adınızın kime ait olduğunu, destek taahhüdünü ve durum sayfasını burada bulabilirsiniz.",
    items: [
      ["Çıkış: kodunuz sizde kalır", "Uygulamanızın kodu kendi Git deponuzda durur; DeployVera yalnızca oradan derler ve yayınlar. Ortam değişkenleri panelde listelenir; kimlik doğrulamasından sonra değerlerini görüntüleyip başka yere taşıyabilirsiniz. Alan adınız sizin kalır: DNS kaydı kendi alan adı sağlayıcınızdadır, istediğiniz zaman başka yere yönlendirebilirsiniz."],
      ["Hizmetin kapatılması", "Hizmeti kapatma kararı alınırsa en az 90 gün önceden e-postayla bildirilir ve taşınma için destek verilir."],
      ["Destek", "Destek talepleri iş günlerinde 24 saat içinde yanıtlanır. Talebi panelden açabilir veya e-posta gönderebilirsiniz."],
      ["Sunucu konumu", "Sunucular Türkiye'de ve AB'dedir. Seçilebilen konumlar pakete göre değişir ve paket tablosunda görünür."],
      ["Kim işletiyor", "Kurucu tarafından işletilir; ilk kurulumu birlikte yapabiliriz."],
    ],
    statusTitle: "Sistem durumu",
    statusBody: "Web uygulaması ve API'nin durumunu, olay geçmişini ve bakım duyurularını durum sayfasından izleyebilirsiniz.",
    statusCta: "Durum sayfasını aç",
    supportCta: "Destek talebi aç",
    emailCta: "E-posta gönder",
  },
  en: {
    metaTitle: "Trust and transparency: exit, support, status page",
    eyebrow: "TRUST AND TRANSPARENCY",
    title: "What if something goes wrong? We put it in writing first.",
    lead: "DeployVera is run by its founder. Here is what stays yours, what to expect from support, and where to follow the platform status.",
    items: [
      ["Exit: your code stays yours", "Your application code lives in your own Git repository; DeployVera only builds and deploys from it. Environment variables are listed in the panel, and after identity verification their values can be viewed and moved elsewhere. Your custom domain stays yours: its DNS lives at your own registrar and you can point it elsewhere at any time."],
      ["If the service is discontinued", "If a decision is made to discontinue the service, customers will be notified by email at least 90 days in advance and migration support will be provided."],
      ["Support", "Support requests are answered within 24 hours on business days. Open a ticket from the panel or send an email."],
      ["Server location", "Servers are in Türkiye and the EU. Available locations depend on the plan and are shown in the plan table."],
      ["Who runs it", "Operated by the founder; we can do the first setup together."],
    ],
    statusTitle: "System status",
    statusBody: "Follow the web application and API status, incident history and maintenance notices on the status page.",
    statusCta: "Open status page",
    supportCta: "Open a support ticket",
    emailCta: "Send an email",
  },
  de: {
    metaTitle: "Vertrauen und Transparenz: Ausstieg, Support, Statusseite",
    eyebrow: "VERTRAUEN UND TRANSPARENZ",
    title: "Was passiert, wenn etwas schiefgeht? Wir schreiben es vorab auf.",
    lead: "DeployVera wird vom Gründer betrieben. Hier steht, was Ihnen gehört, was Sie vom Support erwarten können und wo Sie den Plattformstatus verfolgen.",
    items: [
      ["Ausstieg: Ihr Code bleibt Ihr Code", "Der Code Ihrer Anwendung liegt in Ihrem eigenen Git-Repository; DeployVera baut und veröffentlicht nur daraus. Umgebungsvariablen werden im Panel aufgelistet; nach der Identitätsprüfung lassen sich ihre Werte anzeigen und anderswohin übernehmen. Ihre Domain bleibt Ihre: Der DNS-Eintrag liegt bei Ihrem eigenen Registrar, Sie können ihn jederzeit umleiten."],
      ["Bei Einstellung des Dienstes", "Wird beschlossen, den Dienst einzustellen, werden Kunden mindestens 90 Tage vorher per E-Mail informiert und beim Umzug unterstützt."],
      ["Support", "Supportanfragen werden an Werktagen innerhalb von 24 Stunden beantwortet. Eröffnen Sie ein Ticket im Panel oder schreiben Sie eine E-Mail."],
      ["Serverstandort", "Die Server stehen in der Türkei und in der EU. Verfügbare Standorte hängen vom Tarif ab und stehen in der Tariftabelle."],
      ["Wer betreibt es", "Vom Gründer betrieben; die erste Einrichtung können wir gemeinsam machen."],
    ],
    statusTitle: "Systemstatus",
    statusBody: "Status von Webanwendung und API, Störungsverlauf und Wartungshinweise finden Sie auf der Statusseite.",
    statusCta: "Statusseite öffnen",
    supportCta: "Support-Ticket eröffnen",
    emailCta: "E-Mail senden",
  },
  fr: {
    metaTitle: "Confiance et transparence : sortie, support, page d'état",
    eyebrow: "CONFIANCE ET TRANSPARENCE",
    title: "Et si quelque chose tourne mal ? Nous l'écrivons d'avance.",
    lead: "DeployVera est exploité par son fondateur. Voici ce qui reste à vous, ce que vous pouvez attendre du support et où suivre l'état de la plateforme.",
    items: [
      ["Sortie : votre code reste à vous", "Le code de votre application reste dans votre propre dépôt Git ; DeployVera ne fait que le construire et le déployer. Les variables d'environnement sont listées dans le panneau ; après vérification d'identité, leurs valeurs peuvent être affichées et reprises ailleurs. Votre domaine reste à vous : son DNS est chez votre propre registrar et vous pouvez le rediriger à tout moment."],
      ["En cas d'arrêt du service", "Si une décision d'arrêt du service est prise, les clients en seront informés par e-mail au moins 90 jours à l'avance et un soutien à la migration sera apporté."],
      ["Support", "Les demandes de support reçoivent une réponse sous 24 heures les jours ouvrés. Ouvrez un ticket depuis le panneau ou écrivez un e-mail."],
      ["Emplacement des serveurs", "Les serveurs sont en Türkiye et dans l'UE. Les emplacements disponibles dépendent du forfait et figurent dans le tableau des forfaits."],
      ["Qui l'exploite", "Exploité par le fondateur ; nous pouvons faire la première installation ensemble."],
    ],
    statusTitle: "État du système",
    statusBody: "Suivez l'état de l'application web et de l'API, l'historique des incidents et les avis de maintenance sur la page d'état.",
    statusCta: "Ouvrir la page d'état",
    supportCta: "Ouvrir un ticket",
    emailCta: "Envoyer un e-mail",
  },
  zh: {
    metaTitle: "信任与透明：退出、支持、状态页面",
    eyebrow: "信任与透明",
    title: "出了问题怎么办？我们先把话写清楚。",
    lead: "DeployVera 由创始人运营。这里说明哪些内容始终属于你、你可以期待怎样的支持，以及在哪里查看平台状态。",
    items: [
      ["退出：代码始终属于你", "应用代码保存在你自己的 Git 仓库中，DeployVera 只负责从仓库构建和部署。环境变量可在面板中列出，完成身份验证后可查看其值并迁移到其他地方。你的域名仍归你所有：DNS 记录在你自己的注册商处，你可以随时改为指向其他地方。"],
      ["如果服务终止", "如果我们决定终止服务，将至少提前 90 天通过电子邮件通知客户，并为迁移提供支持。"],
      ["支持", "工作日收到的支持请求，我们会在 24 小时内回复。你可以在面板提交工单或发送电子邮件。"],
      ["服务器位置", "服务器位于土耳其和欧盟。可选位置因套餐而异，并显示在套餐表中。"],
      ["由谁运营", "由创始人运营；首次部署我们可以一起完成。"],
    ],
    statusTitle: "系统状态",
    statusBody: "可在状态页面查看 Web 应用和 API 的状态、事件历史和维护通知。",
    statusCta: "打开状态页面",
    supportCta: "提交支持工单",
    emailCta: "发送电子邮件",
  },
};
