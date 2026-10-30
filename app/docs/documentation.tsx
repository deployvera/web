import {useState} from 'react';
import {Link} from 'react-router';
import {ArrowRight,Check,Copy,FileText,Search} from 'lucide-react';
import {LogoMark,LogoWordmark} from '../components/logo';
import type {Route} from './+types/documentation';
import './documentation.css';

export function loader({params}:Route.LoaderArgs) {
 const parts=(params['*']??'').split('/').filter(Boolean);
 const slug=parts[explicit?1:0]??'overview';
 if(parts.length>(explicit?2:1)||!documentation[lang].some(page=>page.slug===slug))throw new Response('Not found',{status:404});
 return {lang,slug};
}
export function meta({loaderData:data}:Route.MetaArgs) {
 if(!data)return [{title:'Documentation — DeployVera'}];
 const page=documentation[data.lang].find(page=>page.slug===data.slug)!;
}
function Inline({text}:{text:string}) {
}
export default function Documentation({loaderData:{lang,slug}}:Route.ComponentProps) {
 const [query,setQuery]=useState('');const [copied,setCopied]=useState(false);const [copyError,setCopyError]=useState(false);
 const tr=lang==='tr';const pages=documentation[lang];const page=pages.find(item=>item.slug===slug)!;
 const needle=query.trim().toLocaleLowerCase(lang);const filtered=pages.filter(item=>(item.title+' '+item.summary+' '+item.sections.map(section=>section.title+' '+section.body.join(' ')).join(' ')).toLocaleLowerCase(lang).includes(needle));
 return <div className="docs-shell">
  <header className="docs-header"><a href="https://deployvera.com/" className="docs-brand"><LogoMark size={25}/><LogoWordmark className="text-xl"/></a><span className="docs-word">Docs</span><nav aria-label={tr?'Dokümantasyon araçları':'Documentation tools'}>
  </nav></header>
  <div className="docs-layout"><aside className="docs-sidebar" aria-label={tr?'Dokümantasyon bölümleri':'Documentation sections'}>
   <label className="docs-search"><Search size={16}/><input type="search" value={query} onChange={event=>setQuery(event.currentTarget.value)} aria-label={tr?'Dokümanlarda ara':'Search documentation'} placeholder={tr?'Dokümanlarda ara…':'Search documentation…'}/></label>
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
   <footer className="docs-article-footer"><p>{tr?'Güncel fiyat ve satın alma kapsamı:':'Current prices and purchase scope:'} <a href="https://deployvera.com/docker">{tr?'Canlı paketler':'Live plans'}</a> · <a href="https://deployvera.com/help">{tr?'Yardım':'Help'}</a> · <a href="https://deployvera.com/clientarea/support">{tr?'Destek talebi':'Support ticket'}</a></p><p>{tr?'Belirli bir projenin durumu, herkese açık bu metinden değil yetkili panelinden doğrulanır.':'Verify a specific project through its authorized panel, not through this public reference.'}</p></footer>
  </main></div>
 </div>;
}
