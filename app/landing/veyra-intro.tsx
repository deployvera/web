import {Link} from 'react-router';
import {ArrowUpRight} from 'lucide-react';
import sculpture from '../assets/glass-sculpture.webp?url';
import {usePreferences} from '../i18n/context';

export default function VeyraIntro({start}:{start:string}){
 const {lang}=usePreferences();
 const c=({
  tr:{title:'Veyra ile tanış.',lead:'DeployVera’nın proje asistanı. Yakında panelinde.',body:'Veyra projelerini tanır: neyin yayında olduğunu, hangi build’in neden başarısız olduğunu ve güvenlik taramasının ne bulduğunu sade bir dille anlatır. Yalnızca okur; senin yerine hiçbir şeyi değiştirmez, env değerlerini görmez. Adı da buradan: Deploy + Vera.',action:'İlk uygulamanı yayınla'},
  en:{title:'Meet Veyra.',lead:'DeployVera’s project assistant. Coming soon to your panel.',body:'Veyra knows your projects: she explains in plain language what is live, why a build failed and what the security scan found. She only reads. She never changes anything on your behalf and never sees your env values. Even her name comes from here: Deploy + Vera.',action:'Launch your first application'},
  de:{title:'Lerne Veyra kennen.',lead:'Der Projektassistent von DeployVera. Bald in deinem Panel.',body:'Veyra kennt deine Projekte: Sie erklärt in einfachen Worten, was live ist, warum ein Build fehlgeschlagen ist und was der Sicherheitsscan gefunden hat. Sie liest nur. Sie ändert nichts für dich und sieht keine Env-Werte. Auch ihr Name stammt von hier: Deploy + Vera.',action:'Deine erste App veröffentlichen'},
  fr:{title:'Rencontrez Veyra.',lead:'L’assistante de projet de DeployVera. Bientôt dans votre panel.',body:'Veyra connaît vos projets : elle explique simplement ce qui est en ligne, pourquoi un build a échoué et ce que l’analyse de sécurité a trouvé. Elle se contente de lire. Elle ne modifie rien à votre place et ne voit jamais vos valeurs d’environnement. Son nom vient d’ici aussi : Deploy + Vera.',action:'Publier votre première application'},
  zh:{title:'认识 Veyra。',lead:'DeployVera 的项目助手，即将登陆你的控制面板。',body:'Veyra 了解你的项目：她会用通俗的语言说明哪些内容已上线、某次构建为何失败，以及安全扫描发现了什么。她只读取信息，不会替你更改任何内容，也看不到你的环境变量值。她的名字也由此而来：Deploy + Vera。',action:'发布你的第一个应用'}
 })[lang];
 return <section id="veyra" className="motion-section veyra-intro" aria-labelledby="veyra-heading">
  <div className="veyra-intro-art"><img src={sculpture} alt="Veyra" width="1536" height="1024" loading="lazy"/></div>
  <div className="veyra-intro-copy"><h2 id="veyra-heading">{c.title}</h2><p className="veyra-intro-lead">{c.lead}</p><p>{c.body}</p><Link viewTransition={!start.startsWith("/clientarea")} to={start}>{c.action}<ArrowUpRight size={18} aria-hidden="true"/></Link></div>
 </section>;
}
