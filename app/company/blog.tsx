import { ArrowRight, CalendarDays } from "lucide-react";
import { Link, redirect } from "react-router";
import type { Route } from "./+types/blog";
import PageShell from "../components/page-shell";
import { languageForRequest } from "../i18n/request-language.server";
import { BLOG_POSTS, localizedBlogPost } from "./blog-posts";
import { BLOG_INDEX_ALTERNATES, blogIndexPath, blogPostPath } from "./blog-paths";
import { alternateTags } from "./vercel-alternates";
import { usePreferences } from "../i18n/context";
import { LOCALES } from "../i18n/config";
import { canonicalTag, langFromMatches, ogTags } from "../i18n/meta";

const copy = {
  tr: { title: "Docker, PaaS ve Dağıtım Rehberleri — DeployVera Blog", description: "Docker uygulama yayınlama, Vercel alternatifleri, Node.js hosting ve öngörülebilir PaaS fiyatlandırması hakkında uygulamalı rehberler.", heading: "Dağıtımı daha anlaşılır hâle getiren notlar.", lead: "Docker, PaaS fiyatlandırması ve GitHub tabanlı dağıtım yazıları.", read: "Yazıyı oku", minutes: "dk" },
  en: { title: "Docker, PaaS and Deployment Guides — DeployVera Blog", description: "Practical guides to Docker deployment, Vercel alternatives, Node.js hosting and predictable PaaS pricing.", heading: "Notes that make deployment easier to understand.", lead: "Practical articles on Docker, PaaS pricing and GitHub deployments.", read: "Read article", minutes: "min" },
 de: { title: "Docker, PaaS und Deployment Guides — DeployVera Blog", description: "Praxisanleitungen zu Docker-Deployments, Vercel-Alternativen, Node.js-Hosting und vorhersehbare PaaS-Preise.", heading: "Deployment verständlich erklärt.", lead: "Artikel aus der Praxis über Docker, PaaS-Preise und Deployments aus GitHub.", read: "Artikel lesen", minutes: "Min." },
 fr: { title: "Docker, PaaS et guides de déploiement — DeployVera Blog", description: "Guides pratiques pour le déploiement Docker, les alternatives Vercel, l'hébergement Node.js et les tarifs PaaS prévisibles.", heading: "Le déploiement, expliqué simplement.", lead: "Des articles concrets sur Docker, les tarifs PaaS et le déploiement depuis GitHub.", read: "Lire l'article", minutes: "min." },
  zh: { title: "Docker、PaaS 与部署指南 — DeployVera 博客", description: "关于 Docker 部署、Vercel 替代方案、Node.js 托管和可预测的 PaaS 定价的实用指南。", heading: "让部署更容易理解的文章。", lead: "介绍 Docker、PaaS 定价和基于 GitHub 的部署。", read: "阅读文章", minutes: "分钟" },
} as const;

export function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  if (url.pathname === "/blog" && languageForRequest(request) === "tr") throw redirect(`/tr/blog${url.search}`, 302);
  return null;
}

export function meta({ matches }: Route.MetaArgs) {
  const lang = langFromMatches(matches);
  const { title, description } = copy[lang];
  const path = blogIndexPath(lang === "tr" ? "tr" : "en");
  return [{ title }, { name: "description", content: description }, canonicalTag(path), ...alternateTags(BLOG_INDEX_ALTERNATES), ...ogTags({ title, description, path, lang })];
}

export default function Blog() {
  const { lang } = usePreferences();
  const t = copy[lang];
  return (
    <PageShell>
      <div className="mx-auto max-w-6xl px-5 py-24 sm:px-6 sm:py-32">
        <p className="nv-mono font-medium text-accent">DeployVera blog</p>
        <h1 className="mt-5 max-w-4xl text-5xl tracking-[-0.05em] text-fg sm:text-7xl">{t.heading}</h1>
        <p className="mt-7 max-w-2xl text-lg leading-8 text-fg-muted">{t.lead}</p>
        <div className="mt-14 grid gap-5 md:grid-cols-2">
          {BLOG_POSTS.map((source, index) => {
            const post = localizedBlogPost(source, lang);
            return (
              <article key={post.slug} className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-surface transition hover:-translate-y-1 hover:border-accent/35 hover:shadow-[0_20px_55px_color-mix(in_srgb,var(--color-accent)_10%,transparent)]">
                {post.cover && <Link viewTransition to={blogPostPath(source, lang)} aria-label={`${post.title} — ${t.read}`} className="block overflow-hidden border-b border-line bg-bg-2"><img src={post.cover.src} width="1200" height="675" loading={index === 0 ? "eager" : "lazy"} decoding="async" alt={post.cover.alt} className="aspect-video w-full object-cover transition duration-500 group-hover:scale-[1.025]" /></Link>}
                <div className="flex flex-1 flex-col p-6">
                  <div className="flex flex-wrap items-center gap-4 text-xs text-fg-subtle"><span className="inline-flex items-center gap-1.5"><CalendarDays size={14} />{new Intl.DateTimeFormat(LOCALES[lang], { dateStyle: "long", timeZone: "UTC" }).format(new Date(`${post.published}T12:00:00Z`))}</span><span>{post.minutes} {t.minutes}</span></div>
                  <h2 className="mt-5 text-2xl font-semibold tracking-[-0.035em] text-fg">{post.title}</h2>
                  <p className="mt-3 flex-1 text-sm leading-7 text-fg-muted">{post.description}</p>
                  <Link viewTransition to={blogPostPath(source, lang)} className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-accent">{t.read} <ArrowRight size={15} /></Link>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </PageShell>
  );
}
