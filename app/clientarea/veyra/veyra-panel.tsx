import { useEffect, useId, useRef, type KeyboardEvent, type RefObject } from "react";
import { Check, CircleAlert, LoaderCircle, RotateCcw, SendHorizontal, Square, X } from "lucide-react";
import sculpture from "../../assets/glass-sculpture-480.webp?url";
import { MessageText } from "./message-text";
import { errorText, fill, projectResultText, type VeyraChatCopy } from "./copy";
import { MAX_MESSAGE_LENGTH, isBusy, type ChatMessage, type ChatState, type ProposedAction } from "./model";

/** Sayaç, sınıra yaklaşınca görünür (ilk %80'de gürültü yapmaz). */
const COUNTER_FROM = Math.floor(MAX_MESSAGE_LENGTH * 0.8);

type Props = {
  c: VeyraChatCopy;
  open: boolean;
  state: ChatState;
  draft: string;
  onDraft: (value: string) => void;
  onSubmit: () => void;
  onStop: () => void;
  onReset: () => void;
  onConfirmAction: (id: string) => void;
  onCancelAction: (id: string) => void;
  onClose: () => void;
  inputRef: RefObject<HTMLTextAreaElement | null>;
};

type ActionHandlers = { onConfirm: (id: string) => void; onCancel: (id: string) => void };

/** Veyra'nın önerdiği dağıtım için onay kartı. Tüm metinler React metin düğümüdür (HTML yorumlanmaz). */
function ActionCard({ action, c, onConfirm, onCancel }: { action: ProposedAction; c: VeyraChatCopy } & ActionHandlers) {
  const running = action.status === "running";
  const started = action.status !== "pending" && action.status !== "cancelled" && action.status !== "expired";
  const summary =
    action.status === "done" ? c.actionDone
    : action.status === "partial" ? c.actionPartial
    : action.status === "failed" ? c.actionFailed
    : action.status === "cancelled" ? c.actionCancelled
    : action.status === "expired" ? c.actionExpired
    : null;
  return (
    <section aria-label={c.actionTitle} aria-busy={running} className="mt-2 rounded-xl border border-panel-border bg-panel-card p-3">
      <h3 className="text-sm font-semibold">{c.actionTitle}</h3>
      <ul aria-label={c.actionProjects} className="mt-1.5 space-y-1">
        {action.projects.map((project) => {
          const result = action.results[project.id];
          return (
            <li key={project.id} className="flex items-start gap-2 text-xs leading-5">
              <span className="mt-0.5 shrink-0" aria-hidden="true">
                {result === "ok" ? <Check size={14} className="text-accent" /> : result ? <CircleAlert size={14} className="text-danger" /> : running ? <LoaderCircle size={14} className="text-panel-muted motion-safe:animate-spin" /> : null}
              </span>
              <span className="min-w-0 break-words">
                <span className="font-medium">{project.name}</span>
                {started && (
                  <span className={result && result !== "ok" ? "block text-danger" : "block text-panel-muted"}>
                    {result ? projectResultText(c, result) : running ? c.actionRunning : c.actionQueued}
                  </span>
                )}
              </span>
            </li>
          );
        })}
      </ul>
      {action.reason !== "" && <p className="mt-2 text-xs text-panel-muted">{action.reason}</p>}
      {action.status === "pending" && (
        <div className="mt-3 flex gap-2">
          <button type="button" onClick={() => onConfirm(action.id)} className="rounded-lg bg-brand px-3 py-1.5 text-xs font-semibold text-brand-ink hover:bg-brand-dark">
            {c.actionConfirm}
          </button>
          <button type="button" onClick={() => onCancel(action.id)} className="rounded-lg border border-panel-border px-3 py-1.5 text-xs font-medium hover:bg-panel-hover">
            {c.actionCancel}
          </button>
        </div>
      )}
      {summary && <p className={`mt-2 text-xs ${action.status === "failed" || action.status === "partial" ? "text-danger" : "text-panel-muted"}`}>{summary}</p>}
    </section>
  );
}

function Bubble({ message, c, working, last, onConfirm, onCancel }: { message: ChatMessage; c: VeyraChatCopy; working: string | null; last: boolean } & ActionHandlers) {
  const mine = message.role === "user";
  const pending = !mine && message.text === "" && !message.error && !message.stopped;
  return (
    <li className={mine ? "flex justify-end" : "flex justify-start"}>
      <div className={`min-w-0 max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm leading-6 ${mine ? "bg-brand text-brand-ink" : "border border-panel-border bg-panel-bg text-fg"}`}>
        <span className="sr-only">{mine ? c.you : c.veyra}: </span>
        {message.text !== "" && <MessageText text={message.text} />}
        {pending && last && working && (
          <p aria-hidden="true" className="flex items-center gap-2 text-xs text-panel-muted">
            <span className="size-2 rounded-full bg-accent motion-safe:animate-pulse" />
            {working}
          </p>
        )}
        {message.actions?.map((action) => (
          <ActionCard key={action.id} action={action} c={c} onConfirm={onConfirm} onCancel={onCancel} />
        ))}
        {message.notice && <p className="mt-1 text-xs text-panel-muted">{c.noticeHistoryReset}</p>}
        {message.stopped && <p className="mt-1 text-xs text-panel-muted">{c.stopped}</p>}
        {message.error && <p className="mt-1 text-xs text-danger">{errorText(c, message.error, message.retryAfterSeconds)}</p>}
      </div>
    </li>
  );
}

export function VeyraPanel({ c, open, state, draft, onDraft, onSubmit, onStop, onReset, onConfirmAction, onCancelAction, onClose, inputRef }: Props) {
  const titleId = useId();
  const counterId = useId();
  const listRef = useRef<HTMLDivElement>(null);
  const actionRef = useRef<HTMLButtonElement>(null);
  const followRef = useRef(true);
  const busy = isBusy(state);
  const length = draft.length;
  const tooLong = length > MAX_MESSAGE_LENGTH;
  const canSend = draft.trim() !== "" && !tooLong;
  const working = state.toolActive ? c.working : c.thinking;

  // Yeni içerik geldiğinde, kullanıcı en altta okuyorsa listeyi aşağıda tut (kaydırma animasyonu yok).
  useEffect(() => {
    const list = listRef.current;
    if (list && followRef.current) list.scrollTop = list.scrollHeight;
  }, [state.messages, state.phase, open]);

  // Gönder/Durdur tek düğmedir; akış bitince düğme devre dışı kalabilir, odak yazı alanına geçsin.
  useEffect(() => {
    if (!busy && document.activeElement === actionRef.current && !canSend) inputRef.current?.focus();
  }, [busy, canSend, inputRef]);

  const onListScroll = () => {
    const list = listRef.current;
    if (list) followRef.current = list.scrollHeight - list.scrollTop - list.clientHeight < 48;
  };

  const onInputKey = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    // IME bileşimi sırasında (ör. Çince) Enter adayı onaylar, mesajı göndermez.
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
    event.preventDefault();
    if (!busy && canSend) {
      followRef.current = true;
      onSubmit();
    }
  };

  return (
    <section
      role="dialog"
      aria-labelledby={titleId}
      hidden={!open}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.stopPropagation();
          onClose();
        }
      }}
      className="fixed inset-x-3 bottom-20 z-30 flex h-[min(34rem,calc(100dvh-9rem))] flex-col overflow-hidden rounded-2xl border border-panel-border bg-panel-card text-fg shadow-2xl sm:inset-x-auto sm:right-5 sm:bottom-24 sm:w-[24rem]"
    >
      <header className="flex items-center gap-2 border-b border-panel-border px-4 py-3">
        <img src={sculpture} alt="" width="40" height="28" className="h-7 w-10 shrink-0 object-contain" loading="lazy" />
        <h2 id={titleId} className="min-w-0 flex-1 truncate text-sm font-semibold">{c.title}</h2>
        <button type="button" onClick={onReset} title={c.clear} aria-label={c.clear} className="rounded-lg p-1.5 text-fg-muted hover:bg-panel-hover">
          <RotateCcw size={16} aria-hidden="true" />
        </button>
        <button type="button" onClick={onClose} title={c.close} aria-label={c.close} className="rounded-lg p-1.5 text-fg-muted hover:bg-panel-hover">
          <X size={18} aria-hidden="true" />
        </button>
      </header>

      <div ref={listRef} onScroll={onListScroll} role="log" aria-live="off" aria-label={c.panelLabel} tabIndex={0} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-3">
        {state.messages.length === 0 ? (
          <p className="text-sm leading-6 text-panel-muted">{c.intro}</p>
        ) : (
          <ul className="space-y-3">
            {state.messages.map((message, index) => (
              <Bubble key={message.id} message={message} c={c} working={busy ? working : null} last={index === state.messages.length - 1} onConfirm={onConfirmAction} onCancel={onCancelAction} />
            ))}
          </ul>
        )}
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (!busy && canSend) {
            followRef.current = true;
            onSubmit();
          }
        }}
        className="border-t border-panel-border p-3"
      >
        <div className="flex items-end gap-2">
          <textarea
            ref={inputRef}
            value={draft}
            onChange={(event) => onDraft(event.target.value)}
            onKeyDown={onInputKey}
            readOnly={busy}
            rows={1}
            aria-label={c.inputLabel}
            aria-describedby={length >= COUNTER_FROM ? counterId : undefined}
            aria-invalid={tooLong || undefined}
            placeholder={c.placeholder}
            autoComplete="off"
            className="field-sizing-content max-h-32 min-h-[2.75rem] min-w-0 flex-1 resize-none rounded-xl border border-panel-border bg-panel-bg px-3.5 py-2.5 text-sm text-fg outline-none transition-colors placeholder:text-fg-subtle focus:border-accent/60"
          />
          <button
            ref={actionRef}
            type={busy ? "button" : "submit"}
            onClick={busy ? onStop : undefined}
            disabled={!busy && !canSend}
            aria-label={busy ? c.stop : c.send}
            title={busy ? c.stop : c.send}
            className="flex size-11 shrink-0 items-center justify-center rounded-full bg-brand text-brand-ink hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-40"
          >
            {busy ? <Square size={16} fill="currentColor" aria-hidden="true" /> : <SendHorizontal size={18} aria-hidden="true" />}
          </button>
        </div>
        {length >= COUNTER_FROM && (
          <p id={counterId} className={`mt-1.5 text-xs ${tooLong ? "text-danger" : "text-panel-muted"}`}>
            {fill(c.counter, { count: length, max: MAX_MESSAGE_LENGTH })}
            {tooLong && <span> · {fill(c.tooLongHint, { max: MAX_MESSAGE_LENGTH })}</span>}
          </p>
        )}
        <p className="mt-2 text-xs text-panel-muted">{c.privacy}</p>
      </form>
    </section>
  );
}
