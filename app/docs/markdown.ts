import { articleMarkdown } from './content';
import { allDocumentation, isDocLanguage } from './localized';
export function loader({params}: {params:Record<string,string|undefined>}) {
  if(!isDocLanguage(params.language)) throw new Response('Not found',{status:404});
  const lang=params.language;
  const page=allDocumentation[lang].find(page=>page.slug===params.slug);
  if(!page) throw new Response('Not found',{status:404});
}
