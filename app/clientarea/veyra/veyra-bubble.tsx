import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { MessageCircle } from "lucide-react";
import { useAuth } from "../../api/auth";
import { usePreferences } from "../../i18n/context";
import { statusAnnouncement, veyraChatCopy } from "./copy";
import { checkDraft } from "./model";
import { useVeyraChat } from "./use-veyra-chat";
import { useVeyraEnabled } from "./use-veyra-enabled";
import { VeyraPanel } from "./veyra-panel";

function VeyraChat() {
  const { lang } = usePreferences();
  const c = veyraChatCopy(lang);
  const chat = useVeyraChat(lang);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const opened = useRef(false);
  const announcement = useMemo(() => statusAnnouncement(c, chat.state), [c, chat.state]);

  // Açılınca yazı alanına, kapanınca balona odaklan (ilk çizimde odağı çalma).
  useEffect(() => {
    if (open) {
      opened.current = true;
      inputRef.current?.focus();
    } else if (opened.current) {
      toggleRef.current?.focus();
    }
  }, [open]);

  const submit = useCallback(() => {
    const checked = checkDraft(draft);
    if (!checked.ok) return;
    setDraft("");
    void chat.send(checked.text);
  }, [chat, draft]);

  return (
    <>
      <VeyraPanel
        c={c}
        open={open}
        state={chat.state}
        draft={draft}
        onDraft={setDraft}
        onSubmit={submit}
        onStop={chat.stop}
        onReset={chat.reset}
        onConfirmAction={(id) => void chat.confirmAction(id)}
        onCancelAction={chat.cancelAction}
        onClose={() => setOpen(false)}
        inputRef={inputRef}
      />
      {/* Panel kapalıyken de yanıtın bittiği duyurulsun diye panelin dışında ve hep bağlı. */}
      <p role="status" aria-live="polite" aria-atomic="true" className="sr-only">{announcement}</p>
      <button
        ref={toggleRef}
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={open ? c.close : c.open}
        aria-expanded={open}
        title={open ? c.close : c.open}
        data-veyra-bubble=""
        className="fixed bottom-4 right-4 z-30 flex size-14 items-center justify-center rounded-full bg-brand text-brand-ink shadow-xl hover:bg-brand-dark sm:bottom-5 sm:right-5"
      >
        <MessageCircle size={24} aria-hidden="true" />
      </button>
    </>
  );
}

/**
 * Sağ alttaki Veyra balonu. Yalnızca oturum açıkken, yönetici olmayan hesaplarda ve host-api
 * `enabled: true` dediğinde çizilir; aksi halde DOM'a hiç girmez.
 */
export function VeyraBubble() {
  const { status, user } = useAuth();
  const enabled = useVeyraEnabled(status === "authenticated" && user?.role !== "admin", user?.id);
  return enabled ? <VeyraChat /> : null;
}
