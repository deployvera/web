// Yapay zekâ asistanlarından gelen ziyaretler (ChatGPT, Claude, Meta AI, Grok…). Tek liste iki yerde kullanılır:
// yönlendiren alan adından kaynak üretirken (analytics.tsx) ve yönetim panelinde kaynağı etiketlerken (SourceBadge).
// Etiketleme, bu liste eklenmeden önce ham alan adıyla kaydedilmiş değerleri de (ör. "l.meta.ai") tanır.
// API tarafındaki kanal kovası aynı alan adlarını kullanır: db/205_analytics_ai_assistant_channel.sql.

type AiAssistantSource = { source: string; label: string; hosts: readonly string[] };

export const AI_ASSISTANT_SOURCES: readonly AiAssistantSource[] = [
  { source: "chatgpt", label: "ChatGPT", hosts: ["chatgpt.com", "chat.openai.com"] },
  { source: "claude", label: "Claude", hosts: ["claude.ai"] },
  { source: "perplexity", label: "Perplexity", hosts: ["perplexity.ai"] },
  // l.meta.ai: Meta AI'nin dış bağlantı yönlendiricisi.
  { source: "meta-ai", label: "Meta AI", hosts: ["meta.ai"] },
  { source: "grok", label: "Grok", hosts: ["grok.com", "x.ai"] },
  { source: "gemini", label: "Gemini", hosts: ["gemini.google.com"] },
  { source: "copilot", label: "Copilot", hosts: ["copilot.microsoft.com"] },
  { source: "deepseek", label: "DeepSeek", hosts: ["chat.deepseek.com"] },
];

const matchesHost = (value: string, host: string) => value === host || value.endsWith(`.${host}`);

/** Alan adı ya da kayıtlı kaynak değeri bir yapay zekâ asistanına aitse kaynak kodunu ve görünen adını döner. */
export function aiAssistantFor(value: string | null | undefined): { source: string; label: string } | null {
  const normalized = String(value ?? "").trim().toLowerCase();
  if (!normalized) return null;
  const found = AI_ASSISTANT_SOURCES.find(
    (entry) => entry.source === normalized || entry.hosts.some((host) => matchesHost(normalized, host)),
  );
  return found ? { source: found.source, label: found.label } : null;
}

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Kayıtta "Diğer" seçilip serbest metinle yazılan kaynaktaki (ör. "Claude", "claude'dan buldum") yapay zekâ asistanını bulur.
 * Yalnız ayrı kelime olarak yazılan ad sayılır ("claudette" Claude değildir).
 */
export function aiAssistantInText(text: string | null | undefined): { source: string; label: string } | null {
  const normalized = String(text ?? "").trim().toLowerCase();
  if (!normalized) return null;
  const direct = aiAssistantFor(normalized);
  if (direct) return direct;
  const found = AI_ASSISTANT_SOURCES.find((entry) =>
    [entry.source, entry.label.toLowerCase()].some((name) => new RegExp(`(^|[^a-z0-9])${escapeRegExp(name)}([^a-z0-9]|$)`).test(normalized)),
  );
  return found ? { source: found.source, label: found.label } : null;
}

export type SelfReportedSource = { kind: "assistant" | "note"; label: string };

/**
 * Kayıt formunda "Diğer" seçilip adı yazılan kaynak: ortam `self_reported`, kaynak `other`, ad kampanya alanında durur.
 * Bir yapay zekâ asistanıysa onun adıyla, değilse yazılan metinle gösterilir; başka durumda null (rozet olduğu gibi kalır).
 */
export function selfReportedSource(source: string | null | undefined, medium: string | null | undefined, campaign: string | null | undefined): SelfReportedSource | null {
  if (String(medium ?? "").trim().toLowerCase() !== "self_reported") return null;
  if (String(source ?? "").trim().toLowerCase() !== "other") return null;
  const note = String(campaign ?? "").trim();
  if (!note) return null;
  const assistant = aiAssistantInText(note);
  return assistant ? { kind: "assistant", label: assistant.label } : { kind: "note", label: `Diğer: ${note.slice(0, 40)}` };
}
