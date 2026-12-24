import { useState } from "react";
import { Link } from "react-router";
import { CheckCircle2, Clock3, FolderGit2, Loader2, RefreshCw, Trash2 } from "lucide-react";
import { api, type AccountDomain } from "../../api/client";
import { apiMessage, type ApiMessage } from "../../api/errors";
import { ApiErrorText } from "../../api/error-text";
import { confirmAction } from "../../components/confirmation-dialog";
import { usePreferences } from "../../i18n/context";
import { Card } from "../ui";
import { accountZone, canDeleteAccountDomain, canToggleDefault, needsRecords } from "./account-domains";
import { BaseLabelEditor, DefaultToggle, WildcardStatus } from "./account-domain-parts";
import { DnsRecordsHelp, DnsRecordsTable } from "./dns-records";
import { ENTER_ITEM, ENTER_MESSAGE, ENTER_SWAP, staggerStyle, useChanged } from "./motion";

type Notice = { tone: "ok" | "wait"; text: string };

/** Hesap alan adı kartı: durum, joker kayıt, varsayılan anahtarı, projeler, kayıtlar ve eylemler. */
export function AccountDomainCard({
  domain,
  index = 0,
  onChange,
  onRemoved,
}: {
  domain: AccountDomain;
  /** Listedeki sıra: giriş animasyonunun kademesi (en çok 6 öğe). */
  index?: number;
  onChange: (next: AccountDomain) => void;
  onRemoved: (domain: AccountDomain) => void;
}) {
  const { t } = usePreferences();
  const [busy, setBusy] = useState<"verify" | "toggle" | "base" | "delete" | null>(null);
  const [error, setError] = useState<ApiMessage | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);

  const verified = domain.status === "VERIFIED";
  const statusChanged = useChanged(domain.status);
  const deletable = canDeleteAccountDomain(domain);
  const showRecords = needsRecords(domain);
  const blockedId = `acd-blocked-${domain.id}`;

  const verify = async () => {
    setBusy("verify");
    setError(null);
    setNotice(null);
    try {
      const { domain: next } = await api.verifyAccountDomain(domain.id);
      onChange(next);
      setNotice(
        next.wildcardReady === true
          ? { tone: "ok", text: t("acd.checkReady", { domain: next.domain }) }
          : { tone: "wait", text: t("acd.checkWaiting", { domain: next.domain }) },
      );
    } catch (caught) {
      setError(apiMessage(caught));
    } finally {
      setBusy(null);
    }
  };

  const toggle = async (next: boolean) => {
    setBusy("toggle");
    setError(null);
    setNotice(null);
    try {
      const { domain: updated } = await api.setAccountDomainAutoAssign(domain.id, next);
      onChange(updated);
    } catch (caught) {
      setError(apiMessage(caught));
    } finally {
      setBusy(null);
    }
  };

  const saveBase = async (baseLabel: string | null) => {
    setBusy("base");
    setError(null);
    setNotice(null);
    try {
      const { domain: updated } = await api.setAccountDomainBaseLabel(domain.id, baseLabel);
      onChange(updated);
      setNotice({ tone: "wait", text: t("acd.base.saved", { wildcard: updated.wildcardName ?? `*.${accountZone(updated.domain, updated.baseLabel)}` }) });
    } catch (caught) {
      setError(apiMessage(caught));
      throw caught;
    } finally {
      setBusy(null);
    }
  };

  const remove = async () => {
    if (!(await confirmAction(t("acd.deleteConfirm", { domain: domain.domain })))) return;
    setBusy("delete");
    setError(null);
    setNotice(null);
    try {
      await api.removeAccountDomain(domain.id);
      onRemoved(domain);
    } catch (caught) {
      setError(apiMessage(caught));
      setBusy(null);
    }
  };

  return (
    <Card className={`space-y-5 p-4 sm:p-5 ${ENTER_ITEM}`} style={staggerStyle(index)}>
      <div id={`account-domain-${domain.id}`} data-testid="account-domain" className="scroll-mt-24 space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <h3 className="min-w-0 break-all font-mono text-[15px] font-medium text-fg">{domain.domain}</h3>
              <span key={domain.status} data-tone={verified ? "green" : "amber"} className={`status-pill ${statusChanged ? ENTER_SWAP : ""}`}>
                {verified ? <CheckCircle2 size={12} aria-hidden="true" /> : <Clock3 size={12} aria-hidden="true" />}
                {t(verified ? "acd.status.VERIFIED" : "acd.status.PENDING")}
              </span>
              {domain.autoAssign && <span className="nv-chip">{t("acd.defaultChip")}</span>}
            </div>
            {verified && <WildcardStatus ready={domain.wildcardReady} checkedAt={domain.wildcardCheckedAt} />}
            {!verified && <p className="text-xs leading-relaxed text-panel-muted">{t("acd.pendingLead")}</p>}
          </div>
          <div className="flex shrink-0 flex-col gap-1.5 sm:items-end">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => void verify()}
                disabled={busy !== null}
                className={`nv-btn panel-btn-sm disabled:opacity-60 ${verified ? "nv-btn-ghost" : "nv-btn-primary"}`}
              >
                {busy === "verify" ? (
                  <Loader2 size={14} aria-hidden="true" className="animate-spin motion-reduce:animate-none" />
                ) : (
                  <RefreshCw size={14} aria-hidden="true" />
                )}
                {busy === "verify" ? t("acd.verifying") : t(verified ? "acd.checkAgain" : "acd.verify")}
              </button>
              <button
                type="button"
                onClick={() => void remove()}
                disabled={busy !== null || !deletable}
                aria-describedby={deletable ? undefined : blockedId}
                className="nv-btn nv-btn-ghost panel-btn-sm disabled:opacity-50"
              >
                <Trash2 size={14} aria-hidden="true" />
                {t("acd.delete")}
              </button>
            </div>
            {!deletable && (
              <p id={blockedId} className="max-w-xs text-[11px] leading-snug text-panel-muted sm:text-right">
                {t("acd.deleteBlocked", { count: domain.projects.length })}
              </p>
            )}
          </div>
        </div>

        <div aria-live="polite" className="empty:hidden">
          {notice && (
            <p key={`${notice.tone}-${notice.text}`} className={`flex items-start gap-2 text-sm ${ENTER_MESSAGE} ${notice.tone === "ok" ? "text-success" : "text-warning"}`}>
              {notice.tone === "ok" ? <CheckCircle2 size={16} className="mt-0.5 shrink-0" aria-hidden="true" /> : <Clock3 size={16} className="mt-0.5 shrink-0" aria-hidden="true" />}
              <span className="min-w-0 break-words">{notice.text}</span>
            </p>
          )}
        </div>
        {error && <p role="alert" className={`text-sm text-danger ${ENTER_MESSAGE}`}><ApiErrorText error={error} /></p>}

        {showRecords && (
          <section aria-label={t("acd.recordsTitle")} className="space-y-3">
            <div>
              <h4 className="text-sm font-medium text-fg">{t("acd.recordsTitle")}</h4>
              <p className="mt-1 text-xs leading-relaxed text-panel-muted">
                {t(verified ? "acd.recordsLeadVerified" : "acd.recordsLead", { domain: domain.domain })}
              </p>
            </div>
            <DnsRecordsTable records={domain.records} />
            <DnsRecordsHelp records={domain.records} />
          </section>
        )}

        <DefaultToggle
          checked={domain.autoAssign}
          disabled={!canToggleDefault(domain) || busy !== null}
          onChange={(next) => void toggle(next)}
          domain={accountZone(domain.domain, domain.baseLabel)}
          hint={canToggleDefault(domain) ? undefined : t("acd.defaultNeedsVerify")}
        />

        <BaseLabelEditor domain={domain.domain} baseLabel={domain.baseLabel ?? null} busy={busy !== null} onSave={saveBase} />

        <section aria-label={t("acd.projects")} className="space-y-2">
          <h4 className="text-sm font-medium text-fg">{t("acd.projects")}</h4>
          {domain.projects.length === 0 ? (
            <p className="text-xs text-panel-muted">{t("acd.noProjects")}</p>
          ) : (
            <ul className="divide-y divide-panel-border rounded-xl border border-panel-border">
              {domain.projects.map((project) => (
                <li key={project.deploymentId} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-3.5 py-2.5 text-sm">
                  <Link to={`/clientarea/deployments/${project.deploymentId}`} className="inline-flex min-w-0 items-center gap-2 font-medium text-accent hover:underline">
                    <FolderGit2 size={14} className="shrink-0 text-fg-subtle" aria-hidden="true" />
                    <span className="min-w-0 break-words">{project.deploymentName}</span>
                  </Link>
                  <a href={`https://${project.hostname}`} target="_blank" rel="noreferrer" className="min-w-0 break-all font-mono text-[13px] text-fg-muted hover:text-accent">
                    {project.hostname}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </Card>
  );
}
