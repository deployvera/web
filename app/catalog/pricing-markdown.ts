import type { ApiPlan } from "../api/client";
import type { BillingCurrency } from "../data/currency";
import { planPrice } from "../data/offer-copy.ts";

export const PRICING_CURRENCIES: readonly BillingCurrency[] = ["USD", "EUR", "TRY"];

const money = (value: number, currency: BillingCurrency) => `${value.toFixed(2)} ${currency}`;

const limits = (plan: ApiPlan) =>
  [
    plan.cpu_limit ? `${plan.cpu_limit} vCPU` : null,
    plan.memory_mb != null ? `${plan.memory_mb} MB RAM` : null,
    plan.disk_gb != null ? `${plan.disk_gb} GB SSD` : null,
    `${plan.app_quota} application${plan.app_quota === 1 ? "" : "s"}`,
  ].filter(Boolean).join(", ");

/** Builds /pricing.md from API plans only; no amount is written here. Returns null when any currency has no plans. */
export function pricingMarkdown(byCurrency: Record<BillingCurrency, ApiPlan[] | null>, generated: string): string | null {
  const catalogs = PRICING_CURRENCIES.map((currency) => ({ currency, plans: byCurrency[currency]?.filter((plan) => plan.active && plan.kind === "CONTAINER") ?? [] }));
  if (catalogs.some(({ plans }) => plans.length === 0)) return null;
  const reference = catalogs[0].plans;
  const rows = reference.map((plan) => {
    const prices = catalogs.map(({ currency, plans }) => {
      const same = plans.find((candidate) => candidate.id === plan.id);
      if (!same) return `${currency}: n/a`;
      const monthly = planPrice(same, "monthly").total;
      const yearly = planPrice(same, "yearly").total;
      return Number(same.monthly_price) === 0 && Number(same.yearly_price) === 0
        ? `${currency}: free`
        : `${currency}: ${money(monthly, currency)} / month, ${money(yearly, currency)} / year`;
    });
    return `## ${plan.name.en}\n\n- Limits: ${limits(plan)}\n${prices.map((line) => `- ${line}`).join("\n")}\n`;
  });
  return `# DeployVera pricing

Generated: ${generated} from the live plan catalog (https://api.deployvera.com/api/plans). If this file and the catalog disagree, the catalog wins.

Prices are fixed per plan, not metered by usage. Paid plans auto-renew until cancelled; yearly plans are billed once per year and also auto-renew until cancelled. Prices include VAT and applicable taxes where shown at checkout.

${rows.join("\n")}
Details: https://deployvera.com/docker
`;
}
