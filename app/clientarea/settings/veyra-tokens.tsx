import { useRef, useState } from "react";
import { Link } from "react-router";
import { ArrowLeft, Info, Plus } from "lucide-react";
import type { Route } from "./+types/veyra-tokens";
import { langFromMatches, metaFor } from "../../i18n/meta";
import { api, databaseReauthIntent, type ApiAssistantToken } from "../../api/client";
import { useApi } from "../../api/use-api";
import { usePreferences } from "../../i18n/context";
import { confirmAction } from "../../components/confirmation-dialog";
import { AsyncSection, Card, EmptyState, PageHeader } from "../ui";
import { DatabaseReauthDialog } from "../databases/database-reauth";
import { CreateTokenFlow } from "./veyra-tokens/create-flow";
import { fill, veyraTokenCopy } from "./veyra-tokens/copy";
import { toTokenError, TokenErrorText, type TokenError } from "./veyra-tokens/error-text";
import { MAX_ACTIVE_TOKENS, countActiveTokens, limitReached } from "./veyra-tokens/model";
import { TokenList } from "./veyra-tokens/token-list";

export function meta({ matches }: Route.MetaArgs) {
  return metaFor("settings", langFromMatches(matches));
}

function Notice({ title, body }: { title: string; body: string }) {
  return (
    <Card className="flex items-start gap-3 p-4 sm:p-5">
      <Info size={17} aria-hidden="true" className="mt-0.5 shrink-0 text-accent" />
      <div>
        <p className="text-sm font-medium text-fg">{title}</p>
        <p className="mt-1 text-xs leading-relaxed text-panel-muted">{body}</p>
      </div>
    </Card>
  );
}

export default function VeyraTokens() {
  const { lang } = usePreferences();
  const c = veyraTokenCopy(lang);
  const profile = useApi(() => api.me().then((result) => result.user), []);
  const tokens = useApi(() => api.assistantTokens().then((result) => result.assistantTokens), []);
  const deployments = useApi(() => api.deployments().then((result) => result.deployments), []);
  const [creating, setCreating] = useState(false);
  const [revoking, setRevoking] = useState<ApiAssistantToken | null>(null);
  const [error, setError] = useState<TokenError | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const noticeRef = useRef<HTMLParagraphElement>(null);
  const createRef = useRef<HTMLButtonElement>(null);

  const isAdmin = profile.data?.role === "admin";
  const now = Date.now();
  const list = tokens.data ?? [];
  const atLimit = limitReached(list, now);
  const projects = deployments.data ?? [];

  const closeCreate = () => {
    setCreating(false);
    queueMicrotask(() => createRef.current?.focus());
  };

  const askRevoke = async (token: ApiAssistantToken) => {
    setNotice(null);
    setError(null);
    if (await confirmAction(fill(c.revokeConfirm, { name: token.name }))) setRevoking(token);
  };

  const revoke = async (token: ApiAssistantToken, grant: string) => {
    try {
      await api.revokeAssistantToken(token.id, grant);
    } catch (caught) {
      setError(toTokenError(caught));
      return;
    }
    setNotice(c.revokedDone);
    await tokens.reload();
    queueMicrotask(() => noticeRef.current?.focus());
  };

  return (
    <div className="space-y-6">
      <Link to="/clientarea/settings" className="inline-flex items-center gap-1.5 text-xs text-panel-muted hover:text-accent">
        <ArrowLeft size={14} aria-hidden="true" />{c.back}
      </Link>
      <PageHeader
        title={c.title}
        description={c.lead}
        action={
          <button ref={createRef} type="button" disabled={isAdmin || atLimit || profile.loading}
            aria-describedby="veyra-create-reason" onClick={() => setCreating(true)}
            className="nv-btn nv-btn-primary inline-flex items-center gap-2 self-start disabled:opacity-50">
            <Plus size={15} aria-hidden="true" />{c.create}
          </button>
        }
      />
      <p id="veyra-create-reason" className="sr-only">{isAdmin ? c.adminBody : atLimit ? c.limitBody : c.lead}</p>

      {isAdmin && <Notice title={c.adminTitle} body={c.adminBody} />}
      {!isAdmin && atLimit && <Notice title={c.limitTitle} body={c.limitBody} />}
      {notice && <p ref={noticeRef} tabIndex={-1} role="status" className="text-xs text-accent outline-none">{notice}</p>}
      {error && <p role="alert" className="text-xs text-danger"><TokenErrorText error={error} /></p>}

      <AsyncSection state={tokens}>
        {(items) => items.length === 0
          ? <EmptyState title={c.emptyTitle} description={c.emptyBody} />
          : (
            <>
              <p className="text-xs text-panel-muted">{fill(c.activeCount, { count: countActiveTokens(items, now), max: MAX_ACTIVE_TOKENS })}</p>
              <TokenList tokens={items} projects={projects} now={now} onRevoke={(token) => void askRevoke(token)} />
            </>
          )}
      </AsyncSection>

      {creating && (
        <CreateTokenFlow
          projects={{ loading: deployments.loading, items: projects }}
          onCreated={() => void tokens.reload()}
          onClose={closeCreate}
        />
      )}
      {revoking && (
        <DatabaseReauthDialog
          purpose="security"
          intent={databaseReauthIntent.assistantTokenRevoke(revoking.id)}
          onClose={() => setRevoking(null)}
          onAuthorized={(grant) => revoke(revoking, grant)}
        />
      )}
    </div>
  );
}
