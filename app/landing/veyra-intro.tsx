import {Link} from 'react-router';
import {ArrowUpRight} from 'lucide-react';
import {usePreferences} from '../i18n/context';

export default function VeyraIntro({start}:{start:string}){
 const {lang}=usePreferences();
 const c=({
 })[lang];
 return <section id="veyra" className="motion-section veyra-intro" aria-labelledby="veyra-heading">
  <div className="veyra-intro-art"><img src={sculpture} alt="Veyra" width="1536" height="1024" loading="lazy"/></div>
 </section>;
}
