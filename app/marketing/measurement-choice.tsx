import {api} from "../api/client";
import {readSessionHint} from "../api/session";
import {useEffect,useState} from 'react';
import {Link} from 'react-router';
import {usePreferences} from '../i18n/context';
import {readMeasurementChoice,saveMeasurementChoice,type MeasurementChoice} from './consent';
const steps={
};
export default function MeasurementChoicePanel(){
 const {lang,pick}=usePreferences();const [visible,setVisible]=useState(false);const [pending,setPending]=useState(false);const [error,setError]=useState(false);
 useEffect(()=>{
  let alive=true;
  if(readMeasurementChoice()===null){
   if(readSessionHint())void api.measurementConsent().then(result=>{
    if(!alive)return;
    else setVisible(true);
   }).catch(()=>{/* Unknown consent stays disabled; do not flash an unverified banner. */});
   else setVisible(true);
  }
  const open=()=>setVisible(true);window.addEventListener('deployvera:privacy-settings',open);
  return()=>{alive=false;window.removeEventListener('deployvera:privacy-settings',open);};
 },[]);
 if(!visible)return null;
 const choose=async(value:MeasurementChoice)=>{
  saveMeasurementChoice(value);setError(false);setPending(true);
  try{if(readSessionHint())await api.saveMeasurementConsent(value);setVisible(false);}
  catch{setError(true);}finally{setPending(false);}
 };
 return <aside aria-label={pick({tr:'Ölçüm tercihi',en:'Measurement preferences',de:'Messpräferenzen',fr:'Préférences de mesure',zh:'统计偏好'})} className="measurement-choice fixed inset-x-0 bottom-0 z-[90] max-h-[64svh] overflow-y-auto border-t border-line-strong bg-surface px-4 py-3 text-fg md:grid md:max-h-[40svh] md:grid-cols-[minmax(0,1fr)_auto] md:items-center md:gap-x-10 md:px-8 md:py-4 xl:px-[max(2rem,calc((100vw-1210px)/2))]">
  <p className="hidden md:block mt-1 text-[13px] leading-5 text-fg-muted md:col-start-1 md:max-w-[110ch]">{bodyText}</p>
  <div className="mt-3 grid grid-cols-3 gap-2 [&>button]:min-h-11 md:col-start-2 md:row-span-4 md:row-start-1 md:mt-0 md:flex md:flex-col md:items-stretch md:gap-2 lg:flex-row">{(['accepted','necessary','rejected'] as const).map((value,i)=><button key={value} type="button" disabled={pending} onClick={()=>void choose(value)} className={`min-h-11 rounded-xl border px-2 py-2 text-[13px] font-semibold leading-tight focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-60 sm:px-3 sm:text-sm ${value==='accepted'?'border-transparent bg-brand text-brand-ink hover:bg-brand-dark':'border-line-strong bg-transparent text-fg hover:bg-elev-2'}`}>{pick({tr:['Kabul et','Yalnızca zorunlu','Reddet'][i],en:['Accept','Essential only','Reject'][i],de:['Akzeptieren','Nur notwendige','Ablehnen'][i],fr:['Accepter','Nécessaires seulement','Refuser'][i],zh:['接受','仅必要','拒绝'][i]})}</button>)}</div>
  <p className="mt-2 hidden text-xs md:block leading-5 text-fg-muted md:col-start-1 md:max-w-[110ch]">{noteText}</p>
  {error&&<p role="alert" className="mt-3 text-sm text-danger md:col-start-1">{pick({tr:"Tercih hesabınıza kaydedilemedi. Lütfen tekrar deneyin; bu tarayıcıda seçiminiz uygulandı.",en:"Could not save to your account. Please retry; your choice applies in this browser.",de:"Nicht im Konto gespeichert. Bitte erneut versuchen; die Auswahl gilt in diesem Browser.",fr:"Enregistrement du compte impossible. Réessayez ; le choix s’applique dans ce navigateur.",zh:"无法保存到账户，请重试；选择已在此浏览器生效。"})}</p>}
 </aside>;
}
