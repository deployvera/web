import { usePreferences } from "../../i18n/context";
export function HistoryPager({page,count,onChange}:{page:number;count:number;onChange:(page:number)=>void}) {
 const {pick}=usePreferences();
 if(page===0 && count<10)return null;
 return <nav aria-label={pick({tr:"Derleme geçmişi",en:"Build history",de:"Build-Verlauf",fr:"Historique des builds",zh:"构建历史"})} className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-panel-border pt-4 text-xs">
  <button type="button" disabled={page===0} onClick={()=>onChange(page-1)} className="rounded-full border border-panel-border px-4 py-2 text-fg disabled:opacity-40">{pick({tr:"Daha yeni",en:"Newer",de:"Neuer",fr:"Plus récents",zh:"较新"})}</button>
  <span className="text-panel-muted">{page+1}</span>
  <button type="button" disabled={count<10} onClick={()=>onChange(page+1)} className="rounded-full border border-panel-border px-4 py-2 text-fg disabled:opacity-40">{pick({tr:"Daha eski derlemeler",en:"Older builds",de:"Ältere Builds",fr:"Builds plus anciens",zh:"较早构建"})}</button>
 </nav>;
}
