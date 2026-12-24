import { Trash2 } from "lucide-react";
import { usePreferences } from "../../i18n/context";
import { detailCopy } from "./detail-copy";

/** Silme onayı: parola yeniden doğrulaması bir sonraki adımda (DatabaseReauthDialog). */
export function DeleteDeploymentDialog({ name, onCancel, onContinue }: { name: string; onCancel: () => void; onContinue: () => void }) {
  const { t, pick } = usePreferences();
  const body = pick({
    tr: `${name} uygulaması, yayın adresi ve container kaynakları kalıcı olarak silinecek. Devam etmek için parolanı doğrulaman gerekecek.`,
    en: `${name}, its live URL and container resources will be permanently deleted. You will verify your password before continuing.`,
    de: `${name}, seine Live-URL und Container-Ressourcen werden dauerhaft gelöscht werden. Sie werden Ihr Passwort überprüfen, bevor Sie fortfahren.`,
    fr: `${name}, ses ressources d'URL en direct et de conteneur seront définitivement supprimées. Vous vérifierez votre mot de passe avant de continuer.`,
    zh: `${name}、其发布地址和容器资源将被永久删除。继续前需要验证密码。`,
  });
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4" role="presentation">
      <button type="button" aria-label={t("common.cancel")} onClick={onCancel} className="absolute inset-0 bg-black/65" />
      <section role="dialog" aria-modal="true" aria-labelledby="delete-deployment-title" className="panel-modal-surface relative z-10 w-full max-w-md rounded-3xl border border-danger/30 bg-panel-card p-6 shadow-2xl">
        <h2 id="delete-deployment-title" className="text-xl font-semibold text-fg">{pick(detailCopy.deleteTitle)}</h2>
        <p className="mt-3 text-sm leading-relaxed text-panel-muted">{body}</p>
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" onClick={onCancel} className="inline-flex items-center gap-2 rounded-full border border-panel-border px-4 py-2 text-xs text-fg transition-colors hover:bg-panel-hover">{t("common.cancel")}</button>
          <button type="button" onClick={onContinue} className="inline-flex items-center gap-2 rounded-full bg-danger px-4 py-2 text-xs font-medium text-white hover:bg-danger/90">
            <Trash2 size={13} />
            {pick(detailCopy.deleteContinue)}
          </button>
        </div>
      </section>
    </div>
  );
}
