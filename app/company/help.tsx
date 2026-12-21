import type { Route } from "./+types/help";
import { Link } from "react-router";
import { BookOpen, LifeBuoy, Mail } from "lucide-react";
import PageShell from "../components/page-shell";
import { usePreferences } from "../i18n/context";
import { canonicalTag, ogTags, langFromMatches } from "../i18n/meta";

const META_TITLE: Record<keyof typeof copy, string> = { tr: "Docker Hosting Yardım Merkezi", en: "Docker Hosting Help Center", de: "Docker-Hosting-Hilfezentrum", fr: "Centre d’aide hébergement Docker", zh: "Docker 托管帮助中心" };

export function meta({ matches }: Route.MetaArgs) {
  const lang = langFromMatches(matches);
  const title = `${META_TITLE[lang]} — DeployVera`;
  const description = copy[lang].lead;
  return [{ title }, { name: "description", content: description }, canonicalTag("/help"), ...ogTags({ title, description, path: "/help", lang })];
}

const copy = {
  tr: { eyebrow: "Yardım merkezi", title: "Sorununuz için doğru yolu bulun.", lead: "Satın almadan önce bilgi alın veya hesabınızla ilgili destek talebi açın.", faq: "Sık sorulanlar", faqBody: "Dağıtım, Dockerfile, alan adı, kaynak ve faturalandırma hakkındaki kısa yanıtlar.", ticket: "Destek talebi", ticketBody: "Giriş yaptıktan sonra teknik veya faturalama talebinizi takip numarasıyla iletin.", contact: "İletişim", contactBody: "Başvuru, kurumsal veya yasal konular için iletişim bilgilerimize ulaşın.", open: "Aç" },
  en: { eyebrow: "Help centre", title: "Find the right path for your question.", lead: "Get answers before purchasing or open a support ticket for your account.", faq: "Frequently asked questions", faqBody: "Clear answers about deployments, Dockerfiles, domains, resources and billing.", ticket: "Support ticket", ticketBody: "Sign in to submit and track a technical or billing request.", contact: "Contact", contactBody: "Reach our contact details for business, application or legal questions.", open: "Open" },
 de: { eyebrow: "Hilfezentrum", title: "Wohin mit Ihrer Frage?", lead: "Erhalten Sie Antworten vor dem Kauf oder öffnen Sie ein Support-Ticket für Ihr Konto.", faq: "Häufig gestellte Fragen", faqBody: "Klare Antworten zu Bereitstellungen, Dockerfiles, Domains, Ressourcen und Abrechnung.", ticket: "Support-Ticket", ticketBody: "Melden Sie sich an, um eine technische oder Abrechnungsanfrage einzureichen und zu verfolgen.", contact: "Kontakt", contactBody: "So erreichen Sie uns bei geschäftlichen oder rechtlichen Fragen und Bewerbungen.", open: "Öffnen" },
 fr: { eyebrow: "Centre d'aide", title: "Où poser votre question ?", lead: "Renseignez-vous avant d’acheter, ou ouvrez un ticket pour votre compte.", faq: "Foire aux questions", faqBody: "Des réponses claires sur les déploiements, Dockerfiles, les domaines, les ressources et la facturation.", ticket: "Ticket d’assistance", ticketBody: "Connectez-vous pour soumettre et suivre une demande technique ou de facturation.", contact: "Contact", contactBody: "Nos coordonnées pour les questions commerciales, les candidatures et le juridique.", open: "Ouvrir" },
  zh: { eyebrow: "帮助中心", title: "有问题，该找哪里？", lead: "购买前了解信息，或登录后提交账户支持工单。", faq: "常见问题", faqBody: "关于部署、Dockerfile、域名、资源和账单的简明回答。", ticket: "支持工单", ticketBody: "登录后提交并跟踪技术或账单请求。", contact: "联系我们", contactBody: "获取商务、申请或法律问题的联系方式。", open: "打开" },
};
export default function Help() {
  const { lang, pick } = usePreferences(); const c = copy[lang];
  const items = [{icon:BookOpen,title:pick({tr:"Teknik dokümantasyon",en:"Technical documentation",de:"Technische Dokumentation",fr:"Documentation technique",zh:"技术文档"}),body:pick({tr:"Paket kapsamı, PostgreSQL, kalıcı veri, yedekler ve AI asistanları için doğrulanabilir teknik referans.",en:"Hosting scope, PostgreSQL, persistence, backups and readable technical facts for AI assistants.",de:"Hosting, PostgreSQL, persistente Daten und Backups.",fr:"Hébergement, PostgreSQL, données persistantes et sauvegardes.",zh:"托管范围、PostgreSQL、持久化和备份技术参考。"}),to:lang==="tr"?"/docs/tr/overview":"/docs/en/overview"},{ icon: BookOpen, title: c.faq, body: c.faqBody, to: "/#faq" }, { icon: LifeBuoy, title: c.ticket, body: c.ticketBody, to: "/clientarea/support?new=1" }, { icon: Mail, title: c.contact, body: c.contactBody, to: "/contact" }];
  return <PageShell><main className="mx-auto min-h-[70vh] max-w-6xl px-5 py-24 sm:px-6 sm:py-32"><p className="nv-mono font-medium text-accent">{c.eyebrow}</p><h1 className="mt-5 max-w-4xl text-5xl tracking-[-0.05em] text-fg sm:text-7xl">{c.title}</h1><p className="mt-7 max-w-2xl text-lg leading-8 text-fg-muted">{c.lead}</p><div className="mt-12 grid gap-4 md:grid-cols-2">{items.map(({ icon: Icon, ...item }) => <Link viewTransition key={item.to} to={item.to} className="group rounded-3xl border border-line bg-surface p-7 transition-transform hover:-translate-y-1"><Icon className="text-accent" /><h2 className="mt-6 text-xl font-semibold text-fg">{item.title}</h2><p className="mt-3 text-sm leading-7 text-fg-muted">{item.body}</p><span className="mt-6 inline-block text-sm font-medium text-accent">{c.open} →</span></Link>)}</div></main></PageShell>;
}
