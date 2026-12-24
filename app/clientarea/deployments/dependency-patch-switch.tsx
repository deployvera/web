import { useState } from "react";
import { api } from "../../api/client";
import { apiMessage, type ApiMessage } from "../../api/errors";
import { useApi } from "../../api/use-api";
import { usePreferences } from "../../i18n/context";
import { Card } from "../ui";

const copy = {
  title: { tr: "Otomatik güvenlik yamaları", en: "Automatic security patches", de: "Automatische Sicherheitspatches", fr: "Correctifs de sécurité automatiques", zh: "自动安全补丁" },
  lead: {
    tr: "Yamalar yalnızca çalışan imaja uygulanır, depoya dokunulmaz. Değişiklik bir sonraki yayında geçerli olur.",
    en: "Patches are applied only to the running image; your repository is never touched. A change takes effect on the next deploy.",
    de: "Patches werden nur auf das laufende Image angewendet, Ihr Repository bleibt unberührt. Eine Änderung gilt ab dem nächsten Deployment.",
    fr: "Les correctifs ne s’appliquent qu’à l’image en cours d’exécution, votre dépôt n’est jamais modifié. Un changement prend effet au prochain déploiement.",
    zh: "补丁仅应用于运行中的镜像，不会改动您的代码仓库。更改将在下次部署时生效。",
  },
  saved: {
    tr: "Kaydedildi. Bir sonraki yayında geçerli olur.", en: "Saved. It applies from the next deploy.",
    de: "Gespeichert. Gilt ab dem nächsten Deployment.", fr: "Enregistré. Pris en compte au prochain déploiement.", zh: "已保存，将在下次部署时生效。",
  },
};

/** Ayarlar sekmesindeki bağımlılık yaması anahtarı; durum API'nin build-settings yanıtından, yazma tek uç noktadan gelir. */
export function DependencyPatchSwitch({ deploymentId, disabled }: { deploymentId: string; disabled: boolean }) {
  const { t, pick } = usePreferences();
  const state = useApi(() => api.deploymentBuildSettings(deploymentId).then(r => r.settings.buildPack === "dockercompose" ? null : r.settings.dependencyPatch !== false), [deploymentId]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<ApiMessage | null>(null);
  const [notice, setNotice] = useState(false);
  // Compose projelerinde (ve build-settings hata verirse) anahtar gösterilmez.
  if (state.data === undefined || state.data === null) return null;
  const enabled = state.data;
  const toggle = async (next: boolean) => {
    setSaving(true); setError(null); setNotice(false);
    try { await api.setDependencyPatch(deploymentId, next); state.setData(next); setNotice(true); }
    catch (caught) { setError(apiMessage(caught)); }
    finally { setSaving(false); }
  };
  return <Card id="dependency-patch" className="p-4 sm:p-5">
    <label className="flex items-start gap-3">
      <input type="checkbox" role="switch" className="mt-0.5 size-4 shrink-0" checked={enabled} disabled={disabled || saving} onChange={event => void toggle(event.target.checked)} />
      <span className="grid gap-1">
        <span className="text-sm font-medium text-fg">{pick(copy.title)}</span>
        <span className="text-xs leading-relaxed text-panel-muted">{pick(copy.lead)}</span>
      </span>
    </label>
    {error && <p role="alert" className="mt-3 text-xs text-danger">{t(error.key, error.vars)}</p>}
    {!error && notice && <p role="status" className="mt-3 text-xs text-success">{pick(copy.saved)}</p>}
  </Card>;
}
