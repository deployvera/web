import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Link, useLoaderData } from "react-router";
import { ArrowRight, ArrowUpRight, Check, GitBranch, Minus, Plus, Rocket, Zap, type LucideIcon } from "lucide-react";
import CurrencySelect from "../../components/currency-select";
import { currencyForLanguage, type BillingCurrency } from "../../data/currency";
import { freePlanCopy } from "../../data/free-plan";
import { formatPrice } from "../../data/plans";
import { appQuotaPerPlanKey } from "../../data/plan-quota";
import { formatPlanCpu, formatPlanMemory } from "../../i18n/config";
import { autoRenewNotice, directPurchaseOffer, offerCopy, planPrice, platformOffer, yearlyDeal } from "../../data/offer-copy";
import { simpleCopy } from "./simple-copy";
import { usePreferences } from "../../i18n/context";
import { useSessionHint } from "../../api/auth";
import { api } from "../../api/client";
import { useApi } from "../../api/use-api";
import { initialCatalog, type SsrPlanData } from "../../catalog/plan-catalog";
import { motionCopy } from "../motion-copy";
import PlanCompare from "../../catalog/plan-compare";
import AiAgentsSection from "./ai-agents-section";
import HeroLoop from "./hero-loop";
import OrbitHero from "./orbit-hero";
import { classicHeroCopy } from "./hero-classic-copy";

const STEP_ICONS: LucideIcon[] = [GitBranch, Rocket, Zap];

/** Yıllık toplamın aylık karşılığı (ör. 7900/12) kuruşa yuvarlanır; ₺658,333 gibi üç haneli gösterim olmasın. */
const toCents = (value: number) => Math.round(value * 100) / 100;

export default function NovaHome() {
  const { lang, t, pick } = usePreferences();
  const c = motionCopy[lang];
  const s = simpleCopy[lang];
  const hero = classicHeroCopy[lang];
  const freeCopy = freePlanCopy(lang);
  const session = useSessionHint();
  const root = useRef<HTMLElement>(null);
  const [period, setPeriod] = useState<"monthly" | "yearly">("yearly");
  const [currency, setCurrency] = useState<BillingCurrency>(currencyForLanguage(lang));
  // Sunucuda yüklenen katalog kartları ilk HTML'de çizer; istemci yine tazeler.
  const ssrPlans = useLoaderData() as SsrPlanData | null | undefined;
  const plans = useApi(() => api.plans({ category: "container", currency }), [currency], {
    initialData: initialCatalog(ssrPlans, currency),
    keepDataOnError: true,
  });
  const terms = offerCopy(lang);
  const founderPercent = directPurchaseOffer(plans.data?.founderOffer);
  const catalog = plans.data?.plans;
  const freeOpen = Boolean(catalog?.some((plan) => plan.id === "container-free"));
  // No trial any more: the free plan is the card-free entry and Studio is paid from day one.
  const startLabel = freeOpen ? freeCopy.start : t("hero.cta");
  const startPlan = freeOpen ? "container-free" : "container-basic";
  const start = session ? "/clientarea" : `/register?plan=${startPlan}&currency=${currency}`;
  const freeStart: string | null = null;
  const trialLine = freeOpen ? platformOffer(lang).trialNote : null;
  // "2 months free" only when every paid plan's catalog totals really give two free months.
  const paid = (catalog ?? []).filter((plan) => Number(plan.monthly_price) > 0);
  const dealOf = (plan: (typeof paid)[number]) => yearlyDeal(plan, founderPercent);
  const twoMonthsFree = paid.length > 0 && paid.every((plan) => Math.abs(dealOf(plan).months - 2) < 0.02);

  // one-shot reveals; re-runs when the plan cards arrive so late elements are observed too
  useEffect(() => {
    const host = root.current;
    if (!host) return;
    const reveal = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) { entry.target.classList.add("is-in"); reveal.unobserve(entry.target); }
    }), { threshold: 0.12 });
    host.querySelectorAll("[data-reveal]:not(.is-in)").forEach((el) => reveal.observe(el));
    return () => reveal.disconnect();
  }, [plans.data, plans.loading]);

  useEffect(() => {
    const host = root.current;
    if (!host) return;
    host.dataset.motionReady = "true";
    return () => { delete host.dataset.motionReady; };
  }, []);

  return (
    <main ref={root} className="nova">
      {/* ───────── Hero: Orbit scene, main's copy, one primary action, the free plan as a faint link ───────── */}
      <OrbitHero
        lang={lang}
        title={hero.title}
        accent={hero.accent}
        lead={hero.lead}
        aiLine={hero.aiLine}
        session={Boolean(session)}
        start={start}
        startLabel={startLabel}
        panelLabel={t("nav.panel")}
        plansLabel={t("nav.plans")}
        trialLine={trialLine}
        freeStart={freeStart}
        freeAlt={freeCopy.alt}
        freeOpen={freeOpen}
        freePermanent={freeCopy.permanent}
      />
      <section className="orbit-showcase" aria-label={pick({ tr: "Ürün önizlemesi", en: "Product preview", de: "Produktvorschau", fr: "Aperçu du produit", zh: "产品预览" })}>
        <HeroLoop />
      </section>

      {/* ───────── How it works: three cards, title + one short line ───────── */}
      <section id="docker" className="nova-section nova-pipeline" aria-labelledby="process-heading">
        <header className="nova-head" data-reveal>
          <h2 id="process-heading">{s.howTitle}</h2>
        </header>
        <ol className="nova-steps">
          {s.cards.map(([title, body], i) => {
            const Icon = STEP_ICONS[i];
            return (
              <li key={title} id={`publish-step-${i}`} data-reveal style={{ "--i": i } as CSSProperties}>
                <span className="nova-step-head"><span className="nova-step-number">0{i + 1}</span><Icon className="nova-card-icon" size={18} aria-hidden="true" /></span>
                <h3>{title}</h3>
                <p>{body}</p>
              </li>
            );
          })}
        </ol>
      </section>

      {/* ───────── Deploy from a coding assistant (MCP) ───────── */}
      <AiAgentsSection />

      {/* ───────── Proof: the real testimonial and one quiet line ───────── */}
      <section id="live-proof" className="nova-section nova-proof" aria-label={pick({ tr: "Kullanıcı görüşü", en: "Customer voice", de: "Kundenstimme", fr: "Avis client", zh: "用户评价" })}>
        <figure className="nova-quote" data-reveal>
          <blockquote>{c.quote}</blockquote>
          <figcaption>
            <strong>Meltem Tekeli Akdağ</strong>
            <span>{c.role}, {c.disclosure}</span>
          </figcaption>
        </figure>
        <p className="nova-proof-stat" data-reveal><strong>{s.proof.stat}</strong> <span>{s.proof.label}</span></p>
      </section>

      {/* ───────── Pricing (amounts always come from the API) ───────── */}
      <section id="plans" className="nova-section nova-pricing" aria-labelledby="plans-heading">
        <header className="nova-head nova-head-split" data-reveal>
          <h2 id="plans-heading">{s.plansTitle}</h2>
          <div className="nova-plan-controls">
            <span data-track="currency-switch" className="contents"><CurrencySelect value={currency} onChange={setCurrency} /></span>
            <div className="nova-billing" role="group" aria-label={t("plans.monthly")}>
              {(["monthly", "yearly"] as const).map((value) => (
                <button key={value} type="button" aria-pressed={period === value} onClick={() => setPeriod(value)}>
                  {t(value === "monthly" ? "plans.monthly" : "plans.yearly")}
                  {value === "yearly" && twoMonthsFree && <small>{s.twoFree}</small>}
                </button>
              ))}
            </div>
          </div>
        </header>
        {founderPercent > 0 && (
          <p className="nova-founder">
            <span>{t("plans.founderOffer", { percent: founderPercent, count: plans.data?.founderOffer?.remaining ?? 0 })}</span>
          </p>
        )}
        {plans.loading && !plans.data ? (
          <p role="status">{t("common.loading")}</p>
        ) : plans.error ? (
          <p role="alert">{t(plans.error.key, plans.error.vars)}</p>
        ) : (
          <div className="nova-plans">
            {plans.data?.plans.map((plan, planIndex) => {
              const regular = planPrice(plan, period);
              const price = planPrice(plan, period, founderPercent);
              const free = Number(plan.monthly_price) === 0 && Number(plan.yearly_price) === 0;
              const featured = plan.id === "container-standard";
              return (
                <article key={plan.id} className={free ? "is-free" : featured ? "is-featured" : ""} data-reveal style={{ "--i": planIndex } as CSSProperties}>
                  <div className="nova-plan-head">
                  <h3>{typeof plan.name === "string" ? plan.name : plan.name[lang] || plan.name.en}</h3>
                  {!free && founderPercent > 0 && <del className="nova-regular-price">{formatPrice(toCents(regular.monthly), lang, plan.currency)}</del>}
                  <p className="nova-price">{formatPrice(toCents(price.monthly), lang, plan.currency)}<span>{t("plans.perMonth")}</span></p>
                  <p className="nova-plan-cycle">
                    {free ? freeCopy.permanent : period === "yearly" ? terms.annualBilling(formatPrice(price.total, lang, plan.currency)) : terms.monthlyBilling}
                  </p>
                  {!free && period === "yearly" && dealOf(plan).saved > 0 && <p className="nova-plan-save" data-testid="yearly-saving">{s.save(formatPrice(dealOf(plan).saved, lang, plan.currency))}</p>}
                  </div>
                  <ul>
                    {[`${formatPlanCpu(plan.cpu_limit ?? 0, lang)} vCPU`, `${formatPlanMemory(plan.memory_mb ?? 0, lang)} RAM`, `${plan.disk_gb} GB SSD`, t(appQuotaPerPlanKey(plan.app_quota), { count: plan.app_quota })].map((spec) => (
                      <li key={spec}><Check size={16} />{spec}</li>
                    ))}
                  </ul>
                  <Link viewTransition={!session}
                    data-track={`pricing-${plan.id}-cta`}
                    className={`nova-button ${free || featured ? "nova-button-primary" : "nova-button-ghost"}`}
                    to={`${session ? "/clientarea/order" : "/register"}?category=container&plan=${encodeURIComponent(plan.id)}&period=${period}&currency=${currency}`}
                  >
                    {free ? freeCopy.start : t("plans.select")}
                    <i><ArrowUpRight size={17} /></i>
                  </Link>
                </article>
              );
            })}
          </div>
        )}
        {/* Same claims as the catalog cards: an uptime target (no SLA) and unmetered traffic under fair use. */}
        <ul className="nova-infra" data-testid="infra-facts" aria-label={pick({ tr: "Altyapı", en: "Infrastructure", de: "Infrastruktur", fr: "Infrastructure", zh: "基础设施" })}>
          {[
            pick({ tr: "Hızlı sunucular", en: "Fast servers", de: "Schnelle Server", fr: "Serveurs rapides", zh: "高速服务器" }),
            pick({ tr: "10 Gbit ağ bağlantısı", en: "10 Gbit network connection", de: "10-Gbit-Netzanbindung", fr: "Connexion réseau 10 Gbit", zh: "10 Gbit 网络连接" }),
            pick({ tr: "Sınırsız trafik*", en: "Unmetered traffic*", de: "Unbegrenzter Datenverkehr*", fr: "Trafic non facturé au volume*", zh: "不限流量*" }),
            pick({ tr: "%99,9 uptime hedefi", en: "99.9% uptime target", de: "Angestrebte Verfügbarkeit: 99,9 %", fr: "Objectif de disponibilité : 99,9 %", zh: "99.9% 可用性目标" }),
            pick({ tr: "SSD disk", en: "SSD storage", de: "SSD-Speicher", fr: "Stockage SSD", zh: "SSD 存储" }),
          ].map((fact) => <li key={fact}><Check size={15} aria-hidden="true" />{fact}</li>)}
        </ul>
        <p className="nova-infra-note">{pick({ tr: "* Adil kullanım koşulları geçerlidir; sabit bir GB kotası yoktur.", en: "* Fair use applies; there is no fixed GB quota.", de: "* Es gilt Fair Use; eine feste GB-Grenze gibt es nicht.", fr: "* Sous réserve d’un usage raisonnable ; aucun quota fixe en Go.", zh: "* 适用公平使用原则，不设固定流量上限。" })}</p>
        {plans.data && <PlanCompare plans={plans.data.plans} />}
        <p className="nova-note nova-plan-foot" data-testid="plan-fineprint">
          {paid.length > 0 && <><span data-testid="auto-renew-notice">{autoRenewNotice(lang, period)}</span>{" · "}</>}
          {terms.taxNote}{" · "}
          <Link viewTransition data-track="pricing-private-cta" className="nova-textlink" to="/contact">{s.privateLink}</Link>
        </p>
      </section>

      {/* ───────── FAQ ───────── */}
      <section id="faq" className="nova-section nova-faq" aria-labelledby="faq-heading">
        <header className="nova-head" data-reveal>
          <h2 id="faq-heading">{s.faqTitle}</h2>
        </header>
        <div>
          {c.faq.filter(([q, a]) => q && a).map(([q, a], faqIndex) => (
            <details key={q} className="motion-details" data-reveal style={{ "--i": faqIndex } as CSSProperties}>
              <summary>{q}<span className="nova-faq-icon" aria-hidden="true"><Plus size={20} className="nova-plus" /><Minus size={20} className="nova-minus" /></span></summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* ───────── Closing ───────── */}
      <section className="nova-closing">
        <div data-reveal>
          <p className="nova-motto" lang="en">
            <span className="nova-motto-w">Push.</span>
            <span className="nova-motto-line" aria-hidden="true" />
            <span className="nova-motto-w">Deploy.</span>
            <span className="nova-motto-line" aria-hidden="true" />
            <span className="nova-motto-w nova-motto-done">Done.<Check className="nova-motto-check" aria-hidden="true" strokeWidth={3} /></span>
          </p>
          <h2>{hero.closingTitle}</h2>
          <Link viewTransition={!session} data-track="closing-start" to={start} className="nova-button nova-button-primary">
            {session ? t("nav.panel") : startLabel}
            <i><ArrowRight size={18} /></i>
          </Link>
        </div>
      </section>
    </main>
  );
}
