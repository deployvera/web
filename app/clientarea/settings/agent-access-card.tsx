import { useEffect, useId, useState } from "react";
import { Bot, Check, Copy, Plus } from "lucide-react";
import { Link } from "react-router";
import { api, databaseReauthIntent, HostingApiError, type AccessToken, type AgentApproval, type OAuthGrant } from "../../api/client";
import { useApi } from "../../api/use-api";
import { Modal } from "../../components/confirmation-dialog";
import { DateText, TimeAgo } from "../../components/datetime";
import { usePreferences } from "../../i18n/context";
import { Card } from "../ui";
import { DatabaseReauthDialog } from "../databases/database-reauth";
import { internalMcpUrl, internalMode } from "../../lib/internal-mode";
import {
  AGENT_SCOPES, EXPIRY_OPTIONS, MCP_URL, TOKEN_NAME_MAX, agentCopy, agentErrorMessage, claudeCodeSnippet,
  codexSnippet, cursorSnippet, mcpUrlForPanel, normalizeMcpUrl, normalizeScopes, scopeLabel, validMcpName,
  validTokenName, type AgentCopy, type AgentScope,
} from "./agent-access";

const inputClass =
  "w-full rounded-xl border border-panel-border bg-panel-bg px-3.5 py-2.5 text-sm text-fg outline-none transition-colors placeholder:text-fg-subtle focus:border-accent/60";

function CopyButton({ value, copy, label }: { value: string; copy: AgentCopy; label?: string }) {
  const [done, setDone] = useState(false);
  const run = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setDone(true);
      setTimeout(() => setDone(false), 2000);
    } catch { /* pano erişimi yok: metin yine de seçilebilir */ }
  };
  return (
    <button type="button" onClick={() => void run()} aria-label={label} className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-panel-border px-3 py-2 text-xs text-fg-muted hover:bg-panel-hover hover:text-fg">
      {done ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
      <span aria-live="polite">{done ? copy.copied : copy.copy}</span>
    </button>
  );
}

function RevealView({ token, copy, onDone }: { token: string; copy: AgentCopy; onDone: () => void }) {
  const [tab, setTab] = useState<"claude" | "cursor" | "codex">("claude");
  const [mcpUrl, setMcpUrl] = useState(internalMode ? mcpUrlForPanel("", true, internalMcpUrl) : MCP_URL);
  const [serverName, setServerName] = useState(internalMode ? "internal-workspace" : "deployvera");
  const tabId = useId();
  useEffect(() => {
    setMcpUrl(mcpUrlForPanel(window.location.origin, internalMode, internalMcpUrl));
  }, []);
  const normalizedUrl = normalizeMcpUrl(mcpUrl);
  const validName = validMcpName(serverName);
  const setupError = !normalizedUrl ? copy.invalidMcpUrl : !validName ? copy.invalidMcpName : null;
  const snippet = setupError ? "" : tab === "claude"
    ? claudeCodeSnippet(token, normalizedUrl ?? "", serverName)
    : tab === "cursor" ? cursorSnippet(token, normalizedUrl ?? "", serverName) : codexSnippet(token, normalizedUrl ?? "", serverName);
  const tabLabel = tab === "claude" ? "Claude Code" : tab === "cursor" ? "Cursor" : "Codex";
  return (
    <div className="space-y-5">
      <p role="alert" className="rounded-xl border border-warning/30 bg-warning/10 px-3.5 py-2.5 text-xs text-fg">{copy.revealWarning}</p>
      <div>
        <label htmlFor={`${tabId}-token`} className="block text-xs font-medium text-panel-muted">{copy.tokenLabel}</label>
        <div className="mt-1.5 flex items-center gap-2">
          <input id={`${tabId}-token`} readOnly value={token} onFocus={(event) => event.currentTarget.select()} data-dialog-focus className={`${inputClass} font-mono text-xs`} />
          <CopyButton value={token} copy={copy} label={`${copy.copy}: ${copy.tokenLabel}`} />
        </div>
      </div>
      <div>
        <p className="text-xs font-medium text-panel-muted">{copy.setup}</p>
        <div className="mt-2 grid gap-3 sm:grid-cols-2">
          <label className="text-xs font-medium text-panel-muted">
            {copy.serverUrl}
            <input id={`${tabId}-url`} type="url" required value={mcpUrl} onChange={(event) => setMcpUrl(event.currentTarget.value)} className={`${inputClass} mt-1.5 font-mono text-xs`} />
          </label>
          <label className="text-xs font-medium text-panel-muted">
            {copy.serverName}
            <input id={`${tabId}-name`} value={serverName} onChange={(event) => setServerName(event.currentTarget.value)} className={`${inputClass} mt-1.5 font-mono text-xs`} />
          </label>
        </div>
        {setupError && <p role="alert" className="mt-2 text-xs text-danger">{setupError}</p>}
        {normalizedUrl?.startsWith("http://") && <p role="alert" className="mt-2 rounded-xl border border-warning/30 bg-warning/10 px-3.5 py-2.5 text-xs text-fg">{copy.httpWarning}</p>}
        <div role="tablist" className="mt-1.5 flex gap-1">
          {(["claude", "cursor", "codex"] as const).map((id) => (
            <button key={id} type="button" role="tab" id={`${tabId}-${id}`} aria-selected={tab === id} aria-controls={`${tabId}-panel`} onClick={() => setTab(id)} className={`rounded-full border px-3 py-1.5 text-xs ${tab === id ? "border-accent/50 bg-panel-hover text-fg" : "border-panel-border text-fg-muted hover:bg-panel-hover"}`}>
              {id === "claude" ? "Claude Code" : id === "cursor" ? "Cursor" : "Codex"}
            </button>
          ))}
        </div>
        <div role="tabpanel" id={`${tabId}-panel`} aria-labelledby={`${tabId}-${tab}`} className="mt-2 flex items-start gap-2">
          <pre className="min-w-0 flex-1 overflow-x-auto rounded-xl border border-panel-border bg-panel-bg p-3 font-mono text-xs text-fg"><code>{setupError || snippet}</code></pre>
          {!setupError && <CopyButton value={snippet} copy={copy} label={`${copy.copy}: ${tabLabel}`} />}
        </div>
        <p className="mt-2 text-xs text-panel-muted">{copy.remoteNote}</p>
      </div>
      <div className="flex justify-end"><button type="button" onClick={onDone} className="nv-btn nv-btn-primary">{copy.done}</button></div>
    </div>
  );
}

type Draft = { name: string; deploy: boolean; env: boolean; days: number; requireApproval: boolean };
const emptyDraft: Draft = { name: "", deploy: true, env: false, days: 90, requireApproval: false };

function CreateForm({ copy, initial, initialError, onSubmit, onCancel }: { copy: AgentCopy; initial: Draft; initialError: string | null; onSubmit: (draft: Draft) => void; onCancel: () => void }) {
  const [name, setName] = useState(initial.name);
  const [deploy, setDeploy] = useState(initial.deploy);
  const [env, setEnv] = useState(initial.env);
  const [days, setDays] = useState<number>(initial.days);
  const [requireApproval, setRequireApproval] = useState(initial.requireApproval);
  const [error, setError] = useState<string | null>(initialError);
  const id = useId();

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!validTokenName(name)) { setError(agentErrorMessage("INVALID_NAME", copy)); return; }
    setError(null);
    onSubmit({ name: name.trim(), deploy, env, days, requireApproval });
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      <div>
        <label htmlFor={`${id}-name`} className="block text-xs font-medium text-panel-muted">{copy.nameLabel}</label>
        <input id={`${id}-name`} data-dialog-focus required maxLength={TOKEN_NAME_MAX} autoComplete="off" value={name} onChange={(event) => setName(event.target.value)} placeholder={copy.namePlaceholder} className={`${inputClass} mt-1.5`} />
      </div>
      <fieldset>
        <legend className="text-xs font-medium text-panel-muted">{copy.scopesLabel}</legend>
        <div className="mt-2 space-y-3">
          <label className="flex items-start gap-2.5 text-sm text-fg">
            <input type="checkbox" checked disabled className="mt-0.5" />
            <span>{copy.scope_read}<span className="block text-xs text-panel-muted">{copy.scopeReadHelp}</span></span>
          </label>
          <label className="flex items-start gap-2.5 text-sm text-fg">
            <input type="checkbox" checked={deploy} onChange={(event) => setDeploy(event.target.checked)} className="mt-0.5" />
            <span>{copy.scope_deploy}<span className="block text-xs text-panel-muted">{copy.scopeDeployHelp}</span></span>
          </label>
          <label className="flex items-start gap-2.5 text-sm text-fg">
            <input type="checkbox" checked={env} onChange={(event) => setEnv(event.target.checked)} className="mt-0.5" />
            <span>{copy.scope_env}<span className="block text-xs text-panel-muted">{copy.scopeEnvHelp}</span></span>
          </label>
        </div>
      </fieldset>
      <div>
        <label htmlFor={`${id}-expiry`} className="block text-xs font-medium text-panel-muted">{copy.expiryLabel}</label>
        <select id={`${id}-expiry`} value={days} onChange={(event) => setDays(Number(event.target.value))} className={`${inputClass} mt-1.5`}>
          {EXPIRY_OPTIONS.map((value) => <option key={value} value={value}>{value} {copy.days}</option>)}
        </select>
      </div>
      <label className="flex items-start gap-2.5 text-sm text-fg">
        <input type="checkbox" checked={requireApproval} onChange={(event) => setRequireApproval(event.target.checked)} className="mt-0.5" />
        <span>{copy.requireApproval}</span>
      </label>
      {error && <p role="alert" className="text-xs text-danger">{error}</p>}
      <div className="flex justify-end gap-2">
        <button type="button" onClick={onCancel} className="rounded-full border border-panel-border px-4 py-2 text-xs text-fg-muted hover:bg-panel-hover">{copy.cancel}</button>
        <button type="submit" className="nv-btn nv-btn-primary">{copy.create}</button>
      </div>
    </form>
  );
}

function PendingApprovals({ copy }: { copy: AgentCopy }) {
  const state = useApi(() => api.pendingApprovals(), []);
  const items: AgentApproval[] = state.data?.approvals ?? [];
  if (state.loading || state.error || items.length === 0) return null;
  return (
    <section className="mt-5 border-t border-panel-border pt-4" aria-label={copy.pendingTitle}>
      <h3 className="text-xs font-semibold text-fg">{copy.pendingTitle}</h3>
      <ul className="mt-2 divide-y divide-panel-border">
        {items.map((item) => (
          <li key={item.id} className="flex items-center justify-between gap-3 py-3 text-xs">
            <div className="min-w-0">
              <p className="break-words text-sm text-fg">{item.action?.projectName ?? copy.pendingAgent}</p>
              {item.action?.detail && <p className="mt-0.5 break-all font-mono text-panel-muted">{item.action.detail}</p>}
              {item.createdAt && <p className="mt-0.5 text-panel-muted"><TimeAgo value={item.createdAt} /></p>}
            </div>
            <Link to={`/approve/${encodeURIComponent(item.id)}`} className="shrink-0 rounded-full border border-panel-border px-3 py-2 text-xs text-fg hover:bg-panel-hover">{copy.pendingReview}</Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function ConnectedApps({ copy }: { copy: AgentCopy }) {
  const state = useApi(() => api.oauthGrants(), []);
  const [target, setTarget] = useState<OAuthGrant | null>(null);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  // 404 (özellik kapalı) ya da yükleniyor: alt bölüm hiç çizilmez.
  if (state.loading || state.error || state.data == null) return null;
  const grants = state.data.grants ?? [];
  if (grants.length === 0) return null;
  const disconnect = async () => {
    if (!target) return;
    setBusy(true); setFailed(false);
    try { await api.revokeOAuthGrant(target.id); setTarget(null); void state.reload(); } catch { setFailed(true); } finally { setBusy(false); }
  };
  return (
    <section className="mt-5 border-t border-panel-border pt-4" aria-label={copy.appsTitle}>
      <h3 className="text-xs font-semibold text-fg">{copy.appsTitle}</h3>
      {grants.length > 0 && (
        <ul className="mt-2 divide-y divide-panel-border">
          {grants.map((grant) => (
            <li key={grant.id} className="flex items-start justify-between gap-3 py-4">
              <div className="min-w-0 text-xs">
                <p className="break-words text-sm font-medium text-fg">{grant.clientName}</p>
                <p className="mt-1 text-panel-muted">{grant.scopes.map((scope) => scopeLabel(scope, copy)).join(" · ")}{grant.requireDeployApproval && <span className="ml-2 rounded-full border border-panel-border px-2 py-0.5 text-[10px] text-fg">{copy.approvalMarker}</span>}</p>
                <p className="mt-1 text-panel-muted">
                  {copy.created}: <DateText value={grant.createdAt} /> · {copy.lastUsed}: {grant.lastUsedAt ? <TimeAgo value={grant.lastUsedAt} /> : copy.never} · {copy.expires}: <DateText value={grant.expiresAt} />
                </p>
              </div>
              <button type="button" onClick={() => { setFailed(false); setTarget(grant); }} className="shrink-0 rounded-full border border-panel-border px-3 py-2 text-xs text-fg-muted hover:border-danger/40 hover:text-danger">{copy.disconnect}</button>
            </li>
          ))}
        </ul>
      )}
      {target && (
        <Modal title={copy.disconnectTitle} onClose={() => setTarget(null)}>
          <p className="text-sm font-medium text-fg">{target.clientName}</p>
          <p className="mt-2 text-sm text-panel-muted">{copy.disconnectConfirm}</p>
          {failed && <p role="alert" className="mt-3 text-xs text-danger">{copy.disconnectFailed}</p>}
          <div className="mt-5 flex justify-end gap-2">
            <button type="button" data-dialog-focus onClick={() => setTarget(null)} className="rounded-full border border-panel-border px-4 py-2 text-xs text-fg-muted hover:bg-panel-hover">{copy.cancel}</button>
            <button type="button" disabled={busy} onClick={() => void disconnect()} className="rounded-full border border-danger/40 px-4 py-2 text-xs text-danger hover:bg-danger/10 disabled:opacity-50">{copy.disconnect}</button>
          </div>
        </Modal>
      )}
    </section>
  );
}

export default function AgentAccessCard() {
  const { lang } = usePreferences();
  const copy = agentCopy[lang];
  const state = useApi(() => api.accessTokens(), []);
  const [dialog, setDialog] = useState<"create" | null>(null);
  const [revealed, setRevealed] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [draftError, setDraftError] = useState<string | null>(null);
  const [reauth, setReauth] = useState(false);
  const [revoking, setRevoking] = useState<AccessToken | null>(null);
  const [revokeError, setRevokeError] = useState(false);
  const [busy, setBusy] = useState(false);

  // Özellik kapalı (404) ya da ilk yükleme: bölüm hiç çizilmez.
  if (state.loading || state.error || state.data == null) return null;
  const tokens = state.data.tokens ?? [];
  const mfaRequired = state.data.mfaRequired === true;

  const openCreate = () => { setDraft(emptyDraft); setDraftError(null); setDialog("create"); };
  const closeCreate = () => { setDialog(null); setRevealed(null); setDraft(emptyDraft); void state.reload(); };
  const revoke = async () => {
    if (!revoking) return;
    setBusy(true);
    setRevokeError(false);
    try {
      await api.revokeAccessToken(revoking.id);
      setRevoking(null);
      void state.reload();
    } catch {
      setRevokeError(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card className="p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5"><Bot size={17} className="text-accent" aria-hidden="true" /><h2 className="text-sm font-semibold text-fg">{copy.title}</h2></div>
        {tokens.length > 0 && !mfaRequired && <button type="button" onClick={openCreate} className="inline-flex items-center gap-1.5 rounded-full border border-panel-border px-3 py-2 text-xs text-fg hover:bg-panel-hover"><Plus size={13} aria-hidden="true" />{copy.create}</button>}
      </div>
      <p className="mt-2 text-xs leading-relaxed text-panel-muted">{copy.intro}</p>
      <p className="mt-1.5 text-xs leading-relaxed text-panel-muted">{copy.alwaysApprovalNote}</p>
      {mfaRequired && <p className="mt-4 text-xs text-panel-muted">{copy.mfaRequired} <a href="#two-factor" className="text-accent underline">{copy.mfaLink}</a></p>}
      {tokens.length === 0 ? (
        mfaRequired ? null : <div className="mt-4">
          <p className="text-xs text-panel-muted">{copy.empty}</p>
          <button type="button" onClick={openCreate} className="nv-btn nv-btn-primary mt-3 inline-flex items-center gap-2"><Plus size={14} aria-hidden="true" />{copy.create}</button>
        </div>
      ) : (
        <ul className="mt-4 divide-y divide-panel-border">
          {tokens.map((token) => (
            <li key={token.id} className="flex items-start justify-between gap-3 py-4">
              <div className="min-w-0 text-xs">
                <p className="break-words text-sm font-medium text-fg">{token.name}</p>
                <p className="mt-1 font-mono text-panel-muted">{token.tokenPrefix}…</p>
                <p className="mt-1 text-panel-muted">{token.scopes.map((scope) => scopeLabel(scope, copy)).join(" · ")}{token.requireDeployApproval && <span className="ml-2 rounded-full border border-panel-border px-2 py-0.5 text-[10px] text-fg">{copy.approvalMarker}</span>}</p>
                <p className="mt-1 text-panel-muted">
                  {copy.lastUsed}: {token.lastUsedAt ? <TimeAgo value={token.lastUsedAt} /> : copy.never} · {copy.expires}: <DateText value={token.expiresAt} />
                </p>
              </div>
              <button type="button" onClick={() => { setRevokeError(false); setRevoking(token); }} className="shrink-0 rounded-full border border-panel-border px-3 py-2 text-xs text-fg-muted hover:border-danger/40 hover:text-danger">{copy.revoke}</button>
            </li>
          ))}
        </ul>
      )}

      <PendingApprovals copy={copy} />
      <ConnectedApps copy={copy} />

      {dialog === "create" && (
        <Modal title={revealed ? copy.revealTitle : copy.createTitle} onClose={revealed ? closeCreate : () => setDialog(null)}>
          {revealed
            ? <RevealView token={revealed} copy={copy} onDone={closeCreate} />
            : <CreateForm copy={copy} initial={draft} initialError={draftError} onSubmit={(value) => { setDraft(value); setDialog(null); setReauth(true); }} onCancel={() => setDialog(null)} />}
        </Modal>
      )}
      {reauth && (
        <DatabaseReauthDialog
          intent={databaseReauthIntent.accessTokenCreate()}
          purpose="security"
          onClose={() => { setReauth(false); setDialog((current) => current ?? "create"); }}
          onAuthorized={async (grant) => {
            try {
              const result = await api.createAccessToken({ name: draft.name, scopes: normalizeScopes([draft.deploy && "deploy", draft.env && "env"].filter(Boolean) as string[]), expiresInDays: draft.days, ...(draft.requireApproval ? { requireDeployApproval: true } : {}) }, grant);
              setDraftError(null);
              setRevealed(result.token);
            } catch (caught) {
              setDraftError(agentErrorMessage(caught instanceof HostingApiError ? caught.code : undefined, copy));
            }
          }}
        />
      )}
      {revoking && (
        <Modal title={copy.revokeTitle} onClose={() => setRevoking(null)}>
          <p className="text-sm text-fg"><span className="font-medium">{revoking.name}</span> · <span className="font-mono text-xs">{revoking.tokenPrefix}…</span></p>
          <p className="mt-2 text-sm text-panel-muted">{copy.revokeConfirm}</p>
          {revokeError && <p role="alert" className="mt-3 text-xs text-danger">{copy.revokeFailed}</p>}
          <div className="mt-5 flex justify-end gap-2">
            <button type="button" data-dialog-focus onClick={() => setRevoking(null)} className="rounded-full border border-panel-border px-4 py-2 text-xs text-fg-muted hover:bg-panel-hover">{copy.cancel}</button>
            <button type="button" disabled={busy} onClick={() => void revoke()} className="rounded-full border border-danger/40 px-4 py-2 text-xs text-danger hover:bg-danger/10 disabled:opacity-50">{copy.revoke}</button>
          </div>
        </Modal>
      )}
    </Card>
  );
}
