import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router";
import { ArrowLeft, CheckCircle2, CreditCard, Lock, ShieldCheck, TriangleAlert } from "lucide-react";
import type { Route } from "./+types/invoice-pay";
import { langFromMatches, metaFor } from "../../i18n/meta";
import { api, type ApiInvoiceDetail, type PaddleClientConfig } from "../../api/client";
import { useSessionHint } from "../../api/auth";
import { getPaddleClient, openPaddleOverlayCheckout } from "../../lib/paddle.client";
import { useApi } from "../../api/use-api";
import { apiMessage, type ApiMessage } from "../../api/errors";
import { formatPrice } from "../../data/plans";
import { autoRenewNotice } from "../../data/offer-copy";
import { usePreferences } from "../../i18n/context";
import { AdminUnlockHint } from "../admin-unlock-context";
import { Card, AsyncSection } from "../ui";
import { money } from "./format";
import { trackJourney } from "../../marketing/analytics";
import { sanitizeDiscountParam } from "../../lib/upgrade-offer-core";

export function meta({ matches }: Route.MetaArgs) {
  return metaFor("invoices", langFromMatches(matches));
}

// A subscription invoice covers one period; more than ~a month between start and end means annual billing.
const invoicePeriod = (invoice: { period_start: string | null; period_end: string | null }) =>
  invoice.period_start && invoice.period_end && Date.parse(invoice.period_end) - Date.parse(invoice.period_start) > 40 * 86_400_000 ? "yearly" : "monthly";

export default function InvoicePay() {
  const { t, lang } = usePreferences();
  const { id = "" } = useParams();
  const [searchParams] = useSearchParams();
  const state = useApi(() => api.invoice(id).then((r) => r.invoice), [id]);

  return (
    <div className="space-y-8">
      <Link
        to={`/clientarea/invoices/${id}`}
        className="inline-flex items-center gap-1.5 text-sm text-panel-muted transition-colors hover:text-fg"
      >
        <ArrowLeft size={15} />
        {t("iv.back")}
      </Link>

      <AsyncSection state={state}>
        {(invoice: ApiInvoiceDetail) => (
          <PayForm invoice={invoice} lang={lang} t={t} returnStatus={searchParams.get("payment")} discountCode={sanitizeDiscountParam(searchParams.get("discount"))} />
        )}
      </AsyncSection>
    </div>
  );
}

type PayFormProps = {
  invoice: ApiInvoiceDetail;
  lang: ReturnType<typeof usePreferences>["lang"];
  t: ReturnType<typeof usePreferences>["t"];
  /** Ödeme dönüşü `?payment=success|review|failed|error`, yoksa null. */
  returnStatus: string | null;
  discountCode?: string | null;
};

const PADDLE_INLINE_TARGET = "paddle-checkout-frame";

function PayForm({ invoice, lang, t, returnStatus, discountCode }: PayFormProps) {
  const session = useSessionHint();
  const isAdmin = session?.role === "admin";
  const total = money(invoice.total);
  // Ücretsiz fatura (yönetici hesabı) kart bilgisi istemez: tahsil edilecek
  // bir tutar yok, sorulması anlamsız olurdu.
  const free = total === 0;

  // Fatura zaten PAID'se (normal akış ya da başarılı callback dönüşü)
  // doğrudan başarı ekranı — sunucu faturayı callback'te işaretledi,
  // burada ayrıca bir şey yapmaya gerek yok.
  const [paid, setPaid] = useState(invoice.status === "PAID");
  // Iyzico'nun `fraudStatus=0` ile döndüğü sonuç: önceki kart denemesi hâlâ
  // incelemede. Bu ekranda yeniden "Öde"ye basmak Iyzico'da ikinci bir
  // deneme başlatır; incelemedeki denemeyle çakışmasın diye kart ödemesi
  // sonuç netleşene kadar kilitleniyor.
  const reviewing = returnStatus === "review";
  const [pending, setPending] = useState(false);
  const [paddlePending, setPaddlePending] = useState(false);
  // Paddle ödeme formu bu sayfanın içine gömülür (kart/PayPal/Apple Pay seçenekleri Paddle'ın etkin yöntemlerine göre görünür).
  const [inlineCheckout, setInlineCheckout] = useState(false);
  const [paddleConfig, setPaddleConfig] = useState<PaddleClientConfig | null>(null);
  const [redirecting, setRedirecting] = useState(false);
  const [agreementsAccepted, setAgreementsAccepted] = useState(false);
  const [error, setError] = useState<ApiMessage | null>(null);
  const reference = invoice.payments[0]?.id ?? null;
  const cardPaymentsEnabled = import.meta.env.VITE_CARD_PAYMENTS_ENABLED === "true";

  useEffect(() => {
    if (free || paid) return;
    let active = true;
    api.paddleConfig().then((cfg) => { if (active) setPaddleConfig(cfg); }).catch(() => {});
    return () => { active = false; };
  }, [free, paid]);

  const payWithPaddle = async (adminTestFree = false) => {
    setPaddlePending(true);
    setError(null);
    trackJourney("payment", "attempted");
    try {
      const { checkout } = await api.paddleCheckout({
        invoiceId: invoice.id,
        agreementsAccepted,
        ...(discountCode && !adminTestFree ? { discountCode } : {}),
        ...(adminTestFree ? { adminTestFree: true } : {}),
      });
      const paddle = await getPaddleClient(checkout.environment, checkout.clientToken);
      // Gömülü form için hedef öğe Checkout.open'dan önce DOM'da olmalı.
      setInlineCheckout(true);
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
      openPaddleOverlayCheckout(paddle, {
        inlineTarget: PADDLE_INLINE_TARGET,
        priceId: checkout.priceId,
        discountId: checkout.discountId,
        discountCode: checkout.discountCode,
        customerId: checkout.customerId,
        customerEmail: checkout.customerEmail,
        customData: checkout.customData,
        successUrl: checkout.successUrl,
      });
    } catch (caught) {
      trackJourney("payment", "failed");
      setError(apiMessage(caught));
    } finally {
      setPaddlePending(false);
    }
  };

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPending(true);
    setError(null);
    trackJourney("payment", "attempted");
    try {
      const result = await api.payInvoice(invoice.id, free || agreementsAccepted);
      if (result.paymentPageUrl) {
        // Kart bilgisi hiç bize gelmiyor: müşteri doğrudan Iyzico'nun
        // barındırdığı ödeme sayfasına yönlendiriliyor. `pending` kasıtlı
        // olarak sıfırlanmıyor — sayfa değişene kadar düğme kilitli kalsın.
        setRedirecting(true);
        window.location.href = result.paymentPageUrl;
        return;
      }
      setPaid(true);
      trackJourney("payment", "completed");
    } catch (caught) {
      trackJourney("payment", "failed");
      setError(apiMessage(caught));
      setPending(false);
    }
  };

  if (paid) {
    return (
      <div className="mx-auto max-w-lg space-y-6 py-10 text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-success/25 bg-success/12">
          <CheckCircle2 size={30} className="text-success" />
        </span>
        <div>
          <h1 className="text-2xl tracking-[-0.035em] text-fg sm:text-3xl">
            {t("iv.successTitle")}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-panel-muted">
            {t("iv.successLead", { invoice: invoice.number })}
          </p>
        </div>

        <Card className="p-5 text-left">
          <dl className="space-y-3 text-sm">
            {reference && (
              <div className="flex items-center justify-between gap-4">
                <dt className="text-panel-muted">{t("iv.transactionId")}</dt>
                <dd className="truncate font-mono text-xs text-fg">{reference}</dd>
              </div>
            )}
            <div className="flex items-center justify-between">
              <dt className="text-panel-muted">{t("iv.total")}</dt>
              <dd className="font-semibold text-fg">{formatPrice(total, lang, invoice.currency)}</dd>
            </div>
          </dl>
        </Card>

        <div className="flex flex-col justify-center gap-2 sm:flex-row">
          <Link
            to="/clientarea/invoices"
            className="nv-btn nv-btn-primary "
          >
            {t("iv.backToInvoices")}
          </Link>
          <Link
            to={`/clientarea/invoices/${invoice.id}`}
            className="nv-btn nv-btn-ghost "
          >
            {t("iv.viewInvoice")}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl tracking-[-0.035em] text-fg sm:text-3xl">{t("iv.payTitle")}</h1>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-panel-muted">
          {{
            tr: "Güvenli Paddle ödeme ekranıyla faturanızı anında ödeyebilirsiniz.",
            en: "Complete your invoice securely through Paddle Checkout.",
            de: "Bezahlen Sie Ihre Rechnung sicher über Paddle Checkout.",
            fr: "Réglez votre facture en toute sécurité via Paddle Checkout.",
            zh: "通过安全的 Paddle 结账页面即时完成支付。",
          }[lang]}
        </p>
      </div>

      {/* Ödeme sağlayıcısından başarısız/belirsiz bir sonuçla dönüldüyse üstte uyar */}
      {(returnStatus === "failed" || returnStatus === "error") && (
        <div className="flex items-start gap-3 rounded-2xl border border-warning/25 bg-warning/[0.07] p-5">
          <TriangleAlert size={18} className="mt-0.5 shrink-0 text-warning" />
          <p className="text-sm leading-relaxed text-fg">
            {t(returnStatus === "failed" ? "iv.paymentFailed" : "iv.paymentError")}
          </p>
        </div>
      )}

      {returnStatus === "review" && (
        <div className="flex items-start gap-3 rounded-2xl border border-blue/25 bg-blue/[0.07] p-5">
          <ShieldCheck size={18} className="mt-0.5 shrink-0 text-blue" />
          <p className="text-sm leading-relaxed text-fg">{t("iv.paymentReview")}</p>
        </div>
      )}

      <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,300px)]">
        <Card className="p-5 sm:p-6">
          {(free || cardPaymentsEnabled || paddleConfig?.enabled) && <form onSubmit={(event) => void submit(event)} className="space-y-4">
            {free ? (
              <p className="text-sm leading-relaxed text-panel-muted">{t("iv.freeNotice")}</p>
            ) : paddleConfig?.enabled ? (
              <div className="flex items-start gap-3 rounded-2xl border border-panel-border bg-panel-hover/40 p-4">
                <ShieldCheck size={18} className="mt-0.5 shrink-0 text-success" />
                <p className="text-sm leading-relaxed text-fg">
                  {{
                    tr: "Ödeme bilgilerinizi Paddle'ın güvenli ekranında gireceksiniz; kart numaranız DeployVera sunucularına hiç ulaşmaz.",
                    en: "You will enter your payment details in Paddle's secure checkout; your card number never reaches DeployVera servers.",
                    de: "Sie geben Ihre Zahlungsdaten im sicheren Paddle-Checkout ein; Ihre Kartennummer erreicht die DeployVera-Server nicht.",
                    fr: "Vous saisirez vos informations de paiement dans l'interface sécurisée de Paddle ; votre numéro de carte n'atteint jamais les serveurs DeployVera.",
                    zh: "您将在 Paddle 的安全页面中填写支付信息，卡号不会经过 DeployVera 服务器。",
                  }[lang]}
                </p>
              </div>
            ) : (
              <div className="flex items-start gap-3 rounded-2xl border border-panel-border bg-panel-hover/40 p-4">
                <ShieldCheck size={18} className="mt-0.5 shrink-0 text-success" />
                <p className="text-sm leading-relaxed text-fg">{t("iv.redirectNotice")}</p>
              </div>
            )}

            {error && (
              <div className="space-y-2">
                <p className="text-sm text-danger">{t(error.key, error.vars)}<AdminUnlockHint errorKey={error.key} /></p>
                {error.key === "err.paymentProfileIncomplete" && (
                  <Link
                    to="/clientarea/profile"
                    className="inline-block text-sm font-medium text-accent hover:text-fg"
                  >
                    {t("iv.completeProfile")}
                  </Link>
                )}
              </div>
            )}

            {!free && (cardPaymentsEnabled || paddleConfig?.enabled) && (
              <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-panel-border bg-panel-bg p-4 text-xs leading-relaxed text-panel-muted">
                <input
                  type="checkbox"
                  required
                  checked={agreementsAccepted}
                  onChange={(event) => setAgreementsAccepted(event.target.checked)}
                  className="mt-0.5 h-4 w-4 shrink-0 accent-brand"
                />
                <span>
                  {t("iv.agreementBefore")} <Link className="text-accent underline" to="/legal/pre-information-form" target="_blank" rel="noopener noreferrer">{t("iv.preInformation")}</Link>, <Link className="text-accent underline" to="/legal/distance-sales-agreement" target="_blank" rel="noopener noreferrer">{t("iv.distanceSales")}</Link>, <Link className="text-accent underline" to="/legal/refund-policy" target="_blank" rel="noopener noreferrer">{t("iv.refundPolicy")}</Link> {t("iv.agreementAfter")}
                </span>
              </label>
            )}

            {!free && paddleConfig?.enabled && (
              <div className="space-y-2">
                {invoice.service_id && <p data-testid="auto-renew-notice" className="text-xs leading-relaxed text-panel-muted">{autoRenewNotice(lang, invoicePeriod(invoice))}</p>}
                <button
                  type="button"
                  disabled={paddlePending || pending || reviewing || !agreementsAccepted}
                  onClick={() => void payWithPaddle(false)}
                  className="nv-btn nv-btn-primary inline-flex w-full items-center justify-center gap-2 disabled:opacity-60"
                >
                  <CreditCard size={16} />
                  {paddlePending
                    ? t("auth.pending")
                    : `${t("iv.payNow", { amount: formatPrice(total, lang, invoice.currency) })} (Paddle)`}
                </button>
                {inlineCheckout && <div className={`${PADDLE_INLINE_TARGET} mt-3`} />}
                {isAdmin && (
                  <button
                    type="button"
                    disabled={paddlePending || pending || reviewing || !agreementsAccepted}
                    onClick={() => void payWithPaddle(true)}
                    className="nv-btn nv-btn-ghost inline-flex w-full items-center justify-center gap-2 border border-accent/40 text-accent disabled:opacity-60"
                  >
                    <ShieldCheck size={15} />
                    {lang === "tr"
                      ? "Yönetici %100 test indirimiyle dene (₺0 / $0 · gelire sayılmaz)"
                      : "Admin 100% test discount checkout (free · excluded from revenue)"}
                  </button>
                )}
              </div>
            )}

            {(free || cardPaymentsEnabled) && (
              <button
                type="submit"
                disabled={pending || paddlePending || reviewing || (!free && !agreementsAccepted)}
                className="nv-btn nv-btn-primary inline-flex w-full items-center justify-center gap-2 disabled:opacity-60"
              >
                <CreditCard size={16} />
                {redirecting
                  ? t("iv.redirecting")
                  : pending
                    ? t("auth.pending")
                    : free
                      ? t("iv.confirmFree")
                      : t("iv.payNow", { amount: formatPrice(total, lang, invoice.currency) })}
              </button>
            )}

            {!free && (cardPaymentsEnabled || paddleConfig?.enabled) && (
              <p className="flex items-center justify-center gap-1.5 text-xs text-panel-muted">
                <Lock size={12} />
                {t("iv.secure")}
              </p>
            )}
          </form>}
        </Card>

        <Card className="h-fit p-5">
          <h2 className="text-sm font-semibold text-fg">{t("iv.payingFor")}</h2>
          <p className="mt-3 font-mono text-sm text-fg">{invoice.number}</p>
          <p className="mt-1 text-xs leading-relaxed text-panel-muted">
            {invoice.lines[0]?.description ?? invoice.service_label ?? "—"}
          </p>
          <div className="mt-5 border-t border-panel-border pt-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-panel-muted">{t("iv.total")}</span>
              <span className="text-lg font-semibold text-fg">{formatPrice(total, lang, invoice.currency)}</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
