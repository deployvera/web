import { useEffect, useMemo, useState } from "react";
import { Link, useLoaderData, useNavigate } from "react-router";
import { ArrowRight, Check, CreditCard, Sparkles } from "lucide-react";
import type { Route } from "./+types/pricing";
import { api, type PaddleClientConfig } from "../api/client";
import { useSessionHint } from "../api/auth";
import { apiMessage, type ApiMessage } from "../api/errors";
import { usePreferences } from "../i18n/context";
import { brandName } from "../lib/brand";
import LegalConsent from "../legal/consent";
import { extractCountryCodeFromHeaders } from "../lib/paddle";
import { currencyForCountry } from "../data/plans";
import { canonicalTag } from "../i18n/meta";
import { mergePaddleTierConfig, PADDLE_TIERS } from "../data/paddle-tiers";
import { getPaddleClient, openPaddleOverlayCheckout, previewPaddlePrices, type PaddlePricePreviewEntry } from "../lib/paddle.client";

// Paddle checkout page: plans and prices are read from the API at runtime. The indexable plan
// summary lives on the landing (#plans) and /docker, so this page is kept out of the index.
export function meta(_: Route.MetaArgs) {
  return [
    { title: `Plans and checkout — ${brandName()}` },
    { name: "description", content: `Choose a ${brandName()} container hosting plan and pay with Paddle. Prices come from the live catalog.` },
    { name: "robots", content: "noindex, follow" },
    canonicalTag("/pricing"),
  ];
}

export async function loader({ request }: Route.LoaderArgs) {
  const countryCode = extractCountryCodeFromHeaders(request.headers);
  return { countryCode };
}

export default function PricingPage() {
  const { countryCode } = useLoaderData<typeof loader>();
  const { lang, pick, t } = usePreferences();
  const session = useSessionHint();
  const navigate = useNavigate();

  const [cycle, setCycle] = useState<"month" | "year">("month");
  const [config, setConfig] = useState<PaddleClientConfig | null>(null);
  const [previews, setPreviews] = useState<Map<string, PaddlePricePreviewEntry>>(() => new Map());
  const [loadingPrices, setLoadingPrices] = useState(true);
  const [busyPlan, setBusyPlan] = useState<string | null>(null);
  const [agreementsAccepted, setAgreementsAccepted] = useState(false);
  const [adminTestFree, setAdminTestFree] = useState(false);
  const [error, setError] = useState<ApiMessage | string | null>(null);
  const isAdmin = session?.role === "admin";

  useEffect(() => {
    let active = true;
    setLoadingPrices(true);
    api.paddleConfig()
      .then(async (cfg) => {
        if (!active) return;
        setConfig(cfg);
        if (!cfg.enabled || !cfg.environment || !cfg.clientToken) {
          setLoadingPrices(false);
          return;
        }
        const merged = mergePaddleTierConfig(PADDLE_TIERS, cfg.plans);
        const ids = merged.flatMap((tier) => [tier.priceId.month, tier.priceId.year]).filter(Boolean);
        const paddle = await getPaddleClient(cfg.environment, cfg.clientToken);
        const founderDiscountId = cfg.founderOffer?.active && cfg.founderOffer.remaining > 0
          ? cfg.founderOffer.discountId
          : null;
        const map = await previewPaddlePrices(paddle, ids, countryCode, founderDiscountId);
        if (active) setPreviews(map);
      })
      .catch((caught) => {
        if (active) setError(caught instanceof Error ? caught.message : "Pricing unavailable");
      })
      .finally(() => {
        if (active) setLoadingPrices(false);
      });
    return () => { active = false; };
  }, [countryCode]);

  const tiers = useMemo(
    () => mergePaddleTierConfig(PADDLE_TIERS, config?.plans),
    [config?.plans],
  );
  const hasYearly = tiers.some((tier) => Boolean(tier.priceId.year));

  const subscribe = async (planId: string) => {
    setError(null);
    if (!session) {
      const offer = new URLSearchParams({ category: "container", plan: planId, period: cycle === "year" ? "yearly" : "monthly", currency: currencyForCountry(countryCode) });
      navigate(`/register?${offer}`);
      return;
    }
    if (!agreementsAccepted) {
      setError(pick({
        tr: "Devam etmeden önce sözleşmeleri onaylamanız gerekir.",
        en: "Please accept the agreements before subscribing.",
        de: "Bitte akzeptieren Sie vor dem Fortfahren die Bedingungen.",
        fr: "Veuillez accepter les conditions avant de continuer.",
        zh: "订阅前请先同意相关条款。",
      }));
      return;
    }
    setBusyPlan(planId);
    try {
      const { checkout } = await api.paddleCheckout({
        planId,
        billingCycle: cycle === "year" ? "YEARLY" : "MONTHLY",
        agreementsAccepted: true,
        ...(isAdmin && adminTestFree ? { adminTestFree: true } : {}),
      });
      const paddle = await getPaddleClient(checkout.environment, checkout.clientToken);
      openPaddleOverlayCheckout(paddle, {
        priceId: checkout.priceId,
        discountId: checkout.discountId,
        customerId: checkout.customerId,
        customerEmail: checkout.customerEmail,
        customData: checkout.customData,
        successUrl: checkout.successUrl,
      });
    } catch (caught) {
      setError(apiMessage(caught));
    } finally {
      setBusyPlan(null);
    }
  };

  return (
    <main className="mx-auto max-w-6xl px-6 py-16 sm:py-24">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">
          {brandName()}
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-fg sm:text-5xl">
          {pick({
            tr: "Şeffaf ve öngörülebilir paketler",
            en: "Predictable container hosting plans",
            de: "Planbare Container-Hosting-Tarife",
            fr: "Tarifs d'hébergement prévisibles",
            zh: "透明可控的容器托管方案",
          })}
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-panel-muted sm:text-base">
          {pick({
            tr: "Bulunduğunuz ülkeye göre yerel para birimiyle fiyatlandırılır.",
            en: "Localized pricing calculated automatically for your region.",
            de: "Lokalisierte Preise automatisch für Ihre Region berechnet.",
            fr: "Tarification localisée calculée selon votre région.",
            zh: "根据您所在地区自动显示本地化价格。",
          })}
        </p>

        {hasYearly && (
          <div className="mt-8 inline-flex rounded-full border border-panel-border bg-panel-card p-1">
            <button
              type="button"
              onClick={() => setCycle("month")}
              className={`rounded-full px-5 py-2 text-xs font-medium transition-colors ${cycle === "month" ? "bg-brand text-brand-ink" : "text-panel-muted hover:text-fg"}`}
            >
              {pick({ tr: "Aylık", en: "Monthly", de: "Monatlich", fr: "Mensuel", zh: "按月" })}
            </button>
            <button
              type="button"
              onClick={() => setCycle("year")}
              className={`rounded-full px-5 py-2 text-xs font-medium transition-colors ${cycle === "year" ? "bg-brand text-brand-ink" : "text-panel-muted hover:text-fg"}`}
            >
              {pick({ tr: "Yıllık", en: "Yearly", de: "Jährlich", fr: "Annuel", zh: "按年" })}
            </button>
          </div>
        )}
      </div>

      {config?.founderOffer?.active && config.founderOffer.remaining > 0 && (
        <div className="mx-auto mt-8 max-w-2xl rounded-2xl border border-accent/35 bg-accent/10 px-5 py-3.5 text-center text-sm text-fg">
          <span className="font-semibold text-accent">
            {pick({
              tr: `%${config.founderOffer.discountPercent} Kurucu İndirimi`,
              en: `${config.founderOffer.discountPercent}% Founder Discount`,
              de: `${config.founderOffer.discountPercent}% Gründerrabatt`,
              fr: `Remise de lancement ${config.founderOffer.discountPercent} %`,
              zh: `${config.founderOffer.discountPercent}% 创始用户优惠`,
            })}
          </span>
          <span className="mx-2 text-panel-muted">·</span>
          <span className="text-panel-muted">
            {pick({
              tr: `İlk ${config.founderOffer.total} müşteriden ${config.founderOffer.remaining} kontenjan kaldı`,
              en: `${config.founderOffer.remaining} of ${config.founderOffer.total} spots left`,
              de: `${config.founderOffer.remaining} von ${config.founderOffer.total} Plätzen verfügbar`,
              fr: `${config.founderOffer.remaining} places restantes sur ${config.founderOffer.total}`,
              zh: `前 ${config.founderOffer.total} 位名额还剩 ${config.founderOffer.remaining} 个`,
            })}
          </span>
        </div>
      )}

      {session && (
        <div className="mx-auto mt-8 max-w-xl space-y-3 rounded-2xl border border-panel-border bg-panel-card p-4">
          <LegalConsent
            context="SERVICE_PAID"
            accepted={agreementsAccepted}
            onAcceptedChange={setAgreementsAccepted}
          />
          {isAdmin && (
            <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-accent/35 bg-accent/8 px-3 py-2 text-xs text-accent">
              <input
                type="checkbox"
                checked={adminTestFree}
                onChange={(event) => setAdminTestFree(event.target.checked)}
                className="h-4 w-4 accent-brand"
              />
              <span>
                {pick({
                  tr: "Yönetici %100 test indirimi uygula (₺0 / $0 · gelire sayılmaz)",
                  en: "Apply admin 100% test discount (free · excluded from revenue)",
                  de: "Admin-100%-Testrabatt anwenden (kostenlos · kein Umsatz)",
                  fr: "Appliquer la remise test admin 100 % (gratuit · hors revenus)",
                  zh: "使用管理员 100% 测试折扣（免费 · 不计入营收）",
                })}
              </span>
            </label>
          )}
        </div>
      )}

      {error && (
        <p role="alert" className="mt-6 text-center text-sm text-danger">
          {typeof error === "string" ? error : t(error.key, error.vars)}
        </p>
      )}

      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {tiers.map((tier) => {
          const priceId = cycle === "year" && tier.priceId.year ? tier.priceId.year : tier.priceId.month;
          const preview = priceId ? previews.get(priceId) : undefined;
          const popular = tier.name === "Agency";

          return (
            <section
              key={tier.planId}
              className={`relative flex flex-col rounded-3xl border bg-panel-card p-7 ${popular ? "border-accent/55 ring-1 ring-accent/20" : "border-panel-border"}`}
            >
              {popular && (
                <span className="absolute -top-3 left-7 inline-flex items-center gap-1 rounded-full bg-brand px-3 py-1 text-[11px] font-semibold text-brand-ink">
                  <Sparkles size={12} />
                  {t("sv.popular")}
                </span>
              )}
              <h2 className="text-lg font-semibold text-fg">{tier.name}</h2>
              <p className="mt-2 min-h-[40px] text-sm text-panel-muted">
                {tier.description[lang] ?? tier.description.en}
              </p>

              <div className="mt-6">
                {!loadingPrices && preview?.regularFormattedTotal && (
                  <p className="text-sm text-panel-muted line-through">
                    {preview.regularFormattedTotal}
                  </p>
                )}
                <p className="text-3xl font-semibold tracking-[-0.03em] text-fg">
                  {loadingPrices ? "…" : preview?.formattedTotal ?? "—"}
                </p>
                <p className="mt-1 text-xs text-panel-muted">
                  {cycle === "year" && tier.priceId.year
                    ? pick({
                        tr: "Yıllık faturalandırma · KDV ve vergiler dahildir",
                        en: "Billed yearly · Tax included",
                        de: "Jährliche Abrechnung · Inkl. Steuern",
                        fr: "Facturation annuelle · TTC",
                        zh: "按年计费 · 已含税",
                      })
                    : pick({
                        tr: "Aylık faturalandırma · KDV ve vergiler dahildir",
                        en: "Billed monthly · Tax included",
                        de: "Monatliche Abrechnung · Inkl. Steuern",
                        fr: "Facturation mensuelle · TTC",
                        zh: "按月计费 · 已含税",
                      })}
                </p>
              </div>

              <ul className="mt-6 flex-1 space-y-2.5 text-sm text-panel-muted">
                {tier.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2">
                    <Check size={15} className="mt-0.5 shrink-0 text-accent" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                disabled={!priceId || busyPlan !== null || loadingPrices}
                onClick={() => void subscribe(tier.planId)}
                className={`mt-8 inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-medium transition-colors disabled:opacity-50 ${popular ? "bg-brand text-brand-ink hover:bg-brand-dark" : "border border-panel-border bg-panel-bg text-fg hover:bg-panel-hover"}`}
              >
                <CreditCard size={15} />
                {busyPlan === tier.planId
                  ? t("auth.pending")
                  : pick({ tr: "Abone ol", en: "Subscribe", de: "Abonnieren", fr: "S'abonner", zh: "立即订阅" })}
                <ArrowRight size={15} />
              </button>
            </section>
          );
        })}
      </div>

      <div className="mt-10 space-y-2 text-center text-xs text-panel-muted">
        <p>
          {pick({
            tr: "Gösterilen tüm fiyatlara KDV ve uygulanabilir yerel vergiler dahildir; ödeme adımında ek vergi eklenmez, vergi faturada içinden ayrıştırılır.",
            en: "All displayed prices include applicable VAT and local taxes; tax is deducted cleanly from the listed total rather than added at checkout.",
            de: "Alle angezeigten Preise enthalten die jeweils geltende Umsatzsteuer; an der Kasse fällt kein zusätzlicher Steueraufschlag an.",
            fr: "Tous les prix affichés s'entendent TTC ; la TVA est extraite du montant affiché et n'est pas ajoutée en supplément.",
            zh: "页面展示的所有价格均已包含增值税及适用本地税费，结算时不再额外加税。",
          })}
        </p>
        <p>
          <Link to="/clientarea/order" className="underline hover:text-fg">
            {pick({ tr: "Ücretsiz plan ile devam et", en: "Continue with the free plan", de: "Mit dem kostenlosen Tarif fortfahren", fr: "Continuer avec l'offre gratuite", zh: "使用免费方案继续" })}
          </Link>
        </p>
      </div>
    </main>
  );
}
