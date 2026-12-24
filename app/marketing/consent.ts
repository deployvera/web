export const MEASUREMENT_CONSENT_KEY='deployvera_measurement_consent';
export const MEASUREMENT_CONSENT_EVENT='deployvera:measurement-consent';
export type MeasurementChoice='accepted'|'necessary'|'rejected';
export function readMeasurementChoice():MeasurementChoice|null {
 try {
  const raw=localStorage.getItem(MEASUREMENT_CONSENT_KEY);
  if(raw==='necessary'||raw==='rejected')return raw;
  const saved=JSON.parse(raw||'null');
  return saved?.policyVersion==='measurement-2026-12-08'&&['accepted','necessary','rejected'].includes(saved.choice)?saved.choice:null;
 }catch{return null;}
}
export function measurementAllowed(){return readMeasurementChoice()==='accepted';}
export function saveMeasurementChoice(value:MeasurementChoice){
 try{localStorage.setItem(MEASUREMENT_CONSENT_KEY,JSON.stringify({choice:value,policyVersion:'measurement-2026-12-08'}));}catch{/* Without storage, measurement stays disabled. */}
 if(value!=="accepted")purgeOptionalMeasurementStorage();
 window.dispatchEvent(new Event(MEASUREMENT_CONSENT_EVENT));
}
export function purgeOptionalMeasurementStorage(){
 try{sessionStorage.removeItem('deployvera_journey_session_v1');localStorage.removeItem('deployvera_journey_last_visit');sessionStorage.removeItem('deployvera_behavior_session_v1');localStorage.removeItem('deployvera_behavior_seen');}catch{/* Storage may be unavailable. */}
 for(const cookie of document.cookie.split(';')){
  const name=cookie.trim().split('=',1)[0];if(!/^_(ga|gid|gat|gcl)(_|$)/.test(name))continue;
  document.cookie=`${name}=; path=/; max-age=0; samesite=lax`;
  if(location.hostname==='deployvera.com'||location.hostname.endsWith('.deployvera.com'))document.cookie=`${name}=; path=/; max-age=0; domain=deployvera.com; samesite=lax`;
 }
}
