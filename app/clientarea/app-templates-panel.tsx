import { useState } from "react";
import { Check, Download, Sparkles } from "lucide-react";
import { api } from "../api/client";
import { apiMessage } from "../api/errors";
import { APP_TEMPLATES, APP_TEMPLATE_COPY, appTemplateInstallPath, type AppTemplate } from "../data/app-templates";
import { usePreferences } from "../i18n/context";

const SENT_KEY = "deployvera:app-template-interest:v1";

function readSent(): string[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(SENT_KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
  }
}


/**
 */
export function AppTemplatesPanel({ compact = false }: { compact?: boolean }) {
  const [sent, setSent] = useState<string[]>(() => (typeof window === "undefined" ? [] : readSent()));
  const [status, setStatus] = useState<Record<string, Status>>({});

  const notify = async (template: AppTemplate) => {
    setStatus((prev) => ({ ...prev, [template.id]: "sending" }));
    try {
      await api.createTicket({
        department: "SALES",
        priority: "LOW",
        subject: `[${pick(APP_TEMPLATE_COPY.ticketSubject)}] ${template.name}`,
        message: `${pick(APP_TEMPLATE_COPY.ticketSubject)}: ${template.name}`,
      });
      const next = [...sent, template.id];
      setSent(next);
      localStorage.setItem(SENT_KEY, JSON.stringify(next));
      setStatus((prev) => ({ ...prev, [template.id]: "sent" }));
    } catch (caught) {
      void apiMessage(caught);
      setStatus((prev) => ({ ...prev, [template.id]: "failed" }));
    }
  };

  return (
    <div className="space-y-4">
      {!compact && <p className="text-sm leading-relaxed text-panel-muted">{pick(APP_TEMPLATE_COPY.lead)}</p>}
      <ul className={`grid gap-3 ${compact ? "sm:grid-cols-3" : "md:grid-cols-3"}`}>
        {APP_TEMPLATES.map((template) => {
          const done = sent.includes(template.id) || status[template.id] === "sent";
          const state = status[template.id] ?? "idle";
          return (
            <li key={template.id} className="flex flex-col gap-3 rounded-2xl border border-panel-border p-4">
              <div>
                <p className="flex items-center gap-2 text-sm font-semibold text-fg">
                  {template.name}
                  {!template.available && (
                    <span className="rounded-full border border-panel-border px-2 py-0.5 text-[11px] font-normal text-panel-muted">
                      {pick(APP_TEMPLATE_COPY.soon)}
                    </span>
                  )}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-panel-muted">{pick(template.tagline)}</p>
              </div>
              {template.available ? (
                >
                  <Download size={14} />
              ) : (
              <button
                type="button"
                disabled={done || state === "sending"}
                onClick={() => void notify(template)}
                className="mt-auto inline-flex items-center justify-center gap-2 rounded-full border border-panel-border px-4 py-2 text-xs font-medium text-fg enabled:hover:bg-panel-hover disabled:opacity-70"
              >
                {done ? <Check size={14} /> : <Sparkles size={14} />}
                {done
                  ? pick(APP_TEMPLATE_COPY.sent)
                  : state === "sending"
                    ? pick(APP_TEMPLATE_COPY.sending)
                    : pick(APP_TEMPLATE_COPY.notify)}
              </button>
              )}
              {state === "failed" && (
                <p role="alert" className="text-xs text-red-400">{pick(APP_TEMPLATE_COPY.failed)}</p>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
