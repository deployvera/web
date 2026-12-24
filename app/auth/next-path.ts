/** Open-source programme application: a SALES ticket prefilled by clientarea/support/oss-application.ts. */
export const OSS_APPLY_PATH = "/clientarea/support?new=1&department=SALES&program=open-source";

/**
 * Ajan OAuth onay ekranı (`/oauth/authorize`, sorgu dizisi korunur) ve işlem
 * onay sayfası (`/approve/apr_…`): giriş sonrası dönülebilecek, panel dışındaki
 * tek iki iç yol. Başka hiçbir şey kabul edilmez.
 */
const AGENT_PATH = /^\/(?:oauth\/authorize|approve\/apr_[A-Za-z0-9_-]{1,80})$/;

/**
 * Kimlik doğrulama sonrasında dönülecek yolu sınırlar. Dış URL veya yönetim
 * rotası kabul edilmez; böylece `next` açık yönlendirmeye dönüşmez.
 */
export function safeClientPath(value: string | null | undefined): string {
  if (!value || value.includes("\\") || /[\u0000-\u001f]/.test(value)) return "/clientarea";
  if (!/^\/(?:clientarea|oauth\/authorize|approve\/)(?:[/?#]|$|apr_)/.test(value)) return "/clientarea";
  const url = new URL(value, "https://deployvera.com");
  if (url.origin !== "https://deployvera.com") return "/clientarea";
  if (/^\/clientarea(?:\/|$)/.test(url.pathname)) return `${url.pathname}${url.search}${url.hash}`;
  // Ajan yolları ham değerle de birebir eşleşmeli (kodlanmış `..` vb. sızmasın).
  if (AGENT_PATH.test(url.pathname) && value.split(/[?#]/, 1)[0] === url.pathname) {
    return `${url.pathname}${url.search}${url.hash}`;
  }
  return "/clientarea";
}

export function withNext(path: string, next: string): string {
  const separator = path.includes("?") ? "&" : "?";
  return `${path}${separator}next=${encodeURIComponent(safeClientPath(next))}`;
}

/** Plan ids the order page can pre-select; anything else falls back to the panel. */
export const ORDERABLE_PLAN_IDS = ["container-free", "container-basic", "container-standard", "container-pro"] as const;

/** Carry the selected offer through both guest and signed-in entry paths. */
export function authDestination(params: URLSearchParams, selectedPlan?: string): string {
  const plan = selectedPlan ?? (params.get("category") === "container" ? params.get("plan") : null);
  if (plan && (ORDERABLE_PLAN_IDS as readonly string[]).includes(plan)) {
    const order = new URLSearchParams({ category: "container", plan, period: params.get("period") === "yearly" ? "yearly" : "monthly" });
    if (["TRY","USD","EUR"].includes(params.get("currency") ?? "")) order.set("currency",params.get("currency")!);
    const discount = params.get("discount");
    if (discount && /^[A-Za-z0-9_-]{3,40}$/.test(discount)) order.set("discount", discount);
    return `/clientarea/order?${order}`;
  }
  if (params.has("next")) return safeClientPath(params.get("next"));
  if (params.get("program") === "open-source") return OSS_APPLY_PATH;
  return params.get("pilot") === "design-partner"
    ? "/clientarea/support?new=1&pilot=design-partner"
    : "/clientarea";
}

/**
 * `returnTo` target for a page that sends the customer somewhere else first (for example the profile form
 * before a trial starts). Same allow-list as `next`; null when absent or not a panel path, so a crafted
 * link cannot redirect off-site.
 */
export function returnToPath(params: URLSearchParams): string | null {
  const value = params.get("returnTo");
  if (!value) return null;
  const path = safeClientPath(value);
  return path === "/clientarea" && value !== "/clientarea" ? null : path;
}
