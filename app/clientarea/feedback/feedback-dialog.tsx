import { useEffect, useState } from "react";
import { CheckCircle2, Lightbulb, Send, Sparkles, TriangleAlert, X } from "lucide-react";
import { api } from "../../api/client";
import { apiMessage, type ApiMessage } from "../../api/errors";
import { usePreferences } from "../../i18n/context";
import type { TranslationKey } from "../../i18n/translations";

const MAX_LENGTH = 3000;
type FeedbackKind = "idea" | "issue" | "praise";

const KINDS: Array<{ value: FeedbackKind; label: string; icon: typeof Lightbulb }> = [
  { value: "idea", label: "fb.kindIdea", icon: Lightbulb },
  { value: "issue", label: "fb.kindIssue", icon: TriangleAlert },
  { value: "praise", label: "fb.kindPraise", icon: Sparkles },
];

/** Quick feedback from anywhere in the panel, without taking the user away from their work. */
export function FeedbackDialog({ onClose }: { onClose: () => void }) {
  const { t } = usePreferences();
  const text = (key: string, vars?: Record<string, string | number>) => t(key as TranslationKey, vars);
  const [kind, setKind] = useState<FeedbackKind>("idea");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<ApiMessage | null>(null);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !busy) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [busy, onClose]);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (message.trim().length < 3) return;
    setBusy(true);
    setError(null);
    const kindLabel = text(KINDS.find((item) => item.value === kind)!.label);
    try {
      await api.createTicket({
        department: kind === "issue" ? "TECHNICAL" : "SALES",
        priority: "LOW",
        subject: `[${text("fb.subjectPrefix")}] ${kindLabel}`,
        message: `${text("fb.kind")} ${kindLabel}\n\n${message.trim()}`,
      });
      setSent(true);
    } catch (caught) {
      setError(apiMessage(caught));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 sm:p-6" role="presentation">
      <section role="dialog" aria-modal="true" aria-labelledby="feedback-dialog-title" className="panel-modal-surface relative z-10 w-full max-w-2xl overflow-hidden rounded-3xl border border-panel-border bg-panel-card shadow-2xl">
        <div className="flex items-start justify-between gap-5 border-b border-panel-border px-6 py-5 sm:px-8 sm:py-6">
          <div>
            <h2 id="feedback-dialog-title" className="text-xl font-semibold tracking-[-0.03em] text-fg sm:text-2xl">{text("fb.title")}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-panel-muted">{text("fb.lead")}</p>
          </div>
          <button type="button" onClick={onClose} disabled={busy} aria-label={t("common.cancel")} className="rounded-xl border border-panel-border p-2 text-panel-muted transition-colors hover:bg-panel-hover hover:text-fg disabled:opacity-50"><X size={20} /></button>
        </div>

        {sent ? (
          <div className="flex flex-col items-center px-6 py-14 text-center sm:px-12">
            <h3 className="mt-5 text-xl font-medium text-fg">{text("fb.successTitle")}</h3>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-panel-muted">{text("fb.successBody")}</p>
          </div>
        ) : (
          <form onSubmit={(event) => void submit(event)} className="space-y-5 px-6 py-6 sm:px-8 sm:py-7">
            <fieldset>
              <legend className="text-xs font-semibold text-panel-muted">{text("fb.kind")}</legend>
              <div className="mt-2 grid gap-2 sm:grid-cols-3">
                {KINDS.map((item) => {
                  const Icon = item.icon;
                  const selected = kind === item.value;
                })}
              </div>
            </fieldset>
            <label className="block text-xs font-semibold text-panel-muted">
              {text("fb.message")}
              <span className="mt-1.5 block text-right font-normal text-panel-muted">{text("fb.counter", { count: message.length, max: MAX_LENGTH })}</span>
            </label>
            <div className="flex justify-end gap-3 border-t border-panel-border pt-5">
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
