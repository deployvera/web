import type { ProposedActionEvent, VeyraErrorKind } from "../../api/assistant-stream";

/**
 * Veyra sohbet balonunun saf modeli: çalışma zamanı içe aktarması yok, yalnızca tür
 * (tests/unit/veyra-chat.test.mjs doğrudan derleyip çalıştırır). Konuşma yalnızca bellekte
 * tutulur; hiçbir şey depoya yazılmaz.
 */

/** host-api sözleşmesi: mesaj 1..2000 karakter (UTF-16 birimi, sunucudaki sayımla aynı). */
export const MAX_MESSAGE_LENGTH = 2000;
/** Bellekteki konuşma sınırı; aşılınca en eski mesajlar listeden düşer. */
export const MAX_KEPT_MESSAGES = 60;

export type ChatErrorKind = VeyraErrorKind;

/** Dağıtım isteği sınıfları (HostingApiError'dan kaba indirgeme; metinler copy.ts'te). */
export type DeployErrorKind = "forbidden" | "rateLimited" | "conflict" | "generic";
/** Proje başına sonuç: `ok` ya da hata sınıfı. */
export type ProjectResult = "ok" | DeployErrorKind;

/** Eylem durumu: pending → running → done | partial | failed; ya da cancelled / expired. */
export type ActionStatus = "pending" | "running" | "done" | "partial" | "failed" | "cancelled" | "expired";

export type ProposedAction = ProposedActionEvent & {
  readonly status: ActionStatus;
  /** Proje kimliği → sonuç; yalnızca işlenmiş projeler bulunur. */
  readonly results: Readonly<Record<string, ProjectResult>>;
};

export type ChatMessage = {
  readonly id: string;
  readonly role: "user" | "assistant";
  readonly text: string;
  /** Yalnızca yanıt mesajında: akış hatayla bitti. */
  readonly error?: ChatErrorKind;
  readonly retryAfterSeconds?: number;
  /** Yalnızca yanıt mesajında: sunucu bilgilendirmesi (konuşma çok uzadığı için yeniden başladı). */
  readonly notice?: "history_reset";
  /** Yalnızca yanıt mesajında: kullanıcı durdurdu. */
  readonly stopped?: boolean;
  /** Yalnızca yanıt mesajında: Veyra'nın onay bekleyen eylem önerileri. */
  readonly actions?: readonly ProposedAction[];
};

export type ChatPhase = "idle" | "waiting" | "streaming" | "done" | "stopped" | "error";

export type ChatState = {
  readonly messages: readonly ChatMessage[];
  readonly phase: ChatPhase;
  /** Veyra bir araç çalıştırıyor (projeleri okuyor). */
  readonly toolActive: boolean;
  readonly nextId: number;
};

export const initialChatState: ChatState = { messages: [], phase: "idle", toolActive: false, nextId: 1 };

export type ChatAction =
  | { type: "send"; text: string }
  | { type: "text"; text: string }
  | { type: "tool"; active: boolean }
  | { type: "notice"; code: string }
  | { type: "action"; action: ProposedActionEvent }
  | { type: "actionStart"; id: string; now: number }
  | { type: "actionResult"; id: string; projectId: string; result: ProjectResult }
  | { type: "actionFinish"; id: string }
  | { type: "actionCancel"; id: string }
  | { type: "fail"; kind: ChatErrorKind; retryAfterSeconds?: number }
  | { type: "done" }
  | { type: "stop" }
  | { type: "reset" };

export const isBusy = (state: ChatState) => state.phase === "waiting" || state.phase === "streaming";

const trimHistory = (messages: readonly ChatMessage[]) =>
  messages.length > MAX_KEPT_MESSAGES ? messages.slice(messages.length - MAX_KEPT_MESSAGES) : messages;

/** Son mesaj yanıtsa onu yeni bir kopyayla değiştirir; liste ve mesajlar asla yerinde değişmez. */
function updateLastAssistant(state: ChatState, change: (message: ChatMessage) => ChatMessage): readonly ChatMessage[] {
  const last = state.messages[state.messages.length - 1];
  if (!last || last.role !== "assistant") return state.messages;
  return [...state.messages.slice(0, -1), change(last)];
}

/** Önerinin son geçerlilik anı geçti mi? Çözümlenemeyen tarih süresi dolmuş sayılır. */
export function isActionExpired(action: Pick<ProposedActionEvent, "expiresAt">, now: number): boolean {
  const at = Date.parse(action.expiresAt);
  return Number.isNaN(at) || at <= now;
}

export function findAction(state: ChatState, id: string): ProposedAction | undefined {
  for (const message of state.messages) {
    const found = message.actions?.find((action) => action.id === id);
    if (found) return found;
  }
  return undefined;
}

/** Tek bir eylemi yeni kopyayla değiştirir; bulunamazsa durum aynen döner. */
function updateAction(state: ChatState, id: string, change: (action: ProposedAction) => ProposedAction): ChatState {
  const current = findAction(state, id);
  if (!current || change(current) === current) return state; // değişiklik yoksa aynı durum döner
  return {
    ...state,
    messages: state.messages.map((message) =>
      message.actions?.some((action) => action.id === id)
        ? { ...message, actions: message.actions.map((action) => (action.id === id ? change(action) : action)) }
        : message,
    ),
  };
}

/** Dağıtım isteği hatasının (HTTP durumu + sunucu kodu) kaba sınıfı. */
export function deployErrorKind(status: number | undefined, code: string | undefined): DeployErrorKind {
  const upper = code?.toUpperCase();
  if (upper === "BUILD_IN_PROGRESS" || status === 409) return "conflict";
  if (upper === "RATE_LIMITED" || status === 429) return "rateLimited";
  if (upper === "ADMIN_UNLOCK_REQUIRED" || upper === "REAUTH_REQUIRED" || status === 401 || status === 403) return "forbidden";
  return "generic";
}

/** Tüm projeler işlendikten sonraki özet durum. */
export function summarizeResults(action: ProposedAction): "done" | "partial" | "failed" {
  const values = action.projects.map((project) => action.results[project.id]);
  const ok = values.filter((value) => value === "ok").length;
  if (ok === values.length) return "done";
  return ok === 0 ? "failed" : "partial";
}

export function chatReducer(state: ChatState, action: ChatAction): ChatState {
  switch (action.type) {
    case "send": {
      if (isBusy(state)) return state;
      const user: ChatMessage = { id: `m${state.nextId}`, role: "user", text: action.text };
      const reply: ChatMessage = { id: `m${state.nextId + 1}`, role: "assistant", text: "" };
      return {
        messages: trimHistory([...state.messages, user, reply]),
        phase: "waiting",
        toolActive: false,
        nextId: state.nextId + 2,
      };
    }
    case "text":
      if (!isBusy(state)) return state;
      return {
        ...state,
        phase: "streaming",
        toolActive: false,
        messages: updateLastAssistant(state, (message) => ({ ...message, text: message.text + action.text })),
      };
    case "tool":
      return isBusy(state) && state.toolActive !== action.active ? { ...state, toolActive: action.active } : state;
    case "notice":
      // Yalnızca bilinen kodlar gösterilir; bilinmeyen bilgilendirme yok sayılır.
      if (!isBusy(state) || action.code !== "history_reset") return state;
      return { ...state, messages: updateLastAssistant(state, (message) => ({ ...message, notice: "history_reset" })) };
    case "action":
      // Öneri yalnızca yanıt akarken kabul edilir; aynı kimlik ikinci kez eklenmez.
      if (!isBusy(state) || findAction(state, action.action.id)) return state;
      return {
        ...state,
        messages: updateLastAssistant(state, (message) => ({
          ...message,
          actions: [...(message.actions ?? []), { ...action.action, status: "pending", results: {} }],
        })),
      };
    case "actionStart":
      return updateAction(state, action.id, (item) =>
        item.status !== "pending" ? item : { ...item, status: isActionExpired(item, action.now) ? "expired" : "running", results: {} },
      );
    case "actionResult":
      return updateAction(state, action.id, (item) =>
        item.status !== "running" || !item.projects.some((project) => project.id === action.projectId)
          ? item
          : { ...item, results: { ...item.results, [action.projectId]: action.result } },
      );
    case "actionFinish":
      return updateAction(state, action.id, (item) => (item.status === "running" ? { ...item, status: summarizeResults(item) } : item));
    case "actionCancel":
      return updateAction(state, action.id, (item) => (item.status === "pending" ? { ...item, status: "cancelled" } : item));
    case "fail":
      if (!isBusy(state)) return state;
      return {
        ...state,
        phase: "error",
        toolActive: false,
        messages: updateLastAssistant(state, (message) => ({
          ...message,
          error: action.kind,
          retryAfterSeconds: action.retryAfterSeconds,
        })),
      };
    case "done":
      return isBusy(state) ? { ...state, phase: "done", toolActive: false } : state;
    case "stop":
      if (!isBusy(state)) return state;
      return {
        ...state,
        phase: "stopped",
        toolActive: false,
        messages: updateLastAssistant(state, (message) => ({ ...message, stopped: true })),
      };
    case "reset":
      return { ...initialChatState };
  }
}

export type DraftProblem = "empty" | "tooLong";

/** Gönderilecek metni doğrular; geçerliyse kırpılmış metni döndürür. */
export function checkDraft(raw: string): { ok: true; text: string } | { ok: false; problem: DraftProblem } {
  const text = raw.trim();
  if (text === "") return { ok: false, problem: "empty" };
  if (text.length > MAX_MESSAGE_LENGTH) return { ok: false, problem: "tooLong" };
  return { ok: true, text };
}

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
export const isUuid = (value: string) => UUID_PATTERN.test(value);

type RandomSource = {
  randomUUID?: () => string;
  getRandomValues<T extends ArrayBufferView>(array: T): T;
};

/** `randomUUID` yalnızca güvenli bağlamda vardır; yoksa `getRandomValues` ile v4 üretilir. */
export function newConversationId(source: RandomSource = globalThis.crypto): string {
  if (typeof source.randomUUID === "function") return source.randomUUID();
  const bytes = source.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

// ------------------------------------------------------------ güvenli metin ---

/** Bir satırın parçaları: düz metin ya da `kod`. Değerler HER ZAMAN düz metindir. */
export type TextPart = { readonly code: boolean; readonly value: string };
export type TextLine = readonly TextPart[];

/**
 * Mesaj metnini satırlara ve `kod` parçalarına böler. Çıktı yalnızca düz metin değerleri taşır:
 * HTML/Markdown yorumlanmaz, arayüz bunları React metin düğümü olarak basar (kaçışlama React'te).
 * Kapanmamış ya da boş ters tırnaklar olduğu gibi kalır.
 */
export function formatSafeText(text: string): readonly TextLine[] {
  return text.replace(/\r\n?/g, "\n").split("\n").map(splitCodeSpans);
}

function splitCodeSpans(line: string): TextLine {
  const parts: TextPart[] = [];
  let rest = line;
  while (rest !== "") {
    const open = rest.indexOf("`");
    const close = open === -1 ? -1 : rest.indexOf("`", open + 1);
    if (open === -1 || close === -1) {
      parts.push({ code: false, value: rest });
      break;
    }
    if (close === open + 1) {
      // Boş çift (``): ikisi de düz metin kalır.
      parts.push({ code: false, value: rest.slice(0, close + 1) });
      rest = rest.slice(close + 1);
      continue;
    }
    if (open > 0) parts.push({ code: false, value: rest.slice(0, open) });
    parts.push({ code: true, value: rest.slice(open + 1, close) });
    rest = rest.slice(close + 1);
  }
  return parts;
}
