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
      <button type="button" aria-label={t("common.cancel")} onClick={onClose} className="absolute inset-0 cursor-default bg-black/65 backdrop-blur-[2px]" />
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
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-success/10 text-success"><CheckCircle2 size={28} /></span>
            <h3 className="mt-5 text-xl font-medium text-fg">{text("fb.successTitle")}</h3>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-panel-muted">{text("fb.successBody")}</p>
            <button type="button" onClick={onClose} className="nv-btn nv-btn-primary mt-7">{t("common.cancel")}</button>
          </div>
        ) : (
          <form onSubmit={(event) => void submit(event)} className="space-y-5 px-6 py-6 sm:px-8 sm:py-7">
            <fieldset>
              <legend className="text-xs font-semibold text-panel-muted">{text("fb.kind")}</legend>
              <div className="mt-2 grid gap-2 sm:grid-cols-3">
                {KINDS.map((item) => {
                  const Icon = item.icon;
                  const selected = kind === item.value;
                  return <button key={item.value} type="button" onClick={() => setKind(item.value)} aria-pressed={selected} className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-left text-sm transition-colors ${selected ? "border-accent bg-accent/10 text-fg" : "border-panel-border text-panel-muted hover:bg-panel-hover hover:text-fg"}`}><Icon size={17} className={selected ? "text-accent" : undefined} />{text(item.label)}</button>;
                })}
              </div>
            </fieldset>
            <label className="block text-xs font-semibold text-panel-muted">
              {text("fb.message")}
              <textarea required minLength={3} maxLength={MAX_LENGTH} autoFocus rows={7} value={message} onChange={(event) => setMessage(event.target.value)} placeholder={text("fb.placeholder")} className="mt-2 w-full resize-y rounded-xl border border-panel-border bg-panel-bg px-4 py-3 text-sm leading-relaxed text-fg outline-none transition-colors placeholder:text-panel-muted/60 focus:border-accent/70" />
              <span className="mt-1.5 block text-right font-normal text-panel-muted">{text("fb.counter", { count: message.length, max: MAX_LENGTH })}</span>
            </label>
            {error && <p className="text-xs text-danger" role="alert">{t(error.key, error.vars)}</p>}
            <div className="flex justify-end gap-3 border-t border-panel-border pt-5">
              <button type="button" onClick={onClose} disabled={busy} className="nv-btn nv-btn-ghost font-medium disabled:opacity-50">{t("common.cancel")}</button>
              <button type="submit" disabled={busy || message.trim().length < 3} className="nv-btn nv-btn-primary inline-flex items-center gap-2 disabled:cursor-not-allowed disabled:opacity-45"><Send size={15} />{busy ? text("fb.sending") : text("fb.submit")}</button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
