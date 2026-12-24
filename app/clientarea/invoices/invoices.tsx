import { Link, useSearchParams } from "react-router";
import { AlertTriangle, CheckCircle2, Clock, FileText, Receipt } from "lucide-react";
import type { Route } from "./+types/invoices";
import { langFromMatches, metaFor } from "../../i18n/meta";
import { api, type ApiInvoice } from "../../api/client";
import { useApi } from "../../api/use-api";
import { formatPrice } from "../../data/plans";
import { DateText } from "../../components/datetime";
import { usePreferences } from "../../i18n/context";
import {
  Card,
  PageHeader,
  StatusBadge,
  AsyncSection,
  EmptyState,
  MetricCard,
  RefreshButton,
} from "../ui";
import { badgeStatus, money } from "./format";
import { useHarman } from "../harman/harman-mode";
import { activeService } from "../harman/harman-shell";
import { HarmanInvoiceRows, HarmanPlanCard, useBillingHeading } from "../harman/billing";
import { hc } from "../harman/copy";

export function meta({ matches }: Route.MetaArgs) {
  return metaFor("invoices", langFromMatches(matches));
}

const HEADINGS = [
  "pa.colInvoiceNo",
  "pa.colItems",
  "pa.colIssued",
  "pa.colDue",
  "pa.colAmount",
  "pa.colStatus",
  "",
] as const;

type InvoiceFilter = "all" | "unpaid" | "due-soon" | "overdue" | "paid";
const INVOICE_FILTERS = new Set<InvoiceFilter>(["all", "unpaid", "due-soon", "overdue", "paid"]);

function invoiceFilterFrom(value: string | null): InvoiceFilter {
  return value && INVOICE_FILTERS.has(value as InvoiceFilter) ? value as InvoiceFilter : "all";
}

const COPY = {
  summary: { tr: "Fatura özeti ve filtreler", en: "Invoice summary and filters", de: "Rechnungsübersicht und Filter", fr: "Résumé et filtres des factures", zh: "账单概览与筛选" },
};

export default function Invoices() {
  const { t, lang, pick } = usePreferences();
  const [searchParams] = useSearchParams();
  const filter = invoiceFilterFrom(searchParams.get("status"));
  const state = useApi(() => api.invoices().then((r) => r.invoices), []);
  const harman = useHarman();
  const services = useApi(() => (harman ? api.services().then((r) => r.services) : Promise.resolve([])), [harman]);
  const service = harman ? activeService(services.data ?? undefined) : undefined;
  const heading = useBillingHeading(service);

  const invoices = state.data ?? [];
  const unpaid = invoices.filter((invoice) => invoice.status === "UNPAID");
  const paid = invoices.filter((invoice) => invoice.status === "PAID");
  const overdue = unpaid.filter((invoice) => new Date(invoice.due_at).getTime() < Date.now());
  const dueSoon = unpaid.filter((invoice) => {
    const remaining = new Date(invoice.due_at).getTime() - Date.now();
    return remaining >= 0 && remaining <= 7 * 86_400_000;
  });
  const visibleInvoices = invoices.filter((invoice) => {
    if (filter === "unpaid") return invoice.status === "UNPAID";
    if (filter === "paid") return invoice.status === "PAID";
    if (filter === "overdue") return overdue.some((item) => item.id === invoice.id);
    if (filter === "due-soon") return dueSoon.some((item) => item.id === invoice.id);
    return true;
  });
  const unpaidTotal = ["TRY", "USD"]
    .map((currency) => ({ currency, total: unpaid.filter((item) => item.currency === currency).reduce((sum, item) => sum + money(item.total), 0) }))
    .filter((item) => item.total > 0)
    .map((item) => formatPrice(item.total, lang, item.currency))
    .join(" · ");

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow={harman ? pick(hc.billingEyebrow) : undefined}
        title={heading?.title ?? t("pa.invoicesTitle")}
        description={heading?.lead ?? t("pa.invoicesLead")}
        action={<RefreshButton onRefresh={state.reload} lastLoadedAt={state.lastLoadedAt} />}
      />

      {service && <HarmanPlanCard service={service} />}

      <details className="calm-section" open={filter !== "all" || (!harman && unpaid.length > 0)}>
      <summary>{pick(COPY.summary)}</summary>
      <div data-tour="invoices-summary" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Link to="/clientarea/invoices" className={`rounded-2xl transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${filter === "all" ? "ring-1 ring-accent" : ""}`}>
          <MetricCard
          icon={FileText}
          label={t("pa.metricTotalInvoices")}
          value={state.data ? invoices.length : "—"}
          tone="blue"
          />
        </Link>
        <Link to="/clientarea/invoices?status=due-soon" className={`rounded-2xl transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${filter === "due-soon" ? "ring-1 ring-accent" : ""}`}>
          <MetricCard
          icon={Clock}
          label={t("pa.metricDueSoon")}
          value={state.data ? dueSoon.length : "—"}
          tone="amber"
          />
        </Link>
        <Link to="/clientarea/invoices?status=overdue" className={`rounded-2xl transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${filter === "overdue" ? "ring-1 ring-accent" : ""}`}>
          <MetricCard
          icon={AlertTriangle}
          label={t("pa.metricOverdueInvoices")}
          value={state.data ? overdue.length : "—"}
          tone="red"
          />
        </Link>
        <Link to="/clientarea/invoices?status=paid" className={`rounded-2xl transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${filter === "paid" ? "ring-1 ring-accent" : ""}`}>
          <MetricCard
          icon={CheckCircle2}
          label={t("pa.metricPaidInvoices")}
          value={state.data ? paid.length : "—"}
          tone="emerald"
          />
        </Link>
      </div>
      </details>

      {/*
        Ödenmemiş fatura varsa en üstte toplu bir uyarı; "şimdi öde" en eski
        açık faturaya gidiyor çünkü vadesi en yakın olan odur.
      */}
      {unpaid.length > 0 && (
        <div className="flex flex-col gap-3 panel-alert-amber rounded-2xl border p-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-fg">
            {t("pa.pendingPayment")}{" "}
            <span className="font-medium text-fg">{unpaidTotal}</span>
          </p>
          <Link
            to={`/clientarea/invoices/${unpaid[unpaid.length - 1].id}/pay`}
            className="nv-btn nv-btn-primary shrink-0"
          >
            {t("pa.payNow")}
          </Link>
        </div>
      )}

      <AsyncSection
        state={state}
        empty={{
          when: (list: ApiInvoice[]) => list.length === 0,
          render: (
            <EmptyState
              icon={<Receipt size={26} />}
              title={t("iv.empty")}
              description={t("iv.emptyLead")}
              action={
                <Link
                  to="/clientarea/order"
                  className="nv-btn nv-btn-primary "
                >
                  {t("sv.orderTitle")}
                </Link>
              }
            />
          ),
        }}
      >
        {() => visibleInvoices.length === 0 ? (
          <EmptyState icon={<Receipt size={26} />} title={t("iv.empty")} description={t("iv.emptyLead")} />
        ) : harman ? (
          <HarmanInvoiceRows invoices={visibleInvoices} />
        ) : (
          <Card data-tour="invoices-list" className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px]">
                <caption className="sr-only">{t("pa.invoicesCaption")}</caption>
                <thead>
                  <tr className="border-b border-panel-border">
                    {HEADINGS.map((heading, index) => (
                      <th
                        key={heading || `spacer-${index}`}
                        scope="col"
                        className={`px-3 py-3.5 text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-panel-muted sm:px-5 ${index === 1 || index === 2 ? "max-sm:hidden" : ""}`}
                      >
                        {heading ? t(heading) : ""}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {visibleInvoices.map((invoice) => (
                    <tr
                      key={invoice.id}
                      className="border-b border-panel-border transition-colors last:border-0 hover:bg-panel-hover/40"
                    >
                      <th scope="row" className="px-5 py-4 text-left font-medium">
                        <Link
                          to={`/clientarea/invoices/${invoice.id}`}
                          className="font-mono text-fg transition-colors hover:text-accent"
                        >
                          {invoice.number}
                        </Link>
                      </th>
                      <td className="px-3 py-4 text-sm text-panel-muted max-sm:hidden sm:px-5">
                        {invoice.description ?? invoice.service_label ?? "—"}
                      </td>
                      <td className="px-3 py-4 text-sm text-panel-muted max-sm:hidden sm:px-5">
                        <DateText value={invoice.issued_at} />
                      </td>
                      <td className="px-5 py-4 text-sm text-panel-muted">
                        <DateText value={invoice.due_at} withTime />
                      </td>
                      <td className="px-5 py-4 text-sm text-fg">
                        {formatPrice(money(invoice.total), lang, invoice.currency)}
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge status={badgeStatus(invoice.status)} />
                      </td>
                      <td className="w-px whitespace-nowrap px-5 py-4 text-right">
                        {invoice.status === "UNPAID" ? (
                          <Link
                            to={`/clientarea/invoices/${invoice.id}/pay`}
                            className="nv-btn nv-btn-ghost panel-btn-sm inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap"
                          >
                            {t("iv.pay")}
                          </Link>
                        ) : (
                          <Link
                            to={`/clientarea/invoices/${invoice.id}`}
                            className="inline-flex min-h-9 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-panel-border px-4 py-1.5 text-xs text-fg transition-colors hover:bg-panel-hover"
                          >
                            {t("iv.detail")}
                          </Link>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </AsyncSection>
    </div>
  );
}
