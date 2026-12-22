import type { Language } from "../i18n/config";
import type { BlogBlock } from "./blog/types";
import { COVER_ALT } from "./blog/covers";
import { dockerPost } from "./blog/docker";
import { nodejsPost } from "./blog/nodejs";
import { paasPost } from "./blog/paas";
import { reactVitePost } from "./blog/react-vite";
import { vercelPost } from "./blog/vercel";
import { blogEnSlug } from "./blog-paths";

export type BlogPost = {
  slug: string; title: string; description: string; published: string; updated: string;
  minutes: number; keyword: string; intro: string;
  /** Text-free drawing shared by all languages: list page, og:image and structured data. */
  cover: { src: string; alt: string };
  sections: Array<{ heading: string; body: BlogBlock[]; links?: Array<{ label: string; href: string }> }>;
};

const post = (slug: string, published: string, minutes: number, text: typeof dockerPost) => ({
  text,
  meta: { slug, published, updated: "2026-12-22", minutes, cover: `/content/blog/${slug}-cover.webp` },
});

const SOURCES = [
  post("react-vite-portfolyo-yayinlama", "2026-09-23", 5, reactVitePost),
  post("docker-projesi-nasil-yayinlanir", "2026-09-19", 4, dockerPost),
  post("vercel-alternatifi-serverless-docker", "2026-09-19", 4, vercelPost),
  post("nodejs-docker-ile-yayinlama", "2026-09-19", 4, nodejsPost),
  post("paas-fiyatlandirmasi-kaynak-planlama", "2026-09-19", 4, paasPost),
];

const build = ({ text, meta }: (typeof SOURCES)[number], lang: Language): BlogPost => ({
  ...meta,
  ...text[lang],
  cover: { src: meta.cover, alt: COVER_ALT[meta.slug][lang] },
});

export const BLOG_POSTS: BlogPost[] = SOURCES.map((source) => build(source, "tr"));

export function localizedBlogPost(post: BlogPost, lang: Language): BlogPost {
  return build(SOURCES.find((source) => source.meta.slug === post.slug)!, lang);
}

export const findBlogPost = (slug: string | undefined) => BLOG_POSTS.find((post) => post.slug === slug);
export const findBlogPostByEnSlug = (slug: string | undefined) => BLOG_POSTS.find((post) => blogEnSlug(post) === slug);
