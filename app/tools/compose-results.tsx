import { AlertTriangle, Ban, Info } from "lucide-react";
import type { ReactNode } from "react";
import type { ComposeIssue, ComposeServiceResult, ComposeSeverity } from "./compose-types";
import { ENGINE_NAMES, composeCopyLang, describeIssue, pageCopy, sortIssues, type ComposeCopyLang } from "./compose-check-copy";

const SEVERITY_STYLE: Record<ComposeSeverity, { badge: string; icon: ReactNode }> = {
  blocker: { badge: "border-danger/40 bg-danger/10 text-danger", icon: <Ban aria-hidden="true" size={14} /> },
  warning: { badge: "border-warning/40 bg-warning/10 text-warning", icon: <AlertTriangle aria-hidden="true" size={14} /> },
  info: { badge: "border-line-strong bg-surface text-fg-muted", icon: <Info aria-hidden="true" size={14} /> },
};

export function IssueList({ lang, issues }: { lang: ComposeCopyLang; issues: readonly ComposeIssue[] }) {
  const t = pageCopy[lang];
  return (
    <ul className="mt-4 space-y-3">
      {sortIssues(issues).map((item, index) => (
        <li key={`${item.code}-${index}`} className="flex gap-3 text-sm leading-7 text-fg-muted" data-severity={item.severity}>
          <span className={`mt-1 inline-flex h-6 shrink-0 items-center gap-1 rounded-full border px-2 text-[11px] font-semibold ${SEVERITY_STYLE[item.severity].badge}`}>
            {SEVERITY_STYLE[item.severity].icon}
            {t.severities[item.severity]}
          </span>
          <span className="min-w-0 break-words">{describeIssue(lang, item)}</span>
        </li>
      ))}
    </ul>
  );
}

export function ServiceCard({ lang, service }: { lang: ComposeCopyLang; service: ComposeServiceResult }) {
  const t = pageCopy[lang];
  const blocked = service.issues.some((item) => item.severity === "blocker") || service.kind === "unsupported";
  return (
    <article className={`rounded-3xl border bg-surface p-6 ${blocked ? "border-danger/40" : "border-line"}`} data-kind={service.kind}>
      <div className="flex flex-wrap items-center gap-3">
        <h3 className="break-all font-mono text-base font-semibold text-fg">{service.name}</h3>
        <span className="rounded-full border border-line-strong px-3 py-1 text-xs font-semibold text-fg">
          {service.engine ? `${t.kinds[service.kind]} · ${ENGINE_NAMES[service.engine]}` : t.kinds[service.kind]}
        </span>
      </div>
      {(service.port !== undefined || service.connectionVariable) && (
        <p className="mt-3 text-sm text-fg-muted">
          {service.port !== undefined && t.listensOn(service.port)}
          {service.connectionVariable && t.connectAs(service.connectionVariable)}
        </p>
      )}
      {service.issues.length > 0 && <IssueList lang={lang} issues={service.issues} />}
    </article>
  );
}

export { composeCopyLang };
