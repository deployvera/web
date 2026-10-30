export function loader({params}: {params:Record<string,string|undefined>}) {
  if(!page) throw new Response('Not found',{status:404});
}
