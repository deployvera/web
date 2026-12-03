// Proje paylaşımı kartı: sahip kişi ekler/rol değiştirir/kaldırır; paylaşılan kişi rolünü görür ve erişimini bırakabilir.
import { useState } from "react";
import { useNavigate } from "react-router";
import { Trash2, UserPlus, Users } from "lucide-react";
import { api, HostingApiError, type DeploymentAccess, type ShareRole } from "../../api/client";
import { useApi } from "../../api/use-api";
import { confirmAction } from "../../components/confirmation-dialog";
import { usePreferences } from "../../i18n/context";
import { internalMode } from "../../lib/internal-mode";
import { Card } from "../ui";
import { ROLE_HINT, ROLE_LABEL, SHARE_ROLES, isValidShareEmail, shareErrorText } from "./share-roles";

const copy = {
  title: { tr: "Paylaşım", en: "Sharing", de: "Freigabe", fr: "Partage", zh: "共享" },
  ownerLead: { tr: "Bu projeyi başka bir hesapla, seçtiğiniz rolle paylaşın. Sahiplik ve faturalama sizde kalır; diğer projeleriniz görünmez.", en: "Share this project with another account under the role you choose. Ownership and billing stay with you; your other projects stay hidden.", de: "Teilen Sie dieses Projekt mit einem anderen Konto in der gewählten Rolle. Eigentum und Abrechnung bleiben bei Ihnen; andere Projekte bleiben verborgen.", fr: "Partagez ce projet avec un autre compte selon le rôle choisi. La propriété et la facturation restent à vous ; vos autres projets restent masqués.", zh: "以所选角色与其他账户共享此项目。所有权和计费仍归您，其他项目不会显示。" },
  ownerLeadInternal: { tr: "Bu projeyi başka bir hesapla, seçtiğiniz rolle paylaşın. Proje sizde kalır; diğer projeleriniz görünmez.", en: "Share this project with another account under the role you choose. The project stays yours; your other projects stay hidden.", de: "Teilen Sie dieses Projekt mit einem anderen Konto in der gewählten Rolle. Das Projekt bleibt Ihres; andere Projekte bleiben verborgen.", fr: "Partagez ce projet avec un autre compte selon le rôle choisi. Le projet reste le vôtre ; vos autres projets restent masqués.", zh: "以所选角色与其他账户共享此项目。项目仍归您所有，其他项目不会显示。" },
  memberLead: { tr: "Bu proje sizinle paylaşıldı. Rolünüz:", en: "This project was shared with you. Your role:", de: "Dieses Projekt wurde mit Ihnen geteilt. Ihre Rolle:", fr: "Ce projet a été partagé avec vous. Votre rôle :", zh: "此项目已与您共享。您的角色：" },
  email: { tr: "E-posta", en: "Email", de: "E-Mail", fr: "E-mail", zh: "邮箱" },
  role: { tr: "Rol", en: "Role", de: "Rolle", fr: "Rôle", zh: "角色" },
  add: { tr: "Paylaş", en: "Share", de: "Teilen", fr: "Partager", zh: "共享" },
  remove: { tr: "Kaldır", en: "Remove", de: "Entfernen", fr: "Retirer", zh: "移除" },
  leave: { tr: "Erişimimi bırak", en: "Leave project", de: "Zugriff aufgeben", fr: "Quitter le projet", zh: "退出项目" },
  confirmRemove: { tr: "kişisinin bu projeye erişimi kaldırılsın mı?", en: "— remove access to this project?", de: "— Zugriff auf dieses Projekt entfernen?", fr: "— retirer l’accès à ce projet ?", zh: "— 移除其对此项目的访问权限？" },
  confirmLeave: { tr: "Bu projeye erişiminiz kaldırılsın mı? Sahip yeniden paylaşana kadar göremezsiniz.", en: "Remove your access to this project? You will not see it until the owner shares it again.", de: "Ihren Zugriff auf dieses Projekt entfernen? Sie sehen es erst wieder, wenn der Eigentümer es erneut teilt.", fr: "Retirer votre accès à ce projet ? Vous ne le verrez plus tant que le propriétaire ne l’aura pas repartagé.", zh: "移除您对此项目的访问权限？在所有者再次共享前您将无法看到它。" },
  empty: { tr: "Henüz kimseyle paylaşılmadı.", en: "Not shared with anyone yet.", de: "Noch mit niemandem geteilt.", fr: "Pas encore partagé.", zh: "尚未与任何人共享。" },
  saved: { tr: "Paylaşım kaydedildi.", en: "Sharing saved.", de: "Freigabe gespeichert.", fr: "Partage enregistré.", zh: "共享已保存。" },
};

const roleSelectClass = "min-h-10 rounded-xl border border-panel-border bg-panel-bg px-3 text-sm text-fg";
const buttonClass = "inline-flex min-h-10 items-center gap-1.5 rounded-full border border-panel-border px-3 py-1.5 text-xs font-medium text-fg transition-colors hover:border-fg/40 disabled:opacity-50";

export function ShareCard({ deploymentId, access }: { deploymentId: string; access: DeploymentAccess }) {
  const { pick } = usePreferences();
  const navigate = useNavigate();
  const isOwner = access.share;
  const shares = useApi(() => (isOwner ? api.deploymentShares(deploymentId).then((r) => r.shares) : Promise.resolve([])), [deploymentId, isOwner]);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<ShareRole>("VIEWER");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const run = async (fn: () => Promise<unknown>) => {
    setBusy(true); setError(null); setNotice(null);
    try { await fn(); return true; }
    catch (caught) { setError(pick(shareErrorText(caught instanceof HostingApiError ? caught.code : undefined))); return false; }
    finally { setBusy(false); }
  };

  if (!isOwner) {
    if (access.role === "OWNER") return null;
    return (
      <Card className="p-5 sm:p-6" data-testid="share-card">
        <div className="flex items-start gap-3">
          <span className="rounded-xl bg-accent/10 p-2 text-accent"><Users size={18} aria-hidden="true" /></span>
          <div className="min-w-0 flex-1">
            <h2 className="text-sm font-medium text-fg">{pick(copy.title)}</h2>
            <p className="mt-1 text-xs text-panel-muted">{pick(copy.memberLead)} <strong className="text-fg">{pick(ROLE_LABEL[access.role])}</strong></p>
            <p className="mt-1 text-xs text-panel-muted">{pick(ROLE_HINT[access.role])}</p>
            {error && <p role="alert" className="mt-2 text-xs text-danger">{error}</p>}
            <button type="button" className={`${buttonClass} mt-3 hover:text-danger`} disabled={busy} onClick={async () => {
              if (!(await confirmAction(pick(copy.confirmLeave)))) return;
              if (await run(() => api.leaveDeploymentShare(deploymentId))) navigate("/clientarea/deployments");
            }}>{pick(copy.leave)}</button>
          </div>
        </div>
      </Card>
    );
  }

  const list = shares.data ?? [];
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!isValidShareEmail(email)) { setError(pick(shareErrorText("SHARE_INVALID_EMAIL"))); return; }
    if (await run(() => api.setDeploymentShare(deploymentId, email.trim(), role))) {
      setEmail(""); setNotice(pick(copy.saved)); await shares.reload();
    }
  };

  return (
    <Card className="p-5 sm:p-6" data-testid="share-card">
      <div className="flex items-start gap-3">
        <span className="rounded-xl bg-accent/10 p-2 text-accent"><Users size={18} aria-hidden="true" /></span>
        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-medium text-fg">{pick(copy.title)}</h2>
          <p className="mt-1 text-xs leading-relaxed text-panel-muted">{pick(internalMode ? copy.ownerLeadInternal : copy.ownerLead)}</p>
        </div>
      </div>
      <form className="mt-4 grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto_auto]" onSubmit={(event) => void submit(event)}>
        <input type="email" required autoComplete="off" aria-label={pick(copy.email)} placeholder={pick(copy.email)} value={email} onChange={(event) => setEmail(event.target.value)} className={`${roleSelectClass} min-w-0`} />
        <select aria-label={pick(copy.role)} value={role} onChange={(event) => setRole(event.target.value as ShareRole)} className={roleSelectClass}>
          {SHARE_ROLES.map((value) => <option key={value} value={value}>{pick(ROLE_LABEL[value])}</option>)}
        </select>
        <button type="submit" className={buttonClass} disabled={busy}><UserPlus size={13} aria-hidden="true" />{pick(copy.add)}</button>
      </form>
      <p className="mt-2 text-xs text-panel-muted">{pick(ROLE_HINT[role])}</p>
      {error && <p role="alert" className="mt-2 text-xs text-danger">{error}</p>}
      {notice && <p role="status" className="mt-2 text-xs text-accent">{notice}</p>}
      <ul className="mt-4 divide-y divide-panel-border border-t border-panel-border">
        {list.length === 0 && !shares.loading && <li className="py-3 text-xs text-panel-muted">{pick(copy.empty)}</li>}
        {list.map((share) => (
          <li key={share.userId} className="flex flex-wrap items-center justify-between gap-2 py-3">
            <div className="min-w-0">
              <div className="truncate text-sm text-fg">{share.name || share.email}</div>
              {share.name && <div className="truncate text-xs text-panel-muted">{share.email}</div>}
            </div>
            <div className="flex items-center gap-2">
              <select aria-label={`${pick(copy.role)}: ${share.email}`} value={share.role} disabled={busy} className={roleSelectClass} onChange={async (event) => {
                const next = event.target.value as ShareRole;
                if (await run(() => api.setDeploymentShare(deploymentId, share.email, next))) { setNotice(pick(copy.saved)); await shares.reload(); }
              }}>
                {SHARE_ROLES.map((value) => <option key={value} value={value}>{pick(ROLE_LABEL[value])}</option>)}
              </select>
              <button type="button" aria-label={`${pick(copy.remove)}: ${share.email}`} className={`${buttonClass} hover:text-danger`} disabled={busy} onClick={async () => {
                if (!(await confirmAction(`${share.email} ${pick(copy.confirmRemove)}`))) return;
                if (await run(() => api.removeDeploymentShare(deploymentId, share.userId))) await shares.reload();
              }}><Trash2 size={13} aria-hidden="true" />{pick(copy.remove)}</button>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}
