import { articleMarkdown } from './content';
import { allDocumentation, isDocLanguage } from './localized';
export function loader({params}: {params:Record<string,string|undefined>}) {
  if(!isDocLanguage(params.language)) throw new Response('Not found',{status:404});
  const lang=params.language;
  const page=allDocumentation[lang].find(page=>page.slug===params.slug);
  if(!page) throw new Response('Not found',{status:404});
  return new Response(articleMarkdown(lang,page),{headers:{'Content-Type':'text/markdown; charset=utf-8','Content-Language':lang,'Link':`<https://deployvera.com/docs/${lang}/${page.slug}>; rel="canonical"`,'Cache-Control':'public, max-age=300','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex'}});
}
