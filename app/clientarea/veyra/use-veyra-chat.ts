import { useCallback, useEffect, useReducer, useRef } from "react";
import { HostingApiError, api, askVeyra } from "../../api/client";
import { VeyraAskError, errorKindFromCode } from "../../api/assistant-stream";
import type { Language } from "../../i18n/config";
import {
  chatReducer,
  checkDraft,
  deployErrorKind,
  findAction,
  initialChatState,
  isActionExpired,
  isBusy,
  newConversationId,
  type ProjectResult,
} from "./model";

/**
 * Konuşma durumu yalnızca bu hook'un bellek değişkenlerinde yaşar (useReducer + ref):
 * depoya, URL'ye ya da konsola hiçbir şey yazılmaz. Bileşen kapanınca akış iptal edilir.
 */
export function useVeyraChat(lang: Language) {
  const [state, dispatch] = useReducer(chatReducer, initialChatState);
  const conversationId = useRef<string | null>(null);
  const controller = useRef<AbortController | null>(null);
  const busy = useRef(false);
  // Onay tıklamasında güncel durumu okumak için (işleyici render'dan bağımsız çalışır).
  const stateRef = useRef(state);
  stateRef.current = state;
  // Çalışmakta olan eylemler (çift tıklama koruması) ve sıfırlama sayacı.
  const running = useRef(new Set<string>());
  const generation = useRef(0);

  useEffect(
    () => () => {
      controller.current?.abort();
      generation.current += 1; // kapanışta süren dağıtım döngüsü durum yazmayı bırakır
    },
    [],
  );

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
            else if (event.type === "action") dispatch({ type: "action", action: event.action });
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
    generation.current += 1; // sürmekte olan dağıtım döngüsü kalan projelere geçmez
    running.current.clear();
    dispatch({ type: "reset" });
  }, [release]);

  /**
   * Onay: projeler SIRAYLA, panelin mevcut "yeniden dağıt" işleviyle (kullanıcının kendi oturumu)
   * başlatılır. Hız sınırına takılırsa kalan projeler denenmez ve aynı sonuçla işaretlenir.
   */
  const confirmAction = useCallback(async (actionId: string): Promise<void> => {
    const action = findAction(stateRef.current, actionId);
    if (!action || action.status !== "pending" || running.current.has(actionId)) return;
    const now = Date.now();
    if (isActionExpired(action, now)) {
      dispatch({ type: "actionStart", id: actionId, now }); // reducer "expired" yapar
      return;
    }
    running.current.add(actionId);
    const epoch = generation.current;
    dispatch({ type: "actionStart", id: actionId, now });
    let blocked: ProjectResult | null = null;
    try {
      for (const project of action.projects) {
        if (epoch !== generation.current) return;
        let result: ProjectResult;
        if (blocked) {
          result = blocked;
        } else {
          try {
            await api.redeploy(project.id);
            result = "ok";
          } catch (error) {
            result = error instanceof HostingApiError ? deployErrorKind(error.httpStatus, error.code) : "generic";
            if (result === "rateLimited") blocked = result;
          }
        }
        if (epoch !== generation.current) return;
        dispatch({ type: "actionResult", id: actionId, projectId: project.id, result });
      }
      dispatch({ type: "actionFinish", id: actionId });
    } finally {
      if (epoch === generation.current) running.current.delete(actionId);
    }
  }, []);

  const cancelAction = useCallback((actionId: string) => {
    dispatch({ type: "actionCancel", id: actionId });
  }, []);

  return { state, busy: isBusy(state), send, stop, reset, confirmAction, cancelAction };
}
