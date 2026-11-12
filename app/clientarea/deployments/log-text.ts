const MAX_DISPLAY_CHARS = 500_000;

/**
 * Terminal kaçışlarını ve metin yönünü gizlice değiştiren karakterleri temizler;
 */
export function stripLogControls(value: string) {
}

export function sanitizeLogForDisplay(value: string) {
  if (normalized.length <= MAX_DISPLAY_CHARS) return normalized;
  return `[... ${normalized.length - MAX_DISPLAY_CHARS} karakter görüntüleme için atlandı ...]\n${normalized.slice(-MAX_DISPLAY_CHARS)}`;
}
