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
}
