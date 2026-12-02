import { brandCopy, brandName } from "../lib/brand";
import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { BadgeCheck, Bot, ShieldAlert } from "lucide-react";
import { api, databaseReauthIntent, HostingApiError } from "../api/client";
import { usePreferences } from "../i18n/context";
import { DatabaseReauthDialog } from "../clientarea/databases/database-reauth";
import { AccountSwitch, AgentPageShell, useLoad } from "./shell";
import {
  DEFAULT_GRANT_DAYS, GRANT_DAY_OPTIONS, buildGrantScopes, consentBody, denyBody, initialScopeChoice, offeredScopes,
  fillCopy, knownClientHost, oauthCopy, oauthErrorKey, redirectHostOf, safeRedirectTarget, verifiedDomainOf, type OAuthCopy,
} from "./oauth";

export function meta() {
  return [{ title: brandName() }, { name: "robots", content: "noindex, nofollow" }];
}

const selectClass =
  "w-full rounded-xl border border-panel-border bg-panel-bg px-3.5 py-2.5 text-sm text-fg outline-none transition-colors focus:border-accent/60";

function ErrorView({ copy, code, status }: { copy: OAuthCopy; code?: string; status?: number }) {
  const key = oauthErrorKey(code, status);
  return (
    <div role="alert" className="space-y-3">
      <div className="flex items-center gap-2.5"><ShieldAlert size={17} className="text-danger" aria-hidden="true" /><h1 className="text-sm font-semibold text-fg">{copy.errTitle}</h1></div>
      <p className="text-sm text-panel-muted">{copy[key] ?? copy.err_generic}</p>
      {code === "ADMIN_MFA_REQUIRED" && <p className="text-xs"><Link to="/clientarea/settings#two-factor" className="text-accent underline">{copy.mfaLink}</Link></p>}
      <p className="text-xs"><Link to="/clientarea" className="text-fg-muted underline">{copy.backToPanel}</Link></p>
    </div>
  );
}

function Consent({ copy, query, clientName, host, verifiedDomain }: { copy: OAuthCopy; query: URLSearchParams; clientName: string; host: string; verifiedDomain: string | null }) {
  const initial = useMemo(() => initialScopeChoice(query.get("scope")), [query]);
  const offered = useMemo(() => offeredScopes(query.get("scope")), [query]);
  const [deploy, setDeploy] = useState(initial.deploy);
  const [env, setEnv] = useState(initial.env);
  const [days, setDays] = useState<number>(DEFAULT_GRANT_DAYS);
  const [requireApproval, setRequireApproval] = useState(false);
  const [reauth, setReauth] = useState(false);
  const known = useMemo(() => knownClientHost(query.get("redirect_uri")), [query]);
  // API yalnız CIMD belgesi ve dönüş aynı https alan adındaysa doğrular (ör. claude.ai); uyarı gösterilmez.
  const trusted = verifiedDomain !== null;
  const [acknowledged, setAcknowledged] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<{ code?: string; status?: number } | null>(null);

  const go = (redirectTo: unknown) => {
    const target = safeRedirectTarget(redirectTo);
    if (!target) { setError({ code: "INVALID_REDIRECT_URI" }); return; }
    setDone(true);
    window.location.assign(target);
  };
  const fail = (caught: unknown) => {
    setError(caught instanceof HostingApiError ? { code: caught.code, status: caught.httpStatus } : {});
  };
  const deny = async () => {
    setBusy(true); setError(null);
    try { go((await api.oauthDeny(denyBody(query))).redirectTo); } catch (caught) { fail(caught); } finally { setBusy(false); }
  };

  if (done) return <p role="status" className="text-sm text-panel-muted">{copy.redirecting}</p>;

  return (
    <div className="space-y-5">
      <div className="flex items-start gap-3">
        <Bot size={20} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />
        <div className="min-w-0">
          <h1 className="break-words text-base font-semibold text-fg"><span>{clientName}</span> {copy.wants}</h1>
          {known && <p className="mt-1 text-xs text-panel-muted">{copy.viaApp.replace("{app}", known === "local" ? copy.localApp : known)}</p>}
        </div>
      </div>
      <AccountSwitch template={copy.signedInAs} linkText={copy.switchAccount} className="rounded-xl border border-panel-border bg-panel-bg px-3.5 py-2.5" />
      <div className="rounded-xl border border-panel-border bg-panel-bg px-3.5 py-3 text-xs">
        <p className="text-panel-muted">{copy.redirectsTo}</p>
        <p className="mt-1 break-all font-mono text-fg">{host}</p>
        {trusted ? (
          <>
            <p className="mt-2.5 inline-flex items-center gap-1 rounded-full border border-success/40 bg-success/10 px-2.5 py-1 text-[11px] text-fg"><BadgeCheck size={12} className="text-success" aria-hidden="true" />{fillCopy(copy.verifiedBadge, { host: verifiedDomain ?? "" })}</p>
            <p className="mt-2 text-panel-muted">{fillCopy(copy.verifiedNote, { host: verifiedDomain ?? "" })}</p>
          </>
        ) : known ? (
          <>
            <p className="mt-2.5 inline-flex rounded-full border border-panel-border px-2.5 py-1 text-[11px] text-panel-muted">{copy.unverified}</p>
            <p className="mt-2 text-panel-muted">{copy.unverifiedKnownNote}</p>
          </>
        ) : (
          <>
            <p className="mt-2.5 inline-flex rounded-full border border-warning/30 bg-warning/10 px-2.5 py-1 text-[11px] text-fg">{copy.unverified}</p>
            <p className="mt-2 text-panel-muted">{copy.unverifiedNote}</p>
          </>
        )}
      </div>
      {!known && !trusted && (
        <div role="alert" className="space-y-2.5 rounded-xl border border-danger/50 bg-danger/10 px-3.5 py-3">
          <div className="flex items-center gap-2"><ShieldAlert size={17} className="shrink-0 text-danger" aria-hidden="true" /><p className="text-sm font-semibold text-fg">{copy.unknownTitle}</p></div>
          <p className="text-sm text-fg">{copy.unknownWarn}</p>
          <p className="break-all rounded-lg border border-danger/30 bg-panel-bg px-2.5 py-1.5 font-mono text-xs text-fg">{host}</p>
          <label className="flex items-start gap-2.5 text-sm font-medium text-fg">
            <input type="checkbox" checked={acknowledged} onChange={(event) => setAcknowledged(event.target.checked)} className="mt-0.5" />
            <span>{copy.unknownAck}</span>
          </label>
        </div>
      )}
      <fieldset>
        <legend className="text-xs font-medium text-panel-muted">{copy.scopesLabel}</legend>
        <div className="mt-2 space-y-3">
          <label className="flex items-start gap-2.5 text-sm text-fg">
            <input type="checkbox" checked disabled className="mt-0.5" />
            <span>{copy.scope_read}<span className="block text-xs text-panel-muted">{copy.scopeReadHelp}</span></span>
          </label>
          <label className="flex items-start gap-2.5 text-sm text-fg">
            <input type="checkbox" checked={deploy && offered.deploy} disabled={!offered.deploy} onChange={(event) => setDeploy(event.target.checked)} className="mt-0.5" />
            <span>{copy.scope_deploy}<span className="block text-xs text-panel-muted">{offered.deploy ? copy.scopeDeployHelp : copy.scopeNotRequested}</span></span>
          </label>
          <label className="flex items-start gap-2.5 text-sm text-fg">
            <input type="checkbox" checked={env && offered.env} disabled={!offered.env} onChange={(event) => setEnv(event.target.checked)} className="mt-0.5" />
            <span>{copy.scope_env}<span className="block text-xs text-panel-muted">{offered.env ? copy.scopeEnvHelp : copy.scopeNotRequested}</span></span>
          </label>
        </div>
      </fieldset>
      <div>
        <label htmlFor="oauth-days" className="block text-xs font-medium text-panel-muted">{copy.durationLabel}</label>
        <select id="oauth-days" value={days} onChange={(event) => setDays(Number(event.target.value))} className={`${selectClass} mt-1.5`}>
          {GRANT_DAY_OPTIONS.map((value) => <option key={value} value={value}>{value} {copy.days}</option>)}
        </select>
      </div>
      <label className="flex items-start gap-2.5 text-sm text-fg">
        <input type="checkbox" checked={requireApproval} onChange={(event) => setRequireApproval(event.target.checked)} className="mt-0.5" />
        <span>{copy.requireApproval}<span className="block text-xs text-panel-muted">{copy.requireApprovalHelp}</span></span>
      </label>
      {error && <ErrorView copy={copy} code={error.code} status={error.status} />}
      <div className="flex justify-end gap-2">
        <button type="button" disabled={busy} onClick={() => void deny()} className="rounded-full border border-panel-border px-4 py-2 text-xs text-fg-muted hover:bg-panel-hover disabled:opacity-50">{copy.deny}</button>
        <button type="button" disabled={busy || (!known && !trusted && !acknowledged)} onClick={() => { setError(null); setReauth(true); }} className="nv-btn nv-btn-primary">{copy.allow}</button>
      </div>
      {reauth && (
        <DatabaseReauthDialog
          intent={databaseReauthIntent.oauthApprove()}
          purpose="security"
          onClose={() => setReauth(false)}
          onAuthorized={async (grant) => {
            try {
              const result = await api.oauthApprove(consentBody(query, { scopes: buildGrantScopes({ deploy: deploy && offered.deploy, env: env && offered.env }), days, requireDeployApproval: requireApproval }), grant);
              go(result.redirectTo);
            } catch (caught) {
              fail(caught);
            }
          }}
        />
      )}
    </div>
  );
}

export default function OAuthAuthorize() {
  const { lang } = usePreferences();
  const copy = brandCopy(oauthCopy[lang]);
  const [params] = useSearchParams();
  const query = useMemo(() => new URLSearchParams(params.toString()), [params]);
  return (
    <AgentPageShell>
      <Preview copy={copy} query={query} />
    </AgentPageShell>
  );
}

function Preview({ copy, query }: { copy: OAuthCopy; query: URLSearchParams }) {
  const state = useLoad(() => api.oauthPreview(query.toString()), query.toString());
  if (state.loading) return <p role="status" className="text-sm text-panel-muted">{copy.loading}</p>;
  if (state.error) return <ErrorView copy={copy} code={state.error.code} status={state.error.status} />;
  return <Consent copy={copy} query={query} clientName={state.data.client.name} host={redirectHostOf(state.data.client)} verifiedDomain={verifiedDomainOf(state.data.client)} />;
}
