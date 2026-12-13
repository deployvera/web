import { brandCopy, brandName } from "../lib/brand";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { CheckCircle2, Clock3, ShieldAlert, XCircle } from "lucide-react";
import { api, databaseReauthIntent, HostingApiError, type AgentApproval } from "../api/client";
import { usePreferences } from "../i18n/context";
import { DateText } from "../components/datetime";
import { DatabaseReauthDialog } from "../clientarea/databases/database-reauth";
import { AccountSwitch, AgentPageShell, useLoad } from "./shell";
import { actionLabel, approvalRows, approvalState, describeAction, formatCountdown, oauthCopy, oauthErrorKey, type ApprovalState, type OAuthCopy } from "./oauth";

export function meta() {
  return [{ title: brandName() }, { name: "robots", content: "noindex, nofollow" }];
}

function Notice({ tone, title, text, copy, children }: { tone: "ok" | "bad" | "muted"; title: string; text: string; copy: OAuthCopy; children?: React.ReactNode }) {
  const Icon = tone === "ok" ? CheckCircle2 : tone === "bad" ? XCircle : Clock3;
  const color = tone === "ok" ? "text-success" : tone === "bad" ? "text-danger" : "text-panel-muted";
  return (
    <div role="status" className="space-y-2">
      <div className="flex items-center gap-2.5"><Icon size={18} className={color} aria-hidden="true" /><h1 className="text-base font-semibold text-fg">{title}</h1></div>
      <p className="text-sm text-panel-muted">{text}</p>
      {children}
      <p className="pt-2 text-xs"><Link to="/clientarea" className="text-fg-muted underline">{copy.backToPanel}</Link></p>
    </div>
  );
}

function requesterName(approval: AgentApproval, copy: OAuthCopy): string {
  return approval.tokenLabel || copy.unknownApp;
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="flex items-baseline justify-between gap-4 py-2.5 text-xs"><dt className="shrink-0 text-panel-muted">{label}</dt><dd className="min-w-0 break-words text-right text-fg">{children}</dd></div>;
}

function ApprovalView({ approval, copy, onChanged }: { approval: AgentApproval; copy: OAuthCopy; onChanged: () => void }) {
  const [now, setNow] = useState(() => Date.now());
  const [override, setOverride] = useState<ApprovalState | null>(null);
  const [reauth, setReauth] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const state = override ?? approvalState(approval.status, approval.expiresAt, now);
  const fail = (caught: unknown) => {
    const code = caught instanceof HostingApiError ? caught.code : undefined;
    const status = caught instanceof HostingApiError ? caught.httpStatus : undefined;
    if (code === "APPROVAL_EXPIRED") { setOverride("expired"); return; }
    if (code === "APPROVAL_USED") { setOverride("used"); return; }
    setError(copy[oauthErrorKey(code, status)] ?? copy.err_generic);
  };
  const deny = async () => {
    setBusy(true); setError(null);
    try { await api.denyApproval(approval.id); setOverride("denied"); onChanged(); } catch (caught) { fail(caught); } finally { setBusy(false); }
  };

  if (state === "approved") return <Notice tone="ok" title={copy.approvedTitle} text={copy.approvedText} copy={copy} />;
  if (state === "denied") return <Notice tone="bad" title={copy.deniedTitle} text={copy.deniedText} copy={copy} />;
  if (state === "expired") return <Notice tone="muted" title={copy.expiredTitle} text={copy.expiredText} copy={copy} />;
  if (state === "used") return <Notice tone="muted" title={copy.usedTitle} text={copy.usedText} copy={copy} />;

  const remaining = approval.expiresAt ? Date.parse(approval.expiresAt) - now : 0;
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-base font-semibold text-fg">{copy.apprTitle}</h1>
        <p className="mt-1 text-sm text-panel-muted">{copy.apprIntro}</p>
      </div>
      <div className="rounded-xl border border-warning/30 bg-warning/10 px-3.5 py-3">
        {describeAction(approval.action, copy) !== actionLabel(approval.action, copy) && (
          <p className="text-[11px] font-semibold uppercase tracking-wide text-panel-muted">{actionLabel(approval.action, copy)}</p>
        )}
        <p className="text-sm font-medium text-fg">{describeAction(approval.action, copy)}</p>
      </div>
      <dl className="divide-y divide-panel-border">
        {approvalRows(approval.action, copy).map((row) => <Row key={row.key} label={row.label}>{row.value}</Row>)}
        <Row label={copy.requestedBy}>{requesterName(approval, copy)}</Row>
        {approval.createdAt && <Row label={copy.requestedAt}><DateText value={approval.createdAt} withTime /></Row>}
        <Row label={copy.expiresIn}><span role="timer" className="font-mono">{formatCountdown(remaining)}</span></Row>
      </dl>
      {error && <p role="alert" className="text-xs text-danger">{error}</p>}
      <div className="flex justify-end gap-2">
        <button type="button" disabled={busy} onClick={() => void deny()} className="rounded-full border border-panel-border px-4 py-2 text-xs text-fg-muted hover:bg-panel-hover disabled:opacity-50">{copy.deny}</button>
        <button type="button" disabled={busy} onClick={() => { setError(null); setReauth(true); }} className="nv-btn nv-btn-primary">{copy.approve}</button>
      </div>
      {reauth && (
        <DatabaseReauthDialog
          intent={databaseReauthIntent.approvalApprove(approval.id)}
          purpose="security"
          onClose={() => setReauth(false)}
          onAuthorized={async (grant) => {
            try { await api.approveApproval(approval.id, grant); setOverride("approved"); onChanged(); } catch (caught) { fail(caught); }
          }}
        />
      )}
    </div>
  );
}

export default function ApprovePage() {
  const { lang } = usePreferences();
  const copy = brandCopy(oauthCopy[lang]);
  const { id = "" } = useParams();
  return (
    <AgentPageShell>
      <Loader id={id} copy={copy} />
    </AgentPageShell>
  );
}

function Loader({ id, copy }: { id: string; copy: OAuthCopy }) {
  const state = useLoad(() => api.approval(id), id);
  if (state.loading) return <p role="status" className="text-sm text-panel-muted">{copy.loading}</p>;
  if (state.error) {
    const status = state.error.status;
    if (status === 404 || state.error.code === "APPROVAL_NOT_FOUND") return (
      <Notice tone="muted" title={copy.notFoundTitle} text={copy.notFoundText} copy={copy}>
        {/* Yalnız oturumdaki hesabın adresi; onayın sahibi hakkında hiçbir bilgi verilmez. */}
        <AccountSwitch template={copy.notFoundAccount} linkText={copy.changeAccount} className="pt-1" />
      </Notice>
    );
    return (
      <div role="alert" className="space-y-2">
        <div className="flex items-center gap-2.5"><ShieldAlert size={17} className="text-danger" aria-hidden="true" /><h1 className="text-sm font-semibold text-fg">{copy.loadFailed}</h1></div>
        <p className="text-sm text-panel-muted">{copy[oauthErrorKey(state.error.code, status)] ?? copy.err_generic}</p>
      </div>
    );
  }
  return <ApprovalView approval={state.data} copy={copy} onChanged={() => undefined} />;
}
