import { Link } from "react-router";
import type { ApiInvoice, ApiService } from "../../api/client";
import { usePreferences } from "../../i18n/context";
import { formatDate } from "../../i18n/datetime";
import { formatPrice } from "../../data/plans";
import { FREE_PLAN_ID } from "../../data/free-plan";
import { money } from "../invoices/format";
import { fill, hc } from "./copy";
import { planFoot, planName } from "./harman-shell";

const TONE: Record<ApiInvoice["status"], string> = { UNPAID: "busy", PAID: "ok", REFUNDED: "off", CANCELLED: "off" };

/** Plan name as the heading, price/next payment as the lead (all from the API). */
export function useBillingHeading(service: ApiService | undefined) {
  const { pick, lang } = usePreferences();
  if (!service) return null;
  return { title: planName(service, pick), lead: planFoot(service, pick, lang) };
}

/** Plan card: price per cycle and project slots used; the full plan list stays on /clientarea/order. */
export function HarmanPlanCard({ service }: { service: ApiService }) {
  const { pick, lang } = usePreferences();
  const slots = Math.max(1, service.app_quota);
  const used = Number(service.deployment_count) || 0;
  const price = Number(service.unit_price);
  const paid = service.plan_id !== FREE_PLAN_ID && Number.isFinite(price) && price > 0;
  const resources = [service.cpu_limit && `${service.cpu_limit} vCPU`, service.memory_mb && `${Math.round(service.memory_mb / 1024)} GB RAM`, service.disk_gb && `${service.disk_gb} GB disk`].filter(Boolean).join(" · ");
  return (
    <section className="panel-glass-card dv-card hm-set hm-plancard">
      <div className="hm-plancard-head">
        <b>{planName(service, pick)}</b>
        {paid && <span className="hm-price">{formatPrice(price, lang, service.currency)}<small>{fill(pick(hc.perCycle), { cycle: pick(service.billing_cycle === "YEARLY" ? hc.yearShort : hc.monthShort) })}</small></span>}
      </div>
      {resources && <p className="hm-muted">{resources}</p>}
      <div className="hm-usage">
        <span>{pick(hc.projects)}</span><span>{used} / {slots}</span>
        <span className="hm-bar" aria-hidden="true"><i style={{ width: `${Math.min(100, Math.round((used / slots) * 100))}%` }} /></span>
      </div>
      <Link to="/clientarea/order" className="hm-btn hm-btn--sm">{pick(hc.changePlan)}</Link>
    </section>
  );
}

/** Invoice list in the terminal window; detail and payment keep their existing routes. */
export function HarmanInvoiceRows({ invoices }: { invoices: ApiInvoice[] }) {
  const { pick, lang, t } = usePreferences();
  return (
    <section className="hm-win hm-dark" aria-label={pick(hc.billingShort)}>
      <div className="hm-tb" aria-hidden="true"><i /><i /><i /><span className="hm-mono">{pick(hc.invoicesLog)}</span><span className="hm-mono hm-tb-end">{fill(pick(hc.invoiceCount), { n: invoices.length })}</span></div>
      <ul className="hm-rows">
        {invoices.map((invoice) => (
          <li key={invoice.id} className="hm-inv">
            <span className="hm-inv-main">
              <Link to={`/clientarea/invoices/${invoice.id}`} className="hm-mono hm-inv-date">{formatDate(invoice.issued_at, lang)}</Link>
              <small>{[invoice.description ?? invoice.service_label, invoice.number].filter(Boolean).join(" · ")}</small>
              <span className="hm-st" data-s={TONE[invoice.status] ?? "off"}>{pick(hc.invStatus[invoice.status] ?? hc.invStatus.CANCELLED)}</span>
            </span>
            <b className="hm-inv-amount">{formatPrice(money(invoice.total), lang, invoice.currency)}</b>
            {invoice.status === "UNPAID"
              ? <Link to={`/clientarea/invoices/${invoice.id}/pay`} className="hm-btn hm-btn--pri hm-btn--sm">{t("iv.pay")}</Link>
              : <Link to={`/clientarea/invoices/${invoice.id}`} className="hm-btn hm-btn--sm">{t("iv.detail")}</Link>}
          </li>
        ))}
      </ul>
    </section>
  );
}
