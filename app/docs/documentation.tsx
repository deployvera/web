import {useState} from 'react';
import {groupPages} from './groups';
import {Link} from 'react-router';
import {ArrowRight,Check,Copy,FileText,Search} from 'lucide-react';
import {LogoMark,LogoWordmark} from '../components/logo';
import StructuredData from '../components/structured-data';
import {ogTags} from '../i18n/meta';
import type {Route} from './+types/documentation';
import {articleMarkdown,VERIFIED_AT} from './content';
import {allDocumentation as documentation,isDocLanguage,type AnyDocLanguage as DocLanguage} from './localized';
import {INDEXED_LOCALES,isIndexedLocale} from '../company/vercel-alternates';
import './documentation.css';

export function loader({params}:Route.LoaderArgs) {
 const parts=(params['*']??'').split('/').filter(Boolean);
 const explicit=isDocLanguage(parts[0]);
 const lang:DocLanguage=isDocLanguage(parts[0])?parts[0]:'tr';
 const slug=parts[explicit?1:0]??'overview';
 if(parts.length>(explicit?2:1)||!documentation[lang].some(page=>page.slug===slug))throw new Response('Not found',{status:404});
 return {lang,slug};
}
const DOCS_ORIGIN='https://deployvera.com';
const docsPath=(lang:DocLanguage,slug:string)=>`/docs/${lang}/${slug}`;
export function meta({loaderData:data}:Route.MetaArgs) {
 if(!data)return [{title:'Documentation — DeployVera'}];
 const page=documentation[data.lang].find(page=>page.slug===data.slug)!;
 const path=docsPath(data.lang,data.slug);const title=`${page.title} — DeployVera Docs`;
 return [
  {title},{name:'description',content:page.summary},{tagName:'link',rel:'canonical',href:DOCS_ORIGIN+path},
  ...(data.lang==='de'||data.lang==='fr'||data.lang==='zh')&&!isIndexedLocale(data.lang)?[{name:'robots',content:'noindex, follow'}]:[
   {tagName:'link',rel:'alternate',hrefLang:'tr',href:DOCS_ORIGIN+docsPath('tr',data.slug)},
   {tagName:'link',rel:'alternate',hrefLang:'en',href:DOCS_ORIGIN+docsPath('en',data.slug)},
   ...((data.slug==='mcp'||data.slug==='database-and-worker'||data.slug==='error-tracking')?INDEXED_LOCALES.filter(code=>code!=='tr'&&code!=='en').map(code=>({tagName:'link',rel:'alternate',hrefLang:code,href:DOCS_ORIGIN+docsPath(code,data.slug)})):[]),
   {tagName:'link',rel:'alternate',hrefLang:'x-default',href:DOCS_ORIGIN+docsPath('en',data.slug)},
  ],
  ...ogTags({title,description:page.summary,path,lang:data.lang,type:'article'}),
 ];
}
const COMPOSE_CHECK_PATH='/tools/compose-check';
function Inline({text}:{text:string}) {
 return <>{text.split(/(`[^`]+`|\/tools\/compose-check|https:\/\/github\.com\/deployvera\/skills|\/docs\/(?:tr|en|de|fr|zh)\/[a-z-]+)/g).map((part,i)=>part.startsWith('`')?<code key={i}>{part.slice(1,-1)}</code>:part===COMPOSE_CHECK_PATH?<Link key={i} to={COMPOSE_CHECK_PATH}>{part}</Link>:part.startsWith('https://')?<a key={i} href={part}>{part}</a>:part.startsWith('/docs/')?<Link key={i} to={part}>{part}</Link>:part)}</>;
}
const CODE_LABEL={tr:['Kodu kopyala','Kopyalandı'],en:['Copy code','Copied'],de:['Code kopieren','Kopiert'],fr:['Copier le code','Copié'],zh:['复制代码','已复制']} as const;
const PAGER_LABEL={tr:['Önceki','Sonraki'],en:['Previous','Next'],de:['Zurück','Weiter'],fr:['Précédent','Suivant'],zh:['上一篇','下一篇']} as const;
function CodeBlock({code,lang}:{code:string;lang:DocLanguage}) {
 const [done,setDone]=useState(false);const [label,copiedLabel]=CODE_LABEL[lang];
 return <div className="docs-code"><button type="button" aria-label={done?copiedLabel:label} title={label} onClick={()=>{void navigator.clipboard.writeText(code).then(()=>{setDone(true);window.setTimeout(()=>setDone(false),1800)},()=>{/* clipboard denied: the code stays selectable */})}}>{done?<Check size={14}/>:<Copy size={14}/>}</button><pre><code>{code}</code></pre></div>;
}
export default function Documentation({loaderData:{lang,slug}}:Route.ComponentProps) {
 const [query,setQuery]=useState('');const [copied,setCopied]=useState(false);const [copyError,setCopyError]=useState(false);
 const tr=lang==='tr';const pages=documentation[lang];const page=pages.find(item=>item.slug===slug)!;
 const needle=query.trim().toLocaleLowerCase(lang);const filtered=pages.filter(item=>(item.title+' '+item.summary+' '+item.sections.map(section=>section.title+' '+section.body.join(' ')).join(' ')).toLocaleLowerCase(lang).includes(needle));
 const url=DOCS_ORIGIN+docsPath(lang,slug);
 const ordered=groupPages(lang,pages).flatMap(group=>group.pages);const at=ordered.findIndex(item=>item.slug===slug);const prev=ordered[at-1];const next=ordered[at+1];
 return <div className="docs-shell">
  <StructuredData value={{'@context':'https://schema.org','@graph':[
   {'@type':'TechArticle',headline:page.title,description:page.summary,url,inLanguage:lang,dateModified:VERIFIED_AT,author:{'@type':'Person',name:'Yusuf Celal Çelik',url:'https://yusufcelalcelik.com'},publisher:{'@type':'Organization',name:'DeployVera',url:DOCS_ORIGIN},mainEntityOfPage:url},
   {'@type':'BreadcrumbList',itemListElement:[
    {'@type':'ListItem',position:1,name:'DeployVera',item:DOCS_ORIGIN+'/'},
    {'@type':'ListItem',position:2,name:tr?'Dokümantasyon':'Documentation',item:`${DOCS_ORIGIN}/docs/${lang}/overview`},
    {'@type':'ListItem',position:3,name:page.title,item:url},
   ]},
  ]}}/>
  <header className="docs-header"><a href="https://deployvera.com/" className="docs-brand"><LogoMark size={25}/><LogoWordmark className="text-xl"/></a><span className="docs-word">Docs</span><nav aria-label={tr?'Dokümantasyon araçları':'Documentation tools'}>
   <Link viewTransition to={`/docs/${tr?'en':lang==='en'?'tr':'en'}/${slug}`} lang={tr?'en':lang==='en'?'tr':'en'} onClick={()=>{setQuery('');setCopied(false)}}><span className="docs-language-full">{tr||lang!=='en'?'English':'Türkçe'}</span><span className="docs-language-short">{tr||lang!=='en'?'EN':'TR'}</span></Link><a className="docs-panel-link" href="https://deployvera.com/clientarea">{tr?'Panele git':'Open panel'}<ArrowRight size={15}/></a>
  </nav></header>
  <div className="docs-layout"><aside className="docs-sidebar" aria-label={tr?'Dokümantasyon bölümleri':'Documentation sections'}>
   <label className="docs-search"><Search size={16}/><input type="search" value={query} onChange={event=>setQuery(event.currentTarget.value)} aria-label={tr?'Dokümanlarda ara':'Search documentation'} placeholder={tr?'Dokümanlarda ara…':'Search documentation…'}/></label>
   <nav>{groupPages(lang,filtered).map(group=><div key={group.title} className="docs-group"><p>{group.title}</p>{group.pages.map(item=><Link viewTransition key={item.slug} to={`/docs/${lang}/${item.slug}`} aria-current={item.slug===slug?'page':undefined}>{item.title}</Link>)}</div>)}</nav>
   {!filtered.length&&<p role="status" className="docs-muted">{tr?'Eşleşen doküman yok.':'No matching documents.'}</p>}
   <div className="docs-source-links"><a href="/docs/platform.json">platform.json</a><a href="/docs/llms.txt">llms.txt</a><a href="/llms-full.txt">llms-full.txt</a></div>
  </aside>
  <main className="docs-article" lang={lang}>
   <p className="docs-eyebrow">{tr?'TEKNİK REFERANS':'TECHNICAL REFERENCE'}</p><h1>{page.title}</h1><p className="docs-lead">{page.summary}</p>
   <div className="docs-article-tools"><span>{tr?'Son kontrol':'Last reviewed'}: <time dateTime={VERIFIED_AT}>{VERIFIED_AT}</time></span><a href={`/docs/${lang}/${slug}.md`}><FileText size={15}/>Markdown</a>
    <button type="button" onClick={async()=>{setCopyError(false);try{await navigator.clipboard.writeText(articleMarkdown(lang,page));setCopied(true);window.setTimeout(()=>setCopied(false),1800)}catch{setCopyError(true)}}}>{copied?<Check size={15}/>:<Copy size={15}/>} {tr?'AI için kopyala':'Copy for AI'}</button>
   </div>
   <p role="status" className="docs-copy-status">{copyError?(tr?'Kopyalanamadı; Markdown bağlantısını açabilirsiniz.':'Could not copy; open the Markdown link instead.'):copied?(tr?'Teknik metin kopyalandı.':'Technical text copied.'):''}</p>
   <nav className="docs-on-page" aria-label={tr?'Bu sayfada':'On this page'}>{page.sections.map(section=><a key={section.id} href={`#${section.id}`}>{section.title}</a>)}</nav>
   {page.sections.map(section=><section key={section.id} id={section.id}><h2><a href={`#${section.id}`}>{section.title}</a></h2>{section.body.map((text,i)=><p key={i}><Inline text={text}/></p>)}{section.items&&<ul>{section.items.map(item=><li key={item}><Inline text={item}/></li>)}</ul>}{section.code&&<CodeBlock code={section.code} lang={lang}/>}</section>)}
   <nav className="docs-pager" aria-label={`${PAGER_LABEL[lang][0]} / ${PAGER_LABEL[lang][1]}`}>{prev&&<Link to={`/docs/${lang}/${prev.slug}`} rel="prev"><span>{PAGER_LABEL[lang][0]}</span>{prev.title}</Link>}{next&&<Link to={`/docs/${lang}/${next.slug}`} rel="next" className="docs-pager-next"><span>{PAGER_LABEL[lang][1]}</span>{next.title}</Link>}</nav>
   <footer className="docs-article-footer"><p>{tr?'Güncel fiyat ve satın alma kapsamı:':'Current prices and purchase scope:'} <a href="https://deployvera.com/docker">{tr?'Canlı paketler':'Live plans'}</a> · <a href="https://deployvera.com/help">{tr?'Yardım':'Help'}</a> · <a href="https://deployvera.com/clientarea/support">{tr?'Destek talebi':'Support ticket'}</a></p><p>{tr?'Belirli bir projenin durumu, herkese açık bu metinden değil yetkili panelinden doğrulanır.':'Verify a specific project through its authorized panel, not through this public reference.'}</p></footer>
  </main></div>
 </div>;
}
