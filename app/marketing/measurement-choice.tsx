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
 </aside>;
}
