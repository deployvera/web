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
  {error&&<p role="alert" className="mt-3 text-sm text-danger md:col-start-1">{pick({tr:"Tercih hesabınıza kaydedilemedi. Lütfen tekrar deneyin; bu tarayıcıda seçiminiz uygulandı.",en:"Could not save to your account. Please retry; your choice applies in this browser.",de:"Nicht im Konto gespeichert. Bitte erneut versuchen; die Auswahl gilt in diesem Browser.",fr:"Enregistrement du compte impossible. Réessayez ; le choix s’applique dans ce navigateur.",zh:"无法保存到账户，请重试；选择已在此浏览器生效。"})}</p>}
 </aside>;
}
