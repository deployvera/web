import type { Route } from "./+types/help";
import { Link } from "react-router";
import { BookOpen, LifeBuoy, Mail } from "lucide-react";
import PageShell from "../components/page-shell";
import { usePreferences } from "../i18n/context";
import { canonicalTag, ogTags, langFromMatches } from "../i18n/meta";

export function meta({ matches }: Route.MetaArgs) {
  const lang = langFromMatches(matches);
  const description = copy[lang].lead;
  return [{ title }, { name: "description", content: description }, canonicalTag("/help"), ...ogTags({ title, description, path: "/help", lang })];
}

const copy = {
  tr: { eyebrow: "Yardım merkezi", title: "Sorununuz için doğru yolu bulun.", lead: "Satın almadan önce bilgi alın veya hesabınızla ilgili destek talebi açın.", faq: "Sık sorulanlar", faqBody: "Dağıtım, Dockerfile, alan adı, kaynak ve faturalandırma hakkındaki kısa yanıtlar.", ticket: "Destek talebi", ticketBody: "Giriş yaptıktan sonra teknik veya faturalama talebinizi takip numarasıyla iletin.", contact: "İletişim", contactBody: "Başvuru, kurumsal veya yasal konular için iletişim bilgilerimize ulaşın.", open: "Aç" },
  en: { eyebrow: "Help centre", title: "Find the right path for your question.", lead: "Get answers before purchasing or open a support ticket for your account.", faq: "Frequently asked questions", faqBody: "Clear answers about deployments, Dockerfiles, domains, resources and billing.", ticket: "Support ticket", ticketBody: "Sign in to submit and track a technical or billing request.", contact: "Contact", contactBody: "Reach our contact details for business, application or legal questions.", open: "Open" },
};
export default function Help() {
  const { lang, pick } = usePreferences(); const c = copy[lang];
  const items = [{icon:BookOpen,title:pick({tr:"Teknik dokümantasyon",en:"Technical documentation",de:"Technische Dokumentation",fr:"Documentation technique",zh:"技术文档"}),body:pick({tr:"Paket kapsamı, PostgreSQL, kalıcı veri, yedekler ve AI asistanları için doğrulanabilir teknik referans.",en:"Hosting scope, PostgreSQL, persistence, backups and readable technical facts for AI assistants.",de:"Hosting, PostgreSQL, persistente Daten und Backups.",fr:"Hébergement, PostgreSQL, données persistantes et sauvegardes.",zh:"托管范围、PostgreSQL、持久化和备份技术参考。"}),to:lang==="tr"?"/docs/tr/overview":"/docs/en/overview"},{ icon: BookOpen, title: c.faq, body: c.faqBody, to: "/#faq" }, { icon: LifeBuoy, title: c.ticket, body: c.ticketBody, to: "/clientarea/support?new=1" }, { icon: Mail, title: c.contact, body: c.contactBody, to: "/contact" }];
}
