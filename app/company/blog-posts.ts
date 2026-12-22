import type { BlogBlock } from "./blog/types";
import { dockerPost } from "./blog/docker";
import { nodejsPost } from "./blog/nodejs";
import { vercelPost } from "./blog/vercel";

export type BlogPost = {
  slug: string; title: string; description: string; published: string; updated: string;
  minutes: number; keyword: string; intro: string;
};

];



export function localizedBlogPost(post: BlogPost, lang: Language): BlogPost {
}

export const findBlogPostByEnSlug = (slug: string | undefined) => BLOG_POSTS.find((post) => blogEnSlug(post) === slug);
