import { PRICING_CURRENCIES, pricingMarkdown } from "../catalog/pricing-markdown";
import { loadPlanCatalog } from "../catalog/plans.server";
import type { BillingCurrency } from "../data/currency";
import { NOINDEX, publicationFor } from "./publication.server";

export async function loader({ request }: { request: Request }) {
  if (publicationFor(new URL(request.url)).noindex) return new Response("Not found", { status: 404, headers: { "X-Robots-Tag": NOINDEX } });
  const loaded = await Promise.all(PRICING_CURRENCIES.map(async (currency) => [currency, (await loadPlanCatalog({ category: "container", currency }))?.plans ?? null] as const));
  const text = pricingMarkdown(Object.fromEntries(loaded) as Record<BillingCurrency, never>, new Date().toISOString().slice(0, 10));
  // Never serve invented or stale amounts: the catalog is the only source.
  if (!text) return new Response("Pricing catalog temporarily unavailable.\n", { status: 503, headers: { "Retry-After": "60", "Cache-Control": "no-store", "Content-Type": "text/plain; charset=utf-8" } });
  return new Response(text, { headers: { "Content-Type": "text/markdown; charset=utf-8", "Cache-Control": "public, max-age=300", "X-Content-Type-Options": "nosniff" } });
}
