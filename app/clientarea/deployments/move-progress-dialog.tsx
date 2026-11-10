import { Check, Circle, LoaderCircle, AlertCircle } from "lucide-react";
import { Modal } from "../../components/confirmation-dialog";
import { ApiErrorText } from "../../api/error-text";
import type { ApiMessage } from "../../api/errors";
import type { ApiDeployment } from "../../api/client";
import { usePreferences } from "../../i18n/context";

const copy = {
  tr: { title:"Hizmet taşıması",steps:["Kontrol ve hazırlık","Yeni hizmette başlatma","Canlı ortamı doğrulama"],waiting:"Yetkiler ve hedef kapasite kontrol ediliyor; taşıma isteği işleniyor.",verifying:"Taşıma kabul edildi. Uygulamanın yeni hizmette çalıştığı doğrulanıyor; bu işlem birkaç dakika sürebilir.",rollback:"Yeni ortam doğrulanamadı. Önceki hizmete güvenli dönüş kontrol ediliyor.",done:"Taşıma tamamlandı; uygulamanın yeni hizmette çalıştığı doğrulandı.",failed:"Taşıma tamamlanamadı. Aşağıdaki açıklamayı inceleyin.",returned:"Taşıma tamamlanamadı; önceki hizmete dönüldü.",unknown:"Sonuç henüz doğrulanamadı. Sayfadaki durumu yenileyerek kontrol edin; yeniden taşıma başlatılmadı.",close:"Pencereyi kapatmak sunucudaki işlemi iptal etmez. Devam eden taşımayı bu sayfadan tekrar izleyebilirsiniz." },
  en: { title:"Service move",steps:["Check and prepare","Start in the new service","Verify the live environment"],waiting:"Checking access and target capacity; processing the move request.",verifying:"Move accepted. Verifying that the application runs in the new service; this can take a few minutes.",rollback:"The new environment could not be verified. Checking the safe return to the previous service.",done:"Move complete; the application is verified in the new service.",failed:"The move could not complete. Review the explanation below.",returned:"The move did not complete; the application returned to its previous service.",unknown:"The result is not verified yet. Refresh the page status to check; no new move was started.",close:"Closing this window does not cancel the server operation. You can reopen tracking on this page." },
  de: { title:"Dienstverschiebung",steps:["Prüfen und vorbereiten","Im neuen Dienst starten","Live-Umgebung prüfen"],waiting:"Zugriff und Zielkapazität werden geprüft; die Anfrage wird verarbeitet.",verifying:"Verschiebung angenommen. Die Anwendung im neuen Dienst wird geprüft; dies kann einige Minuten dauern.",rollback:"Die neue Umgebung konnte nicht bestätigt werden. Die sichere Rückkehr zum vorherigen Dienst wird geprüft.",done:"Abgeschlossen; die Anwendung im neuen Dienst wurde bestätigt.",failed:"Die Verschiebung konnte nicht abgeschlossen werden. Beachten Sie die Erklärung unten.",returned:"Nicht abgeschlossen; die Anwendung ist zum vorherigen Dienst zurückgekehrt.",unknown:"Ergebnis noch nicht bestätigt. Aktualisieren Sie den Status; keine weitere Verschiebung wurde gestartet.",close:"Das Schließen beendet den Servervorgang nicht. Sie können die Verfolgung hier erneut öffnen." },
  fr: { title:"Déplacement du service",steps:["Vérifier et préparer","Démarrer dans le nouveau service","Vérifier l’environnement en ligne"],waiting:"Vérification des accès et de la capacité cible ; traitement de la demande.",verifying:"Déplacement accepté. Vérification de l’application dans le nouveau service ; cela peut prendre quelques minutes.",rollback:"Le nouvel environnement n’a pas pu être confirmé. Vérification du retour au service précédent.",done:"Terminé ; l’application est vérifiée dans le nouveau service.",failed:"Le déplacement n’a pas abouti. Consultez l’explication ci-dessous.",returned:"Le déplacement n’a pas abouti ; l’application est revenue au service précédent.",unknown:"Résultat non confirmé. Actualisez le statut ; aucun nouveau déplacement n’a été lancé.",close:"Fermer cette fenêtre n’annule pas l’opération serveur. Vous pouvez rouvrir le suivi ici." },
  zh: { title:"服务迁移",steps:["检查并准备","在新服务中启动","验证线上环境"],waiting:"正在检查访问权限和目标容量，并处理迁移请求。",verifying:"已接受迁移。正在验证应用在新服务中的运行情况，可能需要几分钟。",rollback:"无法验证新环境。正在检查安全返回原服务的情况。",done:"迁移完成；已确认应用在新服务中运行。",failed:"迁移未完成。请查看下方说明。",returned:"迁移未完成；应用已返回原服务。",unknown:"结果尚未确认。请刷新状态查看；未发起新迁移。",close:"关闭此窗口不会取消服务器操作。您可以在此页面重新打开迁移跟踪。" },
};
export function MoveProgressDialog({ deployment, progress, onClose }: {
  deployment: ApiDeployment;
  progress: { targetId: string; targetLabel: string; requesting: boolean; error: ApiMessage | null } | null;
  onClose: () => void;
}) {
  const { lang } = usePreferences(); const c = copy[lang];
  const pending = Boolean(deployment.resource_move_source_service_id);
  const rollback = Boolean(deployment.resource_move_rolling_back) || deployment.last_error === "resource_move_rolled_back";
  const failed = Boolean(progress?.error) || deployment.status === "FAILED" || rollback;
  const complete = !progress?.requesting && !pending && !failed && deployment.status === "LIVE" && deployment.service_id === progress?.targetId;
  const active = progress?.requesting || (progress?.error && !pending) ? 0 : pending && !deployment.resource_move_job_uuid ? 1 : 2;
  const message = progress?.requesting ? c.waiting : pending ? deployment.status === "FAILED" ? c.failed : rollback ? c.rollback : c.verifying : complete ? c.done : rollback ? c.returned : failed ? c.failed : c.unknown;
  return <Modal title={c.title} onClose={onClose}>
    <p className="mb-6 break-words text-sm text-panel-muted">{deployment.name}{progress?.targetLabel ? ` → ${progress.targetLabel}` : ""}</p>
    <ol className="space-y-5" aria-label={c.title}>
      {c.steps.map((label, index) => {
        const done = complete || (!failed && !progress?.requesting && index < active);
        const running = !complete && deployment.status !== "FAILED" && (!failed || pending) && index === active;
        return <li key={label} aria-current={running ? "step" : undefined} className="flex items-center gap-3 text-sm">
          <span className={`flex size-9 shrink-0 items-center justify-center rounded-full border ${done || running ? "border-accent/50 text-accent" : "border-panel-border text-panel-muted"}`}>
            {done ? <Check size={17} aria-hidden="true" /> : running ? <LoaderCircle size={17} aria-hidden="true" className="animate-spin motion-reduce:animate-none" /> : failed && index === active ? <AlertCircle size={17} aria-hidden="true" /> : <Circle size={10} aria-hidden="true" />}
          </span><span>{label}</span>
        </li>;
      })}
    </ol>
    <p role="status" aria-live="polite" className="mt-6 text-sm leading-6 text-fg">{message}</p>
    {progress?.error && <div role="alert" className="mt-3 text-sm text-danger"><ApiErrorText error={progress.error} /></div>}
    {(pending || progress?.requesting) && <p className="mt-4 text-xs leading-5 text-panel-muted">{c.close}</p>}
  </Modal>;
}
