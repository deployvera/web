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
import { blogIndexPath, blogPostAlternates, blogPostPath } from "./blog-paths";
import { alternateTags } from "./vercel-alternates";
import BlogBlocks from "./blog-blocks";

const copy = {
} as const;

/** /tr/blog/<tr-slug> and /blog/<en-slug>; the old cross-language slugs 301 to the right one. */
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
}

export function meta({ params, matches }: Route.MetaArgs) {
  const lang = langFromMatches(matches);
  const source = findBlogPost(params.slug) ?? findBlogPostByEnSlug(params.slug);
  if (!source) return [{ title: `${copy[lang].missing} — DeployVera` }, { name: "robots", content: "noindex" }];
  const post = localizedBlogPost(source, lang);
  const path = blogPostPath(source, lang === "tr" ? "tr" : "en");
}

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
      <StructuredData value={{ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "DeployVera", item: `${origin}${lang === "tr" ? "/tr" : "/"}` }, { "@type": "ListItem", position: 2, name: "Blog", item: `${origin}${blogIndexPath(lang === "tr" ? "tr" : "en")}` }, { "@type": "ListItem", position: 3, name: post.title, item: `${origin}${path}` }] }} />
      <article className="mx-auto max-w-3xl px-5 py-20 sm:px-6 sm:py-28">
        <p className="nv-mono font-medium text-accent">{post.keyword}</p>
        <h1 className="mt-5 text-4xl font-semibold tracking-[-0.05em] text-fg sm:text-6xl">{post.title}</h1>
        <div className="mt-5 flex flex-wrap gap-4 text-xs text-fg-subtle"><time dateTime={post.updated}>{updatedDate}</time><span>{post.minutes} {t.minutes}</span><span>{t.team}</span></div>
        <p className="mt-8 text-xl leading-9 text-fg-muted">{post.intro}</p>
        <div className="mt-12 space-y-12">
        </div>
        <aside className="mt-14 rounded-2xl border border-accent/30 bg-accent/5 p-6"><h2 className="text-xl font-semibold text-fg">{t.ctaTitle}</h2><p className="mt-2 text-sm leading-7 text-fg-muted">{t.ctaBody}</p><div className="mt-5 flex flex-wrap gap-3"><Link viewTransition to={ENTRY_SIGNUP_PATH} className="nv-btn nv-btn-primary">{t.trial}</Link><Link viewTransition to="/docker" className="nv-btn nv-btn-ghost">{t.pricing}</Link></div></aside>
      </article>
    </PageShell>
  );
}
