export type BlogPost = {
  slug: string; title: string; description: string; published: string; updated: string;
  minutes: number; keyword: string; intro: string;
};

];



export function localizedBlogPost(post: BlogPost, lang: Language): BlogPost {
}
