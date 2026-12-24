const MAX_DISPLAY_CHARS = 500_000;

// Sonlanmamış ya da yarım diziler de yakalanır; her dal doğrusal zamanlıdır.
const ESCAPES = /\u001B(?:[\]P^_][^\u0007\u001B\n]*(?:\u0007|\u001B\\)?|\[[0-?]*[ -/]*[@-~]?|[ -/]*[0-~])?/g;
const SGR_ONLY = /^\u001B\[[0-9;:]*m$/;

function cleanControls(value: string, keepColors: boolean) {
  return value
    .replace(ESCAPES, (sequence) => (keepColors && SGR_ONLY.test(sequence) ? sequence : ""))
    .replace(/[\u061C\u200E\u200F\u202A-\u202E\u2066-\u2069]/g, "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001A\u001C-\u001F\u007F]/g, "\uFFFD");
}

/**
 * Terminal kaçışlarını ve metin yönünü gizlice değiştiren karakterleri temizler;
 * yeni satır ve sekme okunabilirlik için korunur. Kopyalanan ve indirilen metin budur.
 */
export function stripLogControls(value: string) {
  return cleanControls(value, false);
}

/**
 * Ekran metni: yalnız renk (SGR) dizileri kalır, `log-format.ts` onları yorumlar.
 * Dev çıktı sekmeyi kilitlemesin diye sondan kırpılır.
 */
export function sanitizeLogForDisplay(value: string) {
  const normalized = cleanControls(value, true);
  if (normalized.length <= MAX_DISPLAY_CHARS) return normalized;
  return `[... ${normalized.length - MAX_DISPLAY_CHARS} karakter görüntüleme için atlandı ...]\n${normalized.slice(-MAX_DISPLAY_CHARS)}`;
}
