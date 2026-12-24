import { Link } from "react-router";
import { usePreferences } from "../../i18n/context";
import { failureHelpPath } from "../support/ticket-prefill";
import { blockExplanation } from "./block-reason";

const copy = {
  lockedTitle: { tr: "Bu dağıtım karantinada", en: "This deployment is quarantined", de: "Dieses Deployment ist in Quarantäne", fr: "Ce déploiement est en quarantaine", zh: "此部署已被隔离" },
  blockedTitle: { tr: "Derleme güvenlik kontrolünde durduruldu", en: "The security check stopped this build", de: "Die Sicherheitsprüfung hat diesen Build gestoppt", fr: "Le contrôle de sécurité a arrêté ce build", zh: "安全检查已阻止此次构建" },
  lockedNext: {
    tr: "Biz inceleyene kadar başlatılamaz ve yeniden dağıtılamaz. İnceleme için destek talebi açın, uygulamanın ne yaptığını yazın.",
    en: "It can't be started or redeployed until we review it. Open a support ticket and tell us what the app does.",
    de: "Es kann erst nach unserer Prüfung gestartet oder neu bereitgestellt werden. Öffnen Sie ein Support-Ticket und beschreiben Sie, was die App macht.",
    fr: "Il ne peut être ni démarré ni redéployé avant notre vérification. Ouvrez un ticket et décrivez ce que fait l'application.",
    zh: "在我们审核之前，无法启动或重新部署。请提交工单，并说明应用的用途。",
  },
  blockedNext: {
    tr: "Bu kısmı kaldırıp yeniden dağıtın. Yanlışlık olduğunu düşünüyorsanız destek talebi açın.",
    en: "Remove that part and redeploy. If you think this is a mistake, open a support ticket.",
    de: "Entfernen Sie diesen Teil und stellen Sie neu bereit. Falls das ein Irrtum ist, öffnen Sie ein Support-Ticket.",
    fr: "Retirez cette partie et redéployez. Si c'est une erreur, ouvrez un ticket.",
    zh: "请移除相关内容后重新部署。如果您认为这是误判，请提交工单。",
  },
  ticket: { tr: "Destek talebi aç", en: "Open a support ticket", de: "Support-Ticket öffnen", fr: "Ouvrir un ticket", zh: "提交工单" },
  policy: { tr: "Kullanım politikası", en: "Acceptable use policy", de: "Nutzungsrichtlinie", fr: "Politique d'utilisation", zh: "使用政策" },
};

/** Karantina ya da politika engeli: neden durdu, müşteri ne yapabilir. */
export function BlockNotice({ item }: { item: { id: string; last_error?: string | null; quarantined_at?: string | null } }) {
  const { pick } = usePreferences();
  const block = blockExplanation(item);
  if (!block) return null;
  const title = pick(block.locked ? copy.lockedTitle : copy.blockedTitle);
  return (
    <div role="status" data-block-notice className="rounded-xl border border-danger/25 bg-danger/10 px-4 py-3 text-sm text-danger">
      <p className="font-medium">{title}</p>
      <p className="mt-1 text-xs leading-relaxed">{pick(block.reason)}</p>
      <p className="mt-1 text-xs leading-relaxed">{pick(block.locked ? copy.lockedNext : copy.blockedNext)}</p>
      <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs">
        <Link to={failureHelpPath({ deploymentId: item.id, prefix: title, cause: pick(block.reason) })} className="font-medium underline underline-offset-2">{pick(copy.ticket)}</Link>
        <Link to="/legal/acceptable-use" className="underline underline-offset-2">{pick(copy.policy)}</Link>
      </p>
    </div>
  );
}
