/**
 * Veyra "ask" akışının saf yardımcıları (ağ ve React yok, içe aktarma yok;
 * tests/unit/assistant-stream.test.mjs doğrudan derleyip çalıştırır).
 *
 * Sözleşme: POST /assistant/ask `text/event-stream` döner; her olay `data: {json}` satırıdır ve
 * Veyra'nın kendi olay adlarını taşır. İstemci yalnızca `text_delta`, `tool_start`, `tool_end`,
 * `notice`, `action_proposed`, `error` ve `done` olaylarını tanır; başka her şey yok sayılır.
 * Araç adı/kimliği/proje adı bilerek okunmaz: arayüz yalnızca genel bir "bakıyor" durumu gösterir.
 *
 * `action_proposed` yalnızca bir ÖNERİDİR: Veyra dağıtımı kendisi çalıştırmaz. Arayüz onay kartı
 * gösterir; kullanıcı onaylayınca panel, kendi oturumuyla mevcut dağıtım uç noktasını çağırır.
 * Şekil burada sıkı doğrulanır (uuid, 1..10 proje, metin uzunlukları); uymayan olay atılır.
 */

/** Veyra'nın önerebildiği eylem türleri (şimdilik yalnızca dağıtım). */
export type ProposedActionKind = "deploy";

export type ProposedProject = { id: string; name: string };

export type ProposedActionEvent = {
  id: string;
  kind: ProposedActionKind;
  projects: ProposedProject[];
  reason: string;
  expiresAt: string;
};

export const MAX_PROPOSED_PROJECTS = 10;
export const MAX_PROPOSED_NAME_LENGTH = 120;
export const MAX_PROPOSED_REASON_LENGTH = 300;

/** Tanınan olayların istemci içi biçimi. */
export type VeyraEvent =
  | { type: "text"; text: string }
  | { type: "tool"; active: boolean }
  | { type: "notice"; code: string }
  | { type: "action"; action: ProposedActionEvent }
  | { type: "error"; code: string }
  | { type: "done" };

/** Tek bir olayın ham metni bu sınırı aşarsa akış bozuk sayılır (bellek koruması). */
export const MAX_EVENT_CHARS = 256 * 1024;

const MAX_CODE_LENGTH = 64;
const UUID_SHAPE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** `action_proposed` gövdesini sıkı doğrular; herhangi bir sapmada `null`. */
function toProposedAction(value: unknown): ProposedActionEvent | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const action = value as Record<string, unknown>;
  if (action.kind !== "deploy") return null;
  if (typeof action.id !== "string" || !UUID_SHAPE.test(action.id)) return null;
  if (typeof action.reason !== "string" || action.reason.length > MAX_PROPOSED_REASON_LENGTH) return null;
  if (typeof action.expiresAt !== "string" || action.expiresAt.length > 40 || Number.isNaN(Date.parse(action.expiresAt))) return null;
  if (!Array.isArray(action.projects) || action.projects.length < 1 || action.projects.length > MAX_PROPOSED_PROJECTS) return null;
  const projects: ProposedProject[] = [];
  const seen = new Set<string>();
  for (const item of action.projects) {
    if (!item || typeof item !== "object" || Array.isArray(item)) return null;
    const { id, name } = item as Record<string, unknown>;
    if (typeof id !== "string" || !UUID_SHAPE.test(id)) return null;
    if (typeof name !== "string" || name.trim() === "" || name.length > MAX_PROPOSED_NAME_LENGTH) return null;
    // Aynı proje iki kez gelirse tek sefer dağıtılır.
    const key = id.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    projects.push({ id, name });
  }
  return { id: action.id, kind: "deploy", projects, reason: action.reason, expiresAt: action.expiresAt };
}

/** Ayrıştırılmış JSON değerini tanınan bir olaya çevirir; bilinmeyen/bozuk şekil `null`. */
export function toVeyraEvent(value: unknown): VeyraEvent | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const record = value as Record<string, unknown>;
  switch (record.type) {
    case "text_delta":
      return typeof record.text === "string" && record.text !== "" ? { type: "text", text: record.text } : null;
    case "tool_start":
      return { type: "tool", active: true };
    case "tool_end":
      return { type: "tool", active: false };
    case "notice":
      return typeof record.code === "string" ? { type: "notice", code: record.code.slice(0, MAX_CODE_LENGTH) } : null;
    case "action_proposed": {
      const action = toProposedAction(record.action);
      return action ? { type: "action", action } : null;
    }
    case "error": {
      const code = typeof record.code === "string" ? record.code : typeof record.error === "string" ? record.error : "";
      return { type: "error", code: code.slice(0, MAX_CODE_LENGTH) };
    }
    case "done":
      return { type: "done" };
    default:
      return null;
  }
}

/** Bozuk JSON olayı atlanır; akışın geri kalanı etkilenmez. */
function parseDataPayload(payload: string): VeyraEvent | null {
  try {
    return toVeyraEvent(JSON.parse(payload));
  } catch {
    return null;
  }
}

export type SseParser = {
  /** Yeni bir metin parçası ekler; tamamlanan olayları döndürür. */
  push(chunk: string): VeyraEvent[];
  /** Akış bittiğinde boş satırla kapanmamış son olayı da bırakır. */
  end(): VeyraEvent[];
};

export class VeyraStreamError extends Error {
  constructor() {
    super("veyra_stream_malformed");
    this.name = "VeyraStreamError";
  }
}

/**
 * Durumlu SSE ayrıştırıcı. Parça sınırları herhangi bir yere (satır ortası,
 * `\r\n` arası, çok baytlı karakter ortası TextDecoder tarafında) düşebilir.
 */
export function createSseParser(): SseParser {
  let buffer = "";
  let dataLines: string[] = [];

  const dispatch = (events: VeyraEvent[]) => {
    if (dataLines.length === 0) return;
    const event = parseDataPayload(dataLines.join("\n"));
    dataLines = [];
    if (event) events.push(event);
  };

  const handleLine = (line: string, events: VeyraEvent[]) => {
    if (line === "") return dispatch(events);
    if (line.startsWith(":")) return; // yorum/ping
    const colon = line.indexOf(":");
    const field = colon === -1 ? line : line.slice(0, colon);
    if (field !== "data") return; // event:, id:, retry: yok sayılır
    let value = colon === -1 ? "" : line.slice(colon + 1);
    if (value.startsWith(" ")) value = value.slice(1);
    dataLines.push(value);
  };

  const drain = (final: boolean): VeyraEvent[] => {
    const events: VeyraEvent[] = [];
    // Satır sonu \r\n, \n ya da \r olabilir. Parça sonundaki tek \r, sonraki parçadaki \n ile
    // birleşebileceği için final değilse tamponda bekletilir.
    let held = "";
    let source = buffer;
    if (!final && source.endsWith("\r")) {
      held = "\r";
      source = source.slice(0, -1);
    }
    const lines = source.replace(/\r\n?/g, "\n").split("\n");
    const rest = lines.pop() ?? "";
    for (const line of lines) handleLine(line, events);
    buffer = rest + held;
    if (final) {
      if (buffer !== "") handleLine(buffer, events);
      buffer = "";
      dispatch(events);
    }
    return events;
  };

  return {
    push(chunk) {
      buffer += chunk;
      const events = drain(false);
      if (buffer.length + dataLines.reduce((sum, line) => sum + line.length, 0) > MAX_EVENT_CHARS) {
        buffer = "";
        dataLines = [];
        throw new VeyraStreamError();
      }
      return events;
    },
    end() {
      return drain(true);
    },
  };
}

export type StreamOutcome = { completed: boolean };

/**
 * Yanıt gövdesini okuyup olayları sırayla `onEvent`e verir. `done` gelince bağlantıyı bırakır.
 * İptal (AbortError) olduğu gibi çağırana yayılır.
 */
export async function readVeyraStream(
  body: ReadableStream<Uint8Array>,
  onEvent: (event: VeyraEvent) => void,
): Promise<StreamOutcome> {
  const reader = body.getReader();
  const decoder = new TextDecoder("utf-8");
  const parser = createSseParser();
  let completed = false;

  const deliver = (events: VeyraEvent[]) => {
    for (const event of events) {
      onEvent(event);
      if (event.type === "done") completed = true;
      if (completed) return;
    }
  };

  try {
    while (!completed) {
      const { value, done } = await reader.read();
      if (done) {
        deliver(parser.push(decoder.decode()));
        if (!completed) deliver(parser.end());
        break;
      }
      deliver(parser.push(decoder.decode(value, { stream: true })));
    }
  } finally {
    // Kapanmış akışta iptal zararsızdır; açık akışta bağlantıyı bırakır.
    await reader.cancel().catch(() => undefined);
  }
  return { completed };
}

// ----------------------------------------------------------------- hatalar ---

/** Kullanıcıya gösterilecek hata sınıfları; metinleri clientarea/veyra/copy.ts taşır. */
export type VeyraErrorKind =
  | "disabled"
  | "rateLimited"
  | "busy"
  | "unavailable"
  | "network"
  | "forbidden"
  | "session"
  | "tooLong"
  | "truncated"
  | "interrupted"
  | "generic";

export class VeyraAskError extends Error {
  readonly kind: VeyraErrorKind;
  readonly retryAfterSeconds?: number;

  constructor(kind: VeyraErrorKind, retryAfterSeconds?: number) {
    super(`veyra_${kind}`);
    this.name = "VeyraAskError";
    this.kind = kind;
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

/** Sunucu/Veyra hata kodundan (akış içi `error` olayı ya da HTTP gövdesindeki `error`) sınıf. */
export function errorKindFromCode(code: string | undefined): VeyraErrorKind {
  // host-api genel hız sınırı `RATE_LIMITED` (büyük harf), Veyra çekirdeği `rate_limited` yazar.
  switch (code?.toLowerCase()) {
    case "veyra_disabled":
      return "disabled";
    case "veyra_unavailable":
    case "llm_unavailable":
    case "llm_auth":
      return "unavailable";
    case "rate_limited":
    case "llm_rate_limited":
      return "rateLimited";
    case "busy":
    case "conversation_busy":
      return "busy";
    case "message_too_long":
    case "empty_message":
      return "tooLong";
    case "response_truncated":
      return "truncated";
    default:
      return "generic";
  }
}

/** HTTP durumu (ve varsa gövde kodu) için sınıf. Kod, duruma göre önceliklidir. */
export function errorKindFromHttp(status: number, code?: string): VeyraErrorKind {
  const fromCode = errorKindFromCode(code);
  if (fromCode !== "generic") return fromCode;
  if (status === 429) return "rateLimited";
  if (status === 409) return "busy";
  if (status === 401) return "session";
  if (status === 403) return "forbidden";
  if (status === 413) return "tooLong";
  if (status === 502 || status === 503 || status === 504) return "unavailable";
  return "generic";
}

/** `Retry-After` başlığı saniye (tam sayı) olabilir; HTTP tarihi ve saçma değerler yok sayılır. */
export function parseRetryAfter(header: string | null | undefined): number | undefined {
  if (!header || !/^\d{1,6}$/.test(header.trim())) return undefined;
  const seconds = Number(header.trim());
  return seconds > 0 ? seconds : undefined;
}

/**
 * Bekleme süresi: önce `Retry-After` başlığı, yoksa gövdedeki `retryAfterSeconds` (host-api'nin 429
 * gövdesi). Başlık, API `Access-Control-Expose-Headers` vermedikçe farklı kökenli sayfaya görünmez.
 */
export function retryAfterSeconds(header: string | null | undefined, bodyValue: unknown): number | undefined {
  const fromHeader = parseRetryAfter(header);
  if (fromHeader !== undefined) return fromHeader;
  return typeof bodyValue === "number" && Number.isInteger(bodyValue) ? parseRetryAfter(String(bodyValue)) : undefined;
}
