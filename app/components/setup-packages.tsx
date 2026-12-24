import { Link } from "react-router";
import { usePreferences } from "../i18n/context";
import type { Localized } from "../i18n/config";
import type { BillingCurrency } from "../data/currency";
import { formatPrice } from "../data/plans";
import { BUSINESS_WAITLIST_PATH, SETUP_PACKAGES, setupPackagePrice, setupRequestPath, type SetupPackageId } from "../data/setup-packages";

export const L = (tr: string, en: string, zh: string, de: string, fr: string): Localized => ({ tr, en, zh, de, fr });

export const setupCopy = {
  heading: L("Kurulum paketleri", "Setup packages", "安装套餐", "Einrichtungspakete", "Forfaits de mise en place"),
  lead: L(
    "İstersen kurulumu bizimle yapabilirsin. Tek seferlik, isteğe bağlı bir hizmettir.",
    "If you prefer, we can do the setup with you. It is a one-time, optional service.",
    "如果愿意，我们可以与您一起完成安装。这是一次性、可选的服务。",
    "Wenn Sie möchten, richten wir gemeinsam mit Ihnen ein. Es ist ein einmaliger, optionaler Service.",
    "Si vous le souhaitez, nous faisons la mise en place avec vous. C’est un service ponctuel et facultatif.",
  ),
  oneTime: L("tek seferlik", "one-time", "一次性", "einmalig", "ponctuel"),
  days: L("{n} iş günü", "{n} business days", "{n} 个工作日", "{n} Werktage", "{n} jours ouvrés"),
  request: L("Kurulum iste", "Request setup", "申请安装", "Einrichtung anfragen", "Demander la mise en place"),
  notes: [
    L("Canlıya alma hizmeti fatura ile ödenir; talebin ardından fatura ve ödeme bilgileri e-postayla gönderilir.", "The Go-live service is paid by invoice; payment details are emailed after your request.", "上线服务通过发票支付；提交申请后将通过电子邮件发送发票和付款信息。", "Der Go-live-Service wird per Rechnung bezahlt; Zahlungsdetails folgen nach Ihrer Anfrage per E-Mail.", "Le service de mise en ligne est réglé sur facture ; les détails de paiement sont envoyés par e-mail après votre demande."),
    L("İsteğe bağlı; kurulumu her zaman ücretsiz olarak kendin yapabilirsin.", "Optional; you can always set up yourself for free.", "可选；您始终可以免费自行安装。", "Optional; Sie können jederzeit kostenlos selbst einrichten.", "Facultatif ; vous pouvez toujours le faire vous-même gratuitement."),
    L("İlk 10 tasarım ortağımızın ilk projesi için ücretsiz.", "Free for the first project of our first 10 design partners.", "前 10 位设计合作伙伴的第一个项目免费。", "Kostenlos für das erste Projekt unserer ersten 10 Design-Partner.", "Gratuit pour le premier projet de nos 10 premiers partenaires de conception."),
  ],
  business: L(
    "Daha büyük bir pakete mi ihtiyacın var? Business (8 vCPU, 8 GB RAM, 50 GB disk, 25 uygulama) bekleme listesinde.",
    "Need a bigger plan? Business (8 vCPU, 8 GB RAM, 50 GB disk, 25 applications) is on the waitlist.",
    "需要更大的套餐？Business（8 vCPU、8 GB 内存、50 GB 磁盘、25 个应用）目前开放候补名单。",
    "Brauchen Sie einen größeren Tarif? Business (8 vCPU, 8 GB RAM, 50 GB Speicher, 25 Anwendungen) steht auf der Warteliste.",
    "Besoin d’un forfait plus grand ? Business (8 vCPU, 8 Go de RAM, 50 Go de disque, 25 applications) est sur liste d’attente.",
  ),
  waitlist: L("Bekleme listesine yazıl", "Join the waitlist", "加入候补名单", "Auf die Warteliste", "Rejoindre la liste d’attente"),
};

export const packageCopy: Record<SetupPackageId, { name: Localized; scope: Localized }> = {
  golive: {
    name: L("Canlıya alma", "Go-live", "上线服务", "Go-live", "Mise en ligne"),
    scope: L(
      "Botunuzu (ses botu, WhatsApp botu, n8n akışı veya MCP sunucusu) sizin yerinize yayına alırız: depo, Dockerfile, alan adı + SSL, ortam değişkenleri, canlı kontrol ve ilk günlük kayıtlarının gözden geçirilmesi.",
      "We put your bot (voice bot, WhatsApp bot, n8n flow or MCP server) live for you: repository, Dockerfile, domain + SSL, environment variables, a live check and a review of the first logs.",
      "我们替您将机器人（语音机器人、WhatsApp 机器人、n8n 流程或 MCP 服务器）上线：仓库、Dockerfile、域名 + SSL、环境变量、上线检查并复查首批日志。",
      "Wir bringen Ihren Bot (Sprachbot, WhatsApp-Bot, n8n-Flow oder MCP-Server) für Sie live: Repository, Dockerfile, Domain + SSL, Umgebungsvariablen, Live-Prüfung und Durchsicht der ersten Logs.",
      "Nous mettons votre bot (bot vocal, bot WhatsApp, flux n8n ou serveur MCP) en ligne pour vous : dépôt, Dockerfile, domaine + SSL, variables d’environnement, vérification en ligne et revue des premiers journaux.",
    ),
  },
  quick: {
    name: L("Hızlı Kurulum", "Quick setup", "快速安装", "Schnelle Einrichtung", "Mise en place rapide"),
    scope: L(
      "Tek uygulama: Git deposu, Dockerfile veya otomatik algılama, alan adı + SSL, ortam değişkenleri, bir veritabanı bağlantısı, canlı kontrol.",
      "One app: Git repo, Dockerfile or automatic detection, domain + SSL, environment variables, one database connection, live check.",
      "一个应用：Git 仓库、Dockerfile 或自动检测、域名 + SSL、环境变量、一个数据库连接、上线检查。",
      "Eine App: Git-Repository, Dockerfile oder automatische Erkennung, Domain + SSL, Umgebungsvariablen, eine Datenbankverbindung, Live-Prüfung.",
      "Une application : dépôt Git, Dockerfile ou détection automatique, domaine + SSL, variables d’environnement, une connexion à une base de données, vérification en ligne.",
    ),
  },
  migration: {
    name: L("Taşıma", "Migration", "迁移", "Migration", "Migration"),
    scope: L(
      "Heroku, Vercel, Netlify, Supabase (veritabanı), bir VPS veya Compose projesinden en fazla 3 uygulama ve 1 veritabanı taşınır.",
      "Up to 3 apps and 1 database moved from Heroku, Vercel, Netlify, Supabase (database), a VPS or a Compose project.",
      "从 Heroku、Vercel、Netlify、Supabase（数据库）、VPS 或 Compose 项目迁移最多 3 个应用和 1 个数据库。",
      "Bis zu 3 Apps und 1 Datenbank werden von Heroku, Vercel, Netlify, Supabase (Datenbank), einem VPS oder einem Compose-Projekt umgezogen.",
      "Jusqu’à 3 applications et 1 base de données migrées depuis Heroku, Vercel, Netlify, Supabase (base de données), un VPS ou un projet Compose.",
    ),
  },
  agency: {
    name: L("Ajans Başlangıç", "Agency starter", "代理机构入门", "Agentur-Start", "Démarrage agence"),
    scope: L(
      "En fazla 10 müşteri projesi ve bir onboarding çalıştayı.",
      "Up to 10 client projects plus an onboarding workshop.",
      "最多 10 个客户项目，另含一次上手工作坊。",
      "Bis zu 10 Kundenprojekte plus ein Onboarding-Workshop.",
      "Jusqu’à 10 projets clients et un atelier d’accueil.",
    ),
  },
};

/** Optional setup packages and the Business waitlist line; shown below the plan cards. */
export default function SetupPackages({ currency }: { currency: BillingCurrency }) {
  const { pick, lang } = usePreferences();
  return (
    <section id="setup-packages" aria-labelledby="setup-packages-heading" data-testid="setup-packages" className="mx-auto mt-16 max-w-6xl scroll-mt-24">
      <h2 id="setup-packages-heading" className="text-2xl font-semibold tracking-[-0.04em] text-fg sm:text-3xl">{pick(setupCopy.heading)}</h2>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-fg-muted">{pick(setupCopy.lead)}</p>
      <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
        {SETUP_PACKAGES.map((pkg) => (
          <article key={pkg.id} data-setup-package={pkg.id} className="flex flex-col rounded-[20px] border border-line bg-surface p-7">
            <h3 className="text-lg font-semibold text-fg">{pick(packageCopy[pkg.id].name)}</h3>
            <p className="mt-5"><span className="text-3xl font-medium tracking-[-0.05em] text-fg">{formatPrice(setupPackagePrice(pkg, currency), lang, currency)}</span><span className="ml-2 text-sm text-fg-muted">{pick(setupCopy.oneTime)}</span></p>
            <p className="mt-4 flex-1 text-sm leading-relaxed text-fg-muted">{pick(packageCopy[pkg.id].scope)}</p>
            <p className="mt-4 text-xs text-fg-subtle">{pick(setupCopy.days).replace("{n}", String(pkg.businessDays))}</p>
            <Link to={setupRequestPath(pkg.id)} className="nv-btn nv-btn-ghost mt-6 text-center">{pick(setupCopy.request)}</Link>
          </article>
        ))}
      </div>
      <ul className="mt-6 space-y-1.5 text-sm leading-relaxed text-fg-muted">{setupCopy.notes.map((note) => <li key={note.en}>{pick(note)}</li>)}</ul>
      <p data-testid="business-waitlist" className="mt-10 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm leading-relaxed text-fg-muted">
        <span>{pick(setupCopy.business)}</span>
        <Link to={BUSINESS_WAITLIST_PATH} className="font-semibold text-accent underline underline-offset-4">{pick(setupCopy.waitlist)}</Link>
      </p>
    </section>
  );
}
