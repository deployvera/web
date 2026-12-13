import type { ReactNode } from "react";
import { Ban, CheckCircle2, Clock3, FileText, FileX } from "lucide-react";
import type { ApiAssistantToken } from "../../../api/client";
import { formatDate } from "../../../i18n/datetime";
import { usePreferences } from "../../../i18n/context";
import { Card } from "../../ui";
import { fill, veyraTokenCopy, type VeyraTokenCopy } from "./copy";
import { projectLabels, tokenState, type AssistantTokenState } from "./model";

const STATE_VIEW: Record<AssistantTokenState, { tone: "green" | "amber" | "neutral"; icon: typeof Ban; text: keyof VeyraTokenCopy }> = {
  active: { tone: "green", icon: CheckCircle2, text: "stateActive" },
  expired: { tone: "amber", icon: Clock3, text: "stateExpired" },
  revoked: { tone: "neutral", icon: Ban, text: "stateRevoked" },
};

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-[11px] text-panel-muted">{label}</dt>
      <dd className="mt-0.5 break-words text-xs text-fg">{children}</dd>
    </div>
  );
}

function TokenRow({ token, projects, now, onRevoke }: {
  token: ApiAssistantToken;
  projects: readonly { id: string; name: string }[];
  now: number;
  onRevoke: (token: ApiAssistantToken) => void;
}) {
  const { lang } = usePreferences();
  const c = veyraTokenCopy(lang);
  const state = tokenState(token, now);
  const view = STATE_VIEW[state];
  const StateIcon = view.icon;
  const labels = projectLabels(token.deploymentIds, projects);
  const when = (value: string | null) => formatDate(value, lang);
  const projectText = [...labels.names, ...(labels.missing > 0 ? [fill(c.removedProjects, { count: labels.missing })] : [])].join(", ");

  return (
    <li>
      <Card className="p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="break-words text-sm font-semibold text-fg">{token.name}</h3>
            <p className="mt-1 text-xs text-panel-muted"><span className="sr-only">{c.colPrefix}: </span><code>{token.prefix}…</code></p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span data-tone={token.allowLogs ? "amber" : "neutral"} className="status-pill">
              {token.allowLogs ? <FileText size={12} aria-hidden="true" /> : <FileX size={12} aria-hidden="true" />}
              {token.allowLogs ? c.logsAllowed : c.logsNotAllowed}
            </span>
            <span data-tone={view.tone} className="status-pill">
              <StateIcon size={12} aria-hidden="true" />
              <span className="sr-only">{c.colState}: </span>{c[view.text]}
            </span>
          </div>
        </div>

        <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-4">
          <Field label={c.colProjects}>{projectText || "—"}</Field>
          <Field label={c.colCreated}>{when(token.createdAt)}</Field>
          <Field label={c.colExpires}>{when(token.expiresAt)}</Field>
          <Field label={c.colLastUsed}>{token.lastUsedAt ? when(token.lastUsedAt) : c.neverUsed}</Field>
        </dl>

        {state === "active" && (
          <div className="mt-4 flex justify-end">
            <button type="button" aria-label={fill(c.revokeLabel, { name: token.name })} onClick={() => onRevoke(token)}
              className="rounded-full border border-danger/40 px-4 py-1.5 text-xs font-medium text-danger transition-colors hover:bg-danger/10">
              {c.revoke}
            </button>
          </div>
        )}
      </Card>
    </li>
  );
}

export function TokenList({ tokens, projects, now, onRevoke }: {
  tokens: readonly ApiAssistantToken[];
  projects: readonly { id: string; name: string }[];
  now: number;
  onRevoke: (token: ApiAssistantToken) => void;
}) {
  const { lang } = usePreferences();
  return (
    <ul aria-label={veyraTokenCopy(lang).listLabel} className="space-y-3">
      {tokens.map((token) => <TokenRow key={token.id} token={token} projects={projects} now={now} onRevoke={onRevoke} />)}
    </ul>
  );
}
