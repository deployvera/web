/**
 * API verisi href'e yazılmadan önce protokolü daraltılır. React metni zaten
 * escape eder; bu kontrol `javascript:`/`data:` gibi çalıştırılabilir URL
 * şemalarının tıklanabilir bağlantıya dönüşmesini ayrıca engeller.
 */
export function safeExternalUrl(value: string | null | undefined, assumeHttps = false) {
  const input = String(value || "").trim();
  if (!input || input.length > 2048 || /[\u0000-\u001f\u007f]/.test(input)) return null;
  try {
    const url = new URL(assumeHttps && !/^[a-z][a-z0-9+.-]*:/i.test(input) ? `https://${input}` : input);
    if (!new Set(["http:", "https:"]).has(url.protocol) || url.username || url.password) return null;
    return url.toString();
  } catch {
    return null;
  }
}
