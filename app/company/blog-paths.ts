import type { Language } from "../i18n/config";

/**
 * Turkish and English posts live on separate, language-pinned URLs:
 * /tr/blog/<tr-slug> and /blog/<en-slug>. Googlebot sends no Accept-Language,
 * so one URL that switched language by header only ever indexed the English text.
 */
export const BLOG_EN_SLUGS: Record<string, string> = {
  "react-vite-portfolyo-yayinlama": "deploy-react-vite-portfolio",
  "docker-projesi-nasil-yayinlanir": "deploy-docker-project-from-github",
  "vercel-alternatifi-serverless-docker": "vercel-alternative-serverless-vs-docker",
  "nodejs-docker-ile-yayinlama": "deploy-nodejs-with-docker",
  "paas-fiyatlandirmasi-kaynak-planlama": "paas-pricing-resource-planning",
};

export const blogEnSlug = (post: { slug: string }) => BLOG_EN_SLUGS[post.slug] ?? post.slug;
export const trSlugForEnSlug = (slug: string | undefined) => Object.keys(BLOG_EN_SLUGS).find((trSlug) => BLOG_EN_SLUGS[trSlug] === slug);

/** Path of one post in the given display language (tr has its own URL; every other language shares the English one). */
export const blogPostPath = (post: { slug: string }, lang: Language) => (lang === "tr" ? `/tr/blog/${post.slug}` : `/blog/${blogEnSlug(post)}`);
export const blogIndexPath = (lang: Language) => (lang === "tr" ? "/tr/blog" : "/blog");

export const BLOG_INDEX_ALTERNATES = [
  { hrefLang: "tr", path: "/tr/blog" },
  { hrefLang: "en", path: "/blog" },
  { hrefLang: "x-default", path: "/blog" },
] as const;

export const blogPostAlternates = (post: { slug: string }) => [
  { hrefLang: "tr", path: `/tr/blog/${post.slug}` },
  { hrefLang: "en", path: `/blog/${blogEnSlug(post)}` },
  { hrefLang: "x-default", path: `/blog/${blogEnSlug(post)}` },
] as const;

/** Where the language switcher should go from a blog URL; null when pathname is not a blog URL. */
export function blogCounterpartPath(pathname: string, target: Language): string | null {
  if (pathname === "/blog" || pathname === "/tr/blog") return blogIndexPath(target);
  const match = /^(\/tr)?\/blog\/([^/]+)$/.exec(pathname);
  if (!match) return null;
  const trSlug = match[1] ? (match[2] in BLOG_EN_SLUGS ? match[2] : undefined) : trSlugForEnSlug(match[2]);
  return trSlug ? blogPostPath({ slug: trSlug }, target) : null;
}
