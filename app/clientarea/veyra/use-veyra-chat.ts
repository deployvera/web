import { useCallback, useEffect, useReducer, useRef } from "react";
import { VeyraAskError, errorKindFromCode } from "../../api/assistant-stream";
import type { Language } from "../../i18n/config";

/**
 * Konuşma durumu yalnızca bu hook'un bellek değişkenlerinde yaşar (useReducer + ref):
 * depoya, URL'ye ya da konsola hiçbir şey yazılmaz. Bileşen kapanınca akış iptal edilir.
 */
export function useVeyraChat(lang: Language) {
  const [state, dispatch] = useReducer(chatReducer, initialChatState);
  const conversationId = useRef<string | null>(null);
  const controller = useRef<AbortController | null>(null);
  const busy = useRef(false);


  const send = useCallback(
    async (raw: string): Promise<"sent" | "empty" | "tooLong" | "busy"> => {
      if (busy.current) return "busy";
      const draft = checkDraft(raw);
      if (!draft.ok) return draft.problem;

      busy.current = true;
      conversationId.current ??= newConversationId();
      const abort = new AbortController();
      controller.current = abort;
      dispatch({ type: "send", text: draft.text });

      try {
        const outcome = await askVeyra(
          { message: draft.text, conversationId: conversationId.current, locale: lang },
          (event) => {
            if (abort.signal.aborted) return;
            if (event.type === "text") dispatch({ type: "text", text: event.text });
            else if (event.type === "tool") dispatch({ type: "tool", active: event.active });
            else if (event.type === "notice") dispatch({ type: "notice", code: event.code });
            else if (event.type === "error") dispatch({ type: "fail", kind: errorKindFromCode(event.code) });
          },
          abort.signal,
        );
        if (abort.signal.aborted) return "sent";
        // Hata olayından sonra gelen `done` durumu bozmaz (reducer yalnızca meşgulken işler).
        dispatch(outcome.completed ? { type: "done" } : { type: "fail", kind: "interrupted" });
      } catch (error) {
        if (abort.signal.aborted) return "sent"; // durdurma/kapanış: durumu stop() belirledi
        if (error instanceof VeyraAskError) dispatch({ type: "fail", kind: error.kind, retryAfterSeconds: error.retryAfterSeconds });
        else dispatch({ type: "fail", kind: "generic" });
      } finally {
        // Durdurma/sıfırlama bayrağı zaten bıraktıysa yeni isteğin durumuna dokunma.
        if (controller.current === abort) {
          controller.current = null;
          busy.current = false;
        }
      }
      return "sent";
    },
    [lang],
  );

  const release = useCallback(() => {
    controller.current?.abort();
    controller.current = null;
    busy.current = false;
  }, []);

  const stop = useCallback(() => {
    if (!controller.current) return;
    release();
    dispatch({ type: "stop" });
  }, [release]);

  /** Yeni sohbet: akışı keser, geçmişi siler ve yeni bir konuşma kimliği üretir. */
  const reset = useCallback(() => {
    release();
    conversationId.current = null;
    dispatch({ type: "reset" });
  }, [release]);

}
