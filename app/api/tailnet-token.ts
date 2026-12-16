/**
 * Tailnet girişi (jeton `amr=tailscale`): sunucu bu oturumda kilit ve yeniden doğrulama istemez,
 * panel de şifre penceresi açmamalı. Yalnız arayüz kararı; asıl denetim API'de.
 */
export function isTailnetToken(token: string | null | undefined): boolean {
  if (!token) return false;
  try {
    const payload = JSON.parse(atob(token.split(".")[0].replace(/-/g, "+").replace(/_/g, "/")));
    return payload?.amr === "tailscale";
  } catch {
    return false;
  }
}
