import { Link, useParams } from "react-router";
import { ArrowLeft, CreditCard } from "lucide-react";
import type { Route } from "./+types/invoice-detail";
import { langFromMatches, metaFor } from "../../i18n/meta";
import { api, type ApiInvoiceDetail } from "../../api/client";
import { useApi } from "../../api/use-api";
import { useAuth } from "../../api/auth";
import { formatPrice } from "../../data/plans";
import { DateText } from "../../components/datetime";
import { usePreferences } from "../../i18n/context";
import { Card, StatusBadge, AsyncSection } from "../ui";
import { badgeStatus, money } from "./format";

export function meta({ matches }: Route.MetaArgs) {
  return metaFor("invoices", langFromMatches(matches));
}

const COLUMNS = ["iv.description", "iv.period", "iv.qty", "iv.unitPrice", "iv.lineTotal"] as const;

export default function InvoiceDetail() {
  const { t, lang, pick } = usePreferences();
  const { id = "" } = useParams();
  const { user } = useAuth();

  const state = useApi(() => api.invoice(id).then((r) => r.invoice), [id]);

  return (
    <div className="space-y-8">
      <Link
        to="/clientarea/invoices"
        className="inline-flex items-center gap-1.5 text-sm text-panel-muted transition-colors hover:text-fg"
      >
        <ArrowLeft size={15} />
        {t("iv.back")}
      </Link>

      <AsyncSection state={state}>
        {(invoice: ApiInvoiceDetail) => (
          <div className="space-y-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <h1 className="font-mono text-2xl tracking-[-0.035em] text-fg sm:text-3xl">
                    {invoice.number}
                  </h1>
                  <StatusBadge status={badgeStatus(invoice.status)} />
                </div>
                {invoice.external_number && (
                  <p className="mt-2 text-sm text-panel-muted">
                    {t("iv.paddleNumber")}: <span className="font-mono text-fg">{invoice.external_number}</span>
                  </p>
                )}
                <p className="mt-2 text-sm text-panel-muted">
                  {invoice.lines[0]?.description ?? invoice.service_label ?? "—"}
                </p>
              </div>

              {invoice.status === "UNPAID" && (
                <Link
                  to={`/clientarea/invoices/${invoice.id}/pay`}
                  className="inline-flex items-center gap-1.5 rounded-full bg-brand px-5 py-2 text-xs font-medium text-brand-ink transition-colors hover:bg-brand-dark"
                >
                  <CreditCard size={13} />
                  {t("iv.pay")}
                </Link>
              )}
            </div>

            {invoice.status === "UNPAID" && invoice.billing_kind && <p className="rounded-xl border border-panel-border bg-panel p-4 text-sm text-panel-muted">
              {invoice.billing_kind === "INITIAL"
                ? pick({ tr: "Yeni hizmet için ödeme süresi 48 saattir. Son ödeme tarihine kadar ödenmezse sipariş ve fatura iptal edilir.", en: "New services have 48 hours to pay. The order and invoice are cancelled if unpaid by the due date.", de: "Für neue Dienste bleiben 48 Stunden zur Zahlung. Ohne Zahlung bis zur Fälligkeit werden Bestellung und Rechnung storniert.", fr: "Les nouveaux services disposent de 48 heures pour payer. La commande et la facture sont annulées en l’absence de paiement à l’échéance.", zh: "新服务须在48小时内付款，逾期未付款将取消订单和发票。" })
                : pick({ tr: "Yenilemenin son ödeme tarihi dönem bitişinden 24 saat sonradır. Ödenmezse hizmet askıya alınır; ödeme sonrası yeniden kullanılabilir.", en: "Renewal payment is due 24 hours after the period ends. Unpaid services are suspended and become available again after payment.", de: "Verlängerungen sind 24 Stunden nach Periodenende fällig. Unbezahlte Dienste werden bis zur Zahlung gesperrt.", fr: "Le renouvellement est dû 24 heures après la fin de la période. Les services impayés sont suspendus jusqu’au paiement.", zh: "续费须在周期结束后24小时内支付，逾期服务将暂停，付款后恢复使用。" })}
            </p>}
            <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,280px)]">
              {/* Satır dökümü — tutarlar sunucuda hesaplandı, burada yalnızca gösterim. */}
              <Card className="overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[560px]">
                    <caption className="sr-only">{t("iv.detail")}</caption>
                    <thead>
                      <tr className="border-b border-panel-border">
                        {COLUMNS.map((key, index) => (
                          <th
                            key={key}
                            scope="col"
                            className={`px-5 py-3.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-panel-muted ${
                              index >= 2 ? "text-right" : "text-left"
                            }`}
                          >
                            {t(key)}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {invoice.lines.map((line) => (
                        <tr key={line.id} className="border-b border-panel-border last:border-0">
                          <th
                            scope="row"
                            className="px-5 py-4 text-left text-sm font-normal text-fg"
                          >
                            {line.description}
                          </th>
                          <td className="px-5 py-4 text-sm text-panel-muted">
                            {invoice.period_start && invoice.period_end ? (
                              <>
                                <DateText value={invoice.period_start} />
                                {" – "}
                                <DateText value={invoice.period_end} />
                              </>
                            ) : (
                              "—"
                            )}
                          </td>
                          <td className="px-5 py-4 text-right text-sm text-panel-muted">
                            {line.quantity}
                          </td>
                          <td className="px-5 py-4 text-right text-sm text-panel-muted">
                            {formatPrice(money(line.unit_price), lang, invoice.currency)}
                          </td>
                          <td className="px-5 py-4 text-right text-sm text-fg">
                            {formatPrice(money(line.total), lang, invoice.currency)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="border-t border-panel-border">
                      <tr>
                        <td colSpan={3} />
                        <td className="px-5 py-4 text-right text-sm font-semibold text-fg">
                          {t("iv.total")}
                        </td>
                        <td className="px-5 py-4 text-right text-base font-semibold text-fg">
                          {formatPrice(money(invoice.total), lang, invoice.currency)}
                        </td>
                      </tr>
                      <tr className="border-t border-panel-border">
                        <td colSpan={3} />
                        <td className="px-5 py-3 text-right text-sm text-panel-muted">
                          {/* Fiyatlar KDV dahil; vergi toplamın içinden ayrıştırılır, üstüne eklenmez.
                              Oran faturanın kendi üstünde taşınıyor: KDV değişse
                              bile eski faturalar kendi oranıyla görünür. */}
                          {t("iv.vat")} (%{money(invoice.tax_rate)})
                        </td>
                        <td className="px-5 py-3 text-right text-sm text-panel-muted">
                          {formatPrice(money(invoice.tax_amount), lang, invoice.currency)}
                        </td>
                      </tr>
                      <tr>
                        <td colSpan={3} />
                        <td className="px-5 py-3 text-right text-sm text-panel-muted">
                          {t("iv.subtotal")}
                        </td>
                        <td className="px-5 py-3 text-right text-sm text-panel-muted">
                          {formatPrice(money(invoice.subtotal), lang, invoice.currency)}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </Card>

              <div className="space-y-3">
                <Card className="p-5">
                  <h2 className="text-sm font-semibold text-fg">{t("iv.detail")}</h2>
                  <dl className="mt-4 space-y-3.5 text-sm">
                    <div>
                      <dt className="text-xs text-panel-muted">{t("iv.issued")}</dt>
                      <dd className="mt-0.5 text-fg">
                        <DateText value={invoice.issued_at} />
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-panel-muted">{t("iv.due")}</dt>
                      <dd className="mt-0.5 text-fg">
                        <DateText value={invoice.due_at} withTime />
                      </dd>
                    </div>
                    {invoice.paid_at && (
                      <div>
                        <dt className="text-xs text-panel-muted">{t("iv.paidAt")}</dt>
                        <dd className="mt-0.5 text-fg">
                          <DateText value={invoice.paid_at} withTime />
                        </dd>
                      </div>
                    )}
                    {invoice.payments.find((payment) => payment.status === "SUCCEEDED") && (
                      <div>
                        <dt className="text-xs text-panel-muted">{t("iv.paidWith")}</dt>
                        <dd className="mt-0.5 text-fg">{invoice.payments.find((payment) => payment.status === "SUCCEEDED")?.method}</dd>
                      </div>
                    )}
                  </dl>
                </Card>

                <details className="calm-section">
                  <summary>{t("iv.billedTo")}</summary>
                  <p className="text-sm leading-relaxed text-panel-muted">
                    <span className="text-fg">
                      {[user?.name, user?.surname].filter(Boolean).join(" ") || "—"}
                    </span>
                    <br />
                    {user?.email}
                  </p>
                </details>
              </div>
            </div>
          </div>
        )}
      </AsyncSection>
    </div>
  );
}
