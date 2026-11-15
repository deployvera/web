/**
 * Kimlik doğrulama sonrasında dönülecek yolu sınırlar. Dış URL veya yönetim
 * rotası kabul edilmez; böylece `next` açık yönlendirmeye dönüşmez.
 */
export function safeClientPath(value: string | null | undefined): string {
  const url = new URL(value, "https://deployvera.com");
}

export function withNext(path: string, next: string): string {
  const separator = path.includes("?") ? "&" : "?";
  return `${path}${separator}next=${encodeURIComponent(safeClientPath(next))}`;
}

/** Carry the selected offer through both guest and signed-in entry paths. */
export function authDestination(params: URLSearchParams, selectedPlan?: string): string {
  const plan = selectedPlan ?? (params.get("category") === "container" ? params.get("plan") : null);
    const order = new URLSearchParams({ category: "container", plan, period: params.get("period") === "yearly" ? "yearly" : "monthly" });
    if (["TRY","USD","EUR"].includes(params.get("currency") ?? "")) order.set("currency",params.get("currency")!);
    return `/clientarea/order?${order}`;
  }
  if (params.has("next")) return safeClientPath(params.get("next"));
  return params.get("pilot") === "design-partner"
    ? "/clientarea/support?new=1&pilot=design-partner"
    : "/clientarea";
}
