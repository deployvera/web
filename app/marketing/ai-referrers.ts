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
