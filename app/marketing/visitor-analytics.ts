// `recordPageVisit` ile aynı sınıftadır. Panel, yönetim, giriş ve onay
// sayfaları hiç gönderilmez; sorgu ve hash parçaları (ör. sıfırlama kodu)
// betiğe `data-exclude-*` ile hiç verilmez.

export const UMAMI_ORIGIN = "https://dv-analitik.apps.deployvera.com";
export const UMAMI_SCRIPT_URL = `${UMAMI_ORIGIN}/v.js`;
export const UMAMI_WEBSITE_ID = "9d38f6ae-c89c-460f-a942-8f694179256d";
const TRACKED_DOMAIN = "deployvera.com";
const BEFORE_SEND_HOOK = "__deployveraUmamiBeforeSend";

// React Router yolları büyük/küçük harf ayırmadan eşler; karşılaştırma küçük harfle yapılır.
const PRIVATE_PREFIXES = [
  "/clientarea", "/tiramisu", "/login", "/register", "/verify-otp", "/forgot-password",
  "/reset-password", "/unsubscribe", "/newsletter/confirm", "/oauth", "/approve", "/api",
] as const;

export function isPublicPath(pathname: string): boolean {
  const path = pathname.toLowerCase();
  return !PRIVATE_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`));
}

type UmamiPayload = { url?: string } & Record<string, unknown>;

/** Umami `data-before-send` kancası: özel sayfaları (veya çözülemeyen adresleri) göndermez. */
export function umamiBeforeSend(_type: string, payload: UmamiPayload): UmamiPayload | null {
  const url = payload.url ?? "";
  if (!/^(\/|https?:\/\/)/i.test(url)) return null;
  try {
    return isPublicPath(new URL(url, "https://deployvera.com").pathname) ? payload : null;
  } catch {
    return null;
  }
}

type ScriptLike = { setAttribute(name: string, value: string): void };
type DocumentLike = {
  createElement(tag: "script"): ScriptLike;
  querySelector(selector: string): unknown;
  head: { appendChild(node: ScriptLike): unknown };
};

export function loadVisitorAnalytics(
  doc: DocumentLike = document as unknown as DocumentLike,
  win: Record<string, unknown> = window as unknown as Record<string, unknown>,
): void {
  win[BEFORE_SEND_HOOK] = umamiBeforeSend;
    src: UMAMI_SCRIPT_URL,
    defer: "",
    "data-website-id": UMAMI_WEBSITE_ID,
    "data-domains": TRACKED_DOMAIN,
    "data-exclude-search": "true",
    "data-exclude-hash": "true",
    "data-before-send": BEFORE_SEND_HOOK,
}
