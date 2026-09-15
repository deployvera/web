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
                <p className="mt-2 text-sm text-panel-muted">
                  {invoice.lines[0]?.description ?? invoice.service_label ?? "—"}
                </p>
              </div>

              {invoice.status === "UNPAID" && (
                <Link
                  to={`/clientarea/invoices/${invoice.id}/pay`}
                >
                  <CreditCard size={13} />
                  {t("iv.pay")}
                </Link>
              )}
            </div>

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
                        </td>
                        </td>
                      </tr>
                        <td colSpan={3} />
                        <td className="px-5 py-3 text-right text-sm text-panel-muted">
                              bile eski faturalar kendi oranıyla görünür. */}
                          {t("iv.vat")} (%{money(invoice.tax_rate)})
                        </td>
                          {formatPrice(money(invoice.tax_amount), lang, invoice.currency)}
                        </td>
                      </tr>
                        <td colSpan={3} />
                        </td>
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
                      <div>
                        <dt className="text-xs text-panel-muted">{t("iv.paidWith")}</dt>
                      </div>
                    )}
                  </dl>
                </Card>

                    <span className="text-fg">
                      {[user?.name, user?.surname].filter(Boolean).join(" ") || "—"}
                    </span>
                    <br />
                    {user?.email}
                  </p>
              </div>
            </div>
          </div>
        )}
      </AsyncSection>
    </div>
  );
}
