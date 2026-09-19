export type BlogPost = {
  slug: string; title: string; description: string; published: string; updated: string;
  minutes: number; keyword: string; intro: string;
};

];

export const findBlogPost = (slug: string | undefined) => BLOG_POSTS.find((post) => post.slug === slug);
