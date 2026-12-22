import { brandAssets } from "../components/brand-assets";
import { Link, redirect } from "react-router";
import type { Route } from "./+types/blog-post";
import PageShell from "../components/page-shell";
import StructuredData from "../components/structured-data";
import { ENTRY_SIGNUP_PATH } from "../data/offer-copy";
import { freePlanCopy } from "../data/free-plan";
import { LOCALES } from "../i18n/config";
import { usePreferences } from "../i18n/context";
import { canonicalTag, langFromMatches, ogTags } from "../i18n/meta";
import { languageForRequest } from "../i18n/request-language.server";
import { findBlogPost, findBlogPostByEnSlug, localizedBlogPost } from "./blog-posts";
import { blogIndexPath, blogPostAlternates, blogPostPath } from "./blog-paths";
import { alternateTags } from "./vercel-alternates";
import BlogBlocks from "./blog-blocks";
import { RELATED_POSTS } from "./blog/related";
import { loadPlanCatalogForRequest } from "../catalog/plans.server";

const copy = {
  tr: { missing: "Yazı bulunamadı", minutes: "dk okuma", team: "DeployVera ekibi", ctaTitle: "DeployVera PaaS’i ücretsiz başlayarak deneyin", ctaBody: "Depolarınızı GitHub veya GitLab’dan bağlayın ve ücretsiz paketle yayına alın. Kart gerekmez; Studio ilk günden ücretli, aylık ya da yıllık faturalanan bir pakettir.", trial: freePlanCopy("tr").start, pricing: "Canlı fiyatları incele", related: "İlgili rehberler" },
  en: { missing: "Article not found", minutes: "min read", team: "DeployVera team", ctaTitle: "Try DeployVera PaaS by starting free", ctaBody: "Connect a GitHub or GitLab repository and deploy it on the free plan. No card required; Studio is paid from day one and billed monthly or yearly.", trial: freePlanCopy("en").start, pricing: "See live pricing", related: "Related guides" },
 de: { missing: "Artikel nicht gefunden", minutes: "Min. Lesezeit", team: "DeployVera-Team", ctaTitle: "Testen Sie DeployVera PaaS kostenlos", ctaBody: "Verbinden Sie ein GitHub- oder GitLab-Repository und stellen Sie es im kostenlosen Tarif bereit. Keine Karte nötig; Studio ist ab dem ersten Tag kostenpflichtig und wird monatlich oder jährlich abgerechnet.", trial: freePlanCopy("de").start, pricing: "Siehe Live-Preise", related: "Verwandte Anleitungen" },
 fr: { missing: "Article non trouvé", minutes: "min de lecture", team: "Équipe DeployVera", ctaTitle: "Essayez DeployVera PaaS gratuitement", ctaBody: "Connectez un dépôt GitHub ou GitLab et déployez-le avec l’offre gratuite. Sans carte bancaire ; Studio est payant dès le premier jour, facturé au mois ou à l’année.", trial: freePlanCopy("fr").start, pricing: "Voir prix en direct", related: "Guides connexes" },
  zh: { missing: "未找到文章", minutes: "分钟阅读", team: "DeployVera 团队", ctaTitle: "免费开始体验 DeployVera PaaS", ctaBody: "连接 GitHub 或 GitLab 仓库，用免费套餐部署。无需银行卡；Studio 从第一天起付费，按月或按年计费。", trial: freePlanCopy("zh").start, pricing: "查看实时价格", related: "相关文章" },
} as const;

/** /tr/blog/<tr-slug> and /blog/<en-slug>; the old cross-language slugs 301 to the right one. */
export async function loader({ params, request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const turkishPath = url.pathname.startsWith("/tr/");
  const post = turkishPath ? findBlogPost(params.slug) : findBlogPostByEnSlug(params.slug);
  if (!post) {
    const other = turkishPath ? findBlogPostByEnSlug(params.slug) : findBlogPost(params.slug);
    if (!other) throw new Response("Article not found", { status: 404 });
    throw redirect(`${blogPostPath(other, turkishPath ? "tr" : "en")}${url.search}`, 301);
  }
  // A visitor who chose Turkish lands on the Turkish URL (crawlers send no cookie and stay on the English one).
  if (!turkishPath && languageForRequest(request) === "tr") throw redirect(`${blogPostPath(post, "tr")}${url.search}`, 302);
  // Only posts with a plan table need the catalogue; the rest skip the API call.
  if (!post.sections.some((section) => section.body.some((block) => "fit" in block))) return null;
  const { catalog } = await loadPlanCatalogForRequest(request, { category: "container" });
  return { plans: catalog?.plans ?? [] };
}

export function meta({ params, matches }: Route.MetaArgs) {
  const lang = langFromMatches(matches);
  const source = findBlogPost(params.slug) ?? findBlogPostByEnSlug(params.slug);
  if (!source) return [{ title: `${copy[lang].missing} — DeployVera` }, { name: "robots", content: "noindex" }];
  const post = localizedBlogPost(source, lang);
  const path = blogPostPath(source, lang === "tr" ? "tr" : "en");
  return [{ title: `${post.title} — DeployVera` }, { name: "description", content: post.description }, canonicalTag(path), ...alternateTags(blogPostAlternates(source)), ...ogTags({ title: `${post.title} — DeployVera`, description: post.description, path, lang, type: "article", image: post.cover.src, imageAlt: post.cover.alt, imageHeight: 675 })];
}

export default function BlogPost({ params, loaderData }: Route.ComponentProps) {
  const { lang } = usePreferences();
  const source = (findBlogPost(params.slug) ?? findBlogPostByEnSlug(params.slug))!;
  const post = localizedBlogPost(source, lang);
  const t = copy[lang];
  const path = blogPostPath(source, lang === "tr" ? "tr" : "en");
  const origin = "https://deployvera.com";
  const articleId = `${origin}${path}#article`;
  const updatedDate = new Intl.DateTimeFormat(LOCALES[lang], { dateStyle: "long", timeZone: "UTC" }).format(new Date(`${post.updated}T12:00:00Z`));
  return (
    <PageShell>
      <StructuredData value={{ "@context": "https://schema.org", "@type": "Article", headline: post.title, description: post.description, datePublished: post.published, dateModified: post.updated, inLanguage: lang, "@id": articleId, author: { "@type": "Person", name: "Yusuf Celal Çelik", jobTitle: "Founder", url: `${origin}/about` }, publisher: { "@type": "Organization", name: "DeployVera", logo: { "@type": "ImageObject", url: `https://deployvera.com${brandAssets.png512}` } }, mainEntityOfPage: `https://deployvera.com${path}`, image: `https://deployvera.com${post.cover.src}` }} />
      <StructuredData value={{ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "DeployVera", item: `${origin}${lang === "tr" ? "/tr" : "/"}` }, { "@type": "ListItem", position: 2, name: "Blog", item: `${origin}${blogIndexPath(lang === "tr" ? "tr" : "en")}` }, { "@type": "ListItem", position: 3, name: post.title, item: `${origin}${path}` }] }} />
      <article className="mx-auto max-w-3xl px-5 py-20 sm:px-6 sm:py-28">
        <p className="nv-mono font-medium text-accent">{post.keyword}</p>
        <h1 className="mt-5 text-4xl font-semibold tracking-[-0.05em] text-fg sm:text-6xl">{post.title}</h1>
        <div className="mt-5 flex flex-wrap gap-4 text-xs text-fg-subtle"><time dateTime={post.updated}>{updatedDate}</time><span>{post.minutes} {t.minutes}</span><span>{t.team}</span></div>
        <p className="mt-8 text-xl leading-9 text-fg-muted">{post.intro}</p>
        <div className="mt-12 space-y-12">
          {post.sections.map((section) => <section key={section.heading}><h2 className="text-3xl font-semibold tracking-[-0.035em] text-fg">{section.heading}</h2><div className="mt-5 space-y-4 text-base leading-8 text-fg-muted"><BlogBlocks blocks={section.body} lang={lang} plans={loaderData?.plans} /></div>{section.links && <div className="mt-5 flex flex-col items-start gap-3">{section.links.map((link) => link.href.startsWith("/") ? <Link viewTransition key={link.href} to={link.href} className="text-sm font-semibold text-accent underline underline-offset-4">{link.label}</Link> : <a key={link.href} href={link.href} className="text-sm font-semibold text-accent underline underline-offset-4">{link.label}</a>)}</div>}</section>)}
        </div>
        <aside className="mt-14 rounded-2xl border border-accent/30 bg-accent/5 p-6"><h2 className="text-xl font-semibold text-fg">{t.ctaTitle}</h2><p className="mt-2 text-sm leading-7 text-fg-muted">{t.ctaBody}</p><div className="mt-5 flex flex-wrap gap-3"><Link viewTransition to={ENTRY_SIGNUP_PATH} className="nv-btn nv-btn-primary">{t.trial}</Link><Link viewTransition to="/docker" className="nv-btn nv-btn-ghost">{t.pricing}</Link></div></aside>
        <nav aria-label={t.related} className="mt-12 border-t border-line pt-8"><p className="text-sm font-semibold text-fg">{t.related}</p><div className="mt-3 flex flex-col gap-2">{RELATED_POSTS[source.slug].map((slug) => { const candidate = findBlogPost(slug)!; const related = localizedBlogPost(candidate, lang); return <Link viewTransition key={candidate.slug} to={blogPostPath(candidate, lang)} className="text-sm text-accent hover:underline">{related.title}</Link>; })}</div></nav>
      </article>
    </PageShell>
  );
}
