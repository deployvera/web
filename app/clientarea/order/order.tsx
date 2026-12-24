import CurrencySelect from "../../components/currency-select";
import { sanitizeDiscountParam } from "../../lib/upgrade-offer-core";
import {billingCurrency, type BillingCurrency} from "../../data/currency";
import LegalConsent, { legalAcceptance } from "../../legal/consent";
import { FREE_PLAN_ID, freePlanCopy } from "../../data/free-plan";
import PlanCompare from "../../catalog/plan-compare";
import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import {
  CalendarDays,
  Check,
  CheckCircle2,
  Cloud,
  Container,
  CreditCard,
  Cpu,
  Globe,
  HardDrive,
  FolderGit2,
  Server,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type { Route } from "./+types/order";
import { langFromMatches, metaFor } from "../../i18n/meta";
import { PRODUCT_CATEGORIES, type ProductIcon } from "../../data/products";
import { api, type ApiPlan, type ApiProfile, type OrderResponse } from "../../api/client";
import { useApi } from "../../api/use-api";
import { apiMessage, type ApiMessage } from "../../api/errors";
import { currencyForCountry, formatPrice } from "../../data/plans";
import { purchaseProfileComplete } from "./purchase-profile";
import { autoRenewNotice, availableTrialPlan, isFreePlan, directPurchaseOffer, founderDiscountTitle, offerCopy, planPrice } from "../../data/offer-copy";
import { usePreferences } from "../../i18n/context";
import { AdminUnlockHint } from "../admin-unlock-context";
import { formatPlanCpu, formatPlanMemory, type Language } from "../../i18n/config";
import { Card, PageHeader, AsyncSection } from "../ui";
import { trackJourney, trackMarketingEvent } from "../../marketing/analytics";
import { internalMode } from "../../lib/internal-mode";
import { appQuotaPerPlanKey } from "../../data/plan-quota";
import { APP_TEMPLATE_CATEGORY, APP_TEMPLATE_COPY } from "../../data/app-templates";
import { AppTemplatesPanel } from "../app-templates-panel";

const COPY = {
  about: { tr: "Bu kategori hakkında", en: "About this category", de: "Über diese Kategorie", fr: "À propos de cette catégorie", zh: "关于此类别" },
  notes: { tr: "Fiyat, vergi ve fatura notları", en: "Pricing, tax and invoice notes", de: "Preis-, Steuer- und Rechnungshinweise", fr: "Notes sur les prix, taxes et factures", zh: "价格、税费与账单说明" },
};

const APPS_CATEGORY_ID = "apps";

export function meta({ matches }: Route.MetaArgs) {
  return metaFor("order", langFromMatches(matches));
}

const ICONS: Record<ProductIcon, typeof Server> = {
  shared: HardDrive,
  vps: Server,
  vds: Cpu,
  container: Container,
  domain: Globe,
  cloud: Cloud,
};

type Period = "monthly" | "yearly";

function cpuAndMemory(plan: ApiPlan, lang: Language) {
  const cpu = plan.cpu_limit ? formatPlanCpu(plan.cpu_limit, lang) : "—";
  const memory = plan.memory_mb ? formatPlanMemory(plan.memory_mb, lang) : "— GB";
  return `${cpu} vCPU · ${memory} RAM`;
}

function planHighlights(plan: ApiPlan, t: ReturnType<typeof usePreferences>["t"], lang: Language) {
  return [
    cpuAndMemory(plan, lang),
    (plan.disk_gb ?? "—") + " GB SSD",
    t(appQuotaPerPlanKey(plan.app_quota), { count: plan.app_quota }),
    t("plans.deployIncluded"),
  ];
}

function InternalProjectCreator() {
  const { pick, lang } = usePreferences();
  const state = useApi(() => api.plans().then((result) => result.plans.filter((plan) => plan.active)), []);
  const [name, setName] = useState("");
  const [creating, setCreating] = useState<string | null>(null);
  const [created, setCreated] = useState<string | null>(null);
  const [error, setError] = useState<ApiMessage | null>(null);

  const create = async (plan: ApiPlan) => {
    setCreating(plan.id);
    setError(null);
    trackJourney("plan_selection", "completed");
    trackJourney("service_creation", "attempted");
    try {
      const { service } = await api.createInternalProject({ planId: plan.id, label: name.trim() });
      trackJourney("service_creation", "completed");
      setCreated(service.id);
    } catch (caught) {
      trackJourney("service_creation", "failed");
      setError(apiMessage(caught));
    } finally {
      setCreating(null);
    }
  };

  if (created) {
    return <div className="mx-auto max-w-lg space-y-6 py-10 text-center">
      <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-success/25 bg-success/12"><CheckCircle2 size={30} className="text-success" /></span>
      <div><h1 className="text-3xl tracking-[-0.035em] text-fg">{pick({ tr: "Proje hazır", en: "Project ready", de: "Projekt bereit", fr: "Projet prêt", zh: "项目已就绪" })}</h1><p className="mt-3 text-sm text-panel-muted">{pick({ tr: "Kaynaklar ayrıldı. Bu projeye en fazla 10 repo/uygulama bağlayabilirsiniz.", en: "Resources are allocated. You can attach up to 10 repositories/apps to this project.", de: "Ressourcen wurden zugewiesen. Bis zu 10 Repositorys/Apps sind möglich.", fr: "Les ressources sont allouées. Jusqu’à 10 dépôts/applications sont possibles.", zh: "资源已分配。此项目最多可连接 10 个仓库/应用。" })}</p></div>
      <Link to={`/clientarea/services/${created}`} className="nv-btn nv-btn-primary inline-flex">{pick({ tr: "Projeyi aç", en: "Open project", de: "Projekt öffnen", fr: "Ouvrir le projet", zh: "打开项目" })}</Link>
    </div>;
  }

  return <div className="space-y-8">
    <PageHeader title={pick({ tr: "Proje oluştur", en: "Create project", de: "Projekt erstellen", fr: "Créer un projet", zh: "创建项目" })} description={pick({ tr: "Projenizin CPU, RAM ve disk kaynağını seçin.", en: "Choose CPU, RAM and disk resources for your project.", de: "Wählen Sie CPU, RAM und Speicher für Ihr Projekt.", fr: "Choisissez le CPU, la RAM et le disque de votre projet.", zh: "请选择项目的 CPU、内存和磁盘资源。" })} />
    <Card className="p-5 sm:p-6"><label className="text-sm font-medium text-fg">{pick({ tr: "Proje adı", en: "Project name", de: "Projektname", fr: "Nom du projet", zh: "项目名称" })}<input value={name} onChange={(event) => setName(event.target.value)} maxLength={120} placeholder="ERP API" className="mt-2 w-full rounded-xl border border-panel-border bg-panel-bg px-4 py-3 text-sm text-fg outline-none focus:border-accent/70" /></label><p className="mt-3 flex items-center gap-2 text-xs text-panel-muted"><FolderGit2 size={14} />{pick({ tr: "Her proje için 10 repo/uygulama hakkı", en: "10 repositories/apps per project", de: "10 Repositorys/Apps pro Projekt", fr: "10 dépôts/applications par projet", zh: "每个项目 10 个仓库/应用" })}</p></Card>
    {error && <p className="text-sm text-danger">{error.key}</p>}
    <AsyncSection state={state}>{(plans: ApiPlan[]) => <div data-tour="order-plans" className="order-plan-grid grid gap-5 md:grid-cols-2">{plans.map((plan) => <Card key={plan.id} className="flex flex-col p-6"><h2 className="text-base font-semibold text-fg">{pick({ tr: "Kaynak profili", en: "Resource profile", de: "Ressourcenprofil", fr: "Profil de ressources", zh: "资源配置" })}</h2><ul className="mt-5 flex-1 space-y-2.5">{[cpuAndMemory(plan, lang), (plan.disk_gb ?? "—") + " GB SSD", pick({ tr: "10 repo / uygulama", en: "10 repositories / apps", de: "10 Repositorys / Apps", fr: "10 dépôts / applications", zh: "10 个仓库 / 应用" })].map((item) => <li key={item} className="flex items-start gap-2 text-sm text-panel-muted"><Check size={15} className="mt-0.5 shrink-0 text-accent" />{item}</li>)}</ul><button type="button" disabled={creating !== null || name.trim().length < 2} onClick={() => void create(plan)} className="nv-btn nv-btn-primary mt-6 w-full disabled:opacity-50">{creating === plan.id ? pick({ tr: "Oluşturuluyor…", en: "Creating…", de: "Wird erstellt…", fr: "Création…", zh: "正在创建…" }) : pick({ tr: "Bu kaynaklarla oluştur", en: "Create with these resources", de: "Mit diesen Ressourcen erstellen", fr: "Créer avec ces ressources", zh: "使用这些资源创建" })}</button></Card>)}</div>}</AsyncSection>
  </div>;
}

function PaidOrder() {
  const { t, pick, lang } = usePreferences();
  const navigate = useNavigate();
  const copy = offerCopy(lang);
  const freeCopy = freePlanCopy(lang);
  const [searchParams] = useSearchParams();

  /*
   * Kategori açıklamaları sunum metnidir ve yerelde kalır. Paket adı,
   * fiyatı, kaynak limitleri, kota, deneme süresi ve satın alınabilirlik
   * ise yalnızca API kataloğundan gelir.
   */
  const [currency,setCurrency] = useState<BillingCurrency | null>(()=>searchParams.has("currency")?billingCurrency(searchParams.get("currency")):null);
  const state = useApi(async () => {
    const [{ user: profile }, { claimed: trialClaimed }, { services }] = await Promise.all([api.me(), api.trialStatus(), api.services()]);
    const { plans, founderOffer } = await api.plans({ currency: currency ?? currencyForCountry(profile.country) });
    return { plans, founderOffer, profile, trialClaimed, services };
  }, [currency]);
  const existingFree = state.data?.services.find(service => service.plan_id === FREE_PLAN_ID && !service.shared_access && service.status !== "TERMINATED");
  const canPurchase = state.data ? purchaseProfileComplete(state.data.profile, currency ?? currencyForCountry(state.data.profile.country)) : false;
  const offerPercent = Math.max(Number(state.data?.profile.discount_percent ?? 0), directPurchaseOffer(state.data?.founderOffer));
  const offerOpen = offerPercent > 0;

  const requestedCategory = searchParams.get("category");
  const requestedPlan = searchParams.get("plan");
  // Yükseltme kuponu: yalnızca iletilir; tutarı Paddle belirler, geçersizse sunucu yok sayar.
  const discountParam = sanitizeDiscountParam(searchParams.get("discount"));
  const [categoryId, setCategoryId] = useState(
    requestedCategory === APPS_CATEGORY_ID || PRODUCT_CATEGORIES.some((c) => c.id === requestedCategory)
      ? requestedCategory!
      : "container",
  );
  const [period, setPeriod] = useState<Period>(
    searchParams.get("period") === "yearly" ? "yearly" : "monthly",
  );
  const [acceptedPlans,setAcceptedPlans] = useState<Record<string,boolean>>({});
  useEffect(()=>setAcceptedPlans({}),[currency,period]);
  const [ordering, setOrdering] = useState<string | null>(null);
  const [error, setError] = useState<ApiMessage | null>(null);
  const [placed, setPlaced] = useState<(OrderResponse & { planName: string }) | null>(null);
  const [trialing, setTrialing] = useState<string | null>(null);
  const [trialPlaced, setTrialPlaced] = useState<{ planName: string; days: number; serviceId?: string } | null>(null);

  const appsSelected = categoryId === APPS_CATEGORY_ID;
  const category = PRODUCT_CATEGORIES.find((item) => item.id === categoryId) ?? PRODUCT_CATEGORIES.find((item) => item.id === "container")!;
  const categoryPlans = (state.data?.plans ?? []).filter((plan) => plan.category === categoryId);
  const trialPlan = categoryId === "container" ? availableTrialPlan(categoryPlans) : undefined;
  const trialDays = Number(trialPlan?.trial_days ?? 0);
  const showTrialSpotlight = Boolean(trialPlan && state.data?.trialClaimed === false);

  const order = async (planId: string, planName: string) => {
    if (planId === FREE_PLAN_ID && existingFree) { navigate(`/clientarea/services/${existingFree.id}`); return; }
    if (!acceptedPlans[planId]) { setError({key:"auth.termsError"}); return; }
    if (planId !== FREE_PLAN_ID && !canPurchase) {
      setError({ key: "err.purchaseProfileIncomplete" });
      return;
    }
    setOrdering(planId);
    setError(null);
    trackJourney("plan_selection", "completed");
    trackJourney("service_creation", "attempted");
    try {
      if (planId === FREE_PLAN_ID) {
        const { service } = await api.activateFreePlan(legalAcceptance(acceptedPlans[planId]));
        trackJourney("service_creation", "completed");
        navigate(`/clientarea/deployments/new?service=${service.id}`);
        return;
      }
      const response = await api.order({
        legalAcceptance: legalAcceptance(acceptedPlans[planId]),
        currency: billingCurrency(state.data?.plans.find(p=>p.id===planId)?.currency),
        planId,
        billingCycle: period === "yearly" ? "YEARLY" : "MONTHLY",
      });
      trackJourney("service_creation", "completed");
      setPlaced({ ...response, planName });
    } catch (caught) {
      trackJourney("service_creation", "failed");
      setError(apiMessage(caught));
    } finally {
      setOrdering(null);
    }
  };

  // A trial creates a real service and is therefore subject to the same
  // identity and contact requirements as a paid order.
  const startTrial = async (planId: string, planName: string, days: number) => {
    if (!canPurchase) {
      navigate(`/clientarea/profile?returnTo=${encodeURIComponent(`/clientarea/order${searchParams.size ? `?${searchParams}` : ""}`)}`);
      return;
    }
    setTrialing(planId);
    setError(null);
    trackJourney("plan_selection", "completed");
    trackJourney("service_creation", "attempted");
    try {
      const { service } = await api.startTrial({ planId });
      trackJourney("service_creation", "completed");
      trackMarketingEvent("trial_started", { plan_id: planId });
      setTrialPlaced({ planName, days, serviceId: service?.id });
    } catch (caught) {
      trackJourney("service_creation", "failed");
      setError(apiMessage(caught));
    } finally {
      setTrialing(null);
    }
  };

  if (trialPlaced) {
    return (
      <div className="mx-auto max-w-2xl space-y-6 py-10 text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-success/25 bg-success/12">
          <CheckCircle2 size={30} className="text-success" />
        </span>
        <div>
          <h1 className="text-2xl tracking-[-0.035em] text-fg sm:text-3xl">
            {t("sv.trialStartedTitle")}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-panel-muted">
            {t("sv.trialStartedLead", { plan: trialPlaced.planName, days: trialPlaced.days })}
          </p>
        </div>
        <div className="flex flex-col justify-center gap-2 sm:flex-row">
          <Link
            to={trialPlaced.serviceId ? `/clientarea/deployments/new?service=${trialPlaced.serviceId}` : "/clientarea/deployments/new"}
            className="nv-btn nv-btn-primary "
          >
            {t("sv.deployFirstApp")}
          </Link>
          <Link
            to="/clientarea/services"
            className="nv-btn nv-btn-ghost "
          >
            {t("sv.goToServices")}
          </Link>
          <button
            type="button"
            onClick={() => setTrialPlaced(null)}
            className="nv-btn nv-btn-ghost "
          >
            {t("sv.orderMore")}
          </button>
        </div>
      </div>
    );
  }

  if (placed) {
    return (
      <div className="mx-auto max-w-lg space-y-6 py-10 text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-success/25 bg-success/12">
          <CheckCircle2 size={30} className="text-success" />
        </span>
        <div>
          <h1 className="text-2xl tracking-[-0.035em] text-fg sm:text-3xl">
            {t("sv.orderedTitle")}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-panel-muted">
            {/*
              Ödenmiş sipariş (yönetici hesabında ₺0) için "ödemeyi tamamlayın"
              demek yanlış olurdu; hizmet zaten açıldı.
            */}
            {placed.invoice.paid
              ? t("sv.orderedPaidLead", { plan: placed.planName })
              : t("sv.orderedLead", { plan: placed.planName })}
          </p>
        </div>

        <Card className="p-5 text-left">
          <dl className="space-y-3 text-sm">
            <div className="flex items-center justify-between gap-4">
              <dt className="text-panel-muted">{t("pa.colInvoiceNo")}</dt>
              <dd className="font-mono text-fg">{placed.invoice.number}</dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-panel-muted">{t("iv.total")}</dt>
              <dd className="font-semibold text-fg">
                {formatPrice(Number(placed.invoice.total) || 0, lang, placed.service.currency)}
              </dd>
            </div>
            {placed.complimentary && (
              <p className="text-xs leading-relaxed text-panel-muted">{t("sv.complimentary")}</p>
            )}
            {!placed.complimentary && Number(placed.service.discount_percent) > 0 && (
              <p className="text-xs leading-relaxed text-accent">
                {t("plans.founderOfferApplied", { percent: Number(placed.service.discount_percent) })}
              </p>
            )}
          </dl>
        </Card>

        <div className="flex flex-col justify-center gap-2 sm:flex-row">
          <Link
            to={
              placed.invoice.paid
                ? `/clientarea/invoices/${placed.invoice.id}`
                : `/clientarea/invoices/${placed.invoice.id}/pay${discountParam ? `?discount=${encodeURIComponent(discountParam)}` : ""}`
            }
            className="nv-btn nv-btn-primary "
          >
            {placed.invoice.paid ? t("sv.goToInvoice") : t("pa.payNow")}
          </Link>
          <button
            type="button"
            onClick={() => setPlaced(null)}
            className="nv-btn nv-btn-ghost "
          >
            {t("sv.orderMore")}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <PageHeader title={t("sv.orderTitle")} description={t("sv.orderLead")} />

      {offerOpen && (
        <Card className="flex items-start gap-3 border-accent/30 bg-accent/10 p-4 text-sm leading-relaxed text-fg">
          <Sparkles size={18} className="mt-0.5 shrink-0 text-accent" />
          <p>{copy.offerTerms}</p>
        </Card>
      )}

      {!canPurchase && state.data && (
        <Card className="flex flex-col gap-4 border-accent/30 bg-accent/10 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <ShieldCheck size={21} className="mt-0.5 shrink-0 text-accent" />
            <div>
              <h2 className="text-sm font-semibold text-fg">{t("sv.profileRequiredTitle")}</h2>
              <p className="mt-1 text-sm leading-relaxed text-panel-muted">{freeCopy.paidProfile}</p>
            </div>
          </div>
          <Link
            to="/clientarea/profile"
            className="shrink-0 rounded-full bg-brand px-5 py-2.5 text-center text-xs font-medium text-brand-ink transition-colors hover:bg-brand-dark"
          >
            {t("sv.profileRequiredCta")}
          </Link>
        </Card>
      )}

      <div data-tour="order-category" className="flex flex-wrap gap-2">
        {PRODUCT_CATEGORIES.map((item) => {
          const Icon = ICONS[item.icon];
          const selected = item.id === categoryId;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setCategoryId(item.id)}
              aria-pressed={selected}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-medium transition-colors ${
                selected
                  ? "border-accent/50 bg-accent/10 text-accent"
                  : "border-panel-border bg-panel-card text-fg-muted hover:text-fg"
              }`}
            >
              <Icon size={15} />
              {pick(item.name)}
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setCategoryId(APPS_CATEGORY_ID)}
          aria-pressed={appsSelected}
          className={`inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-medium transition-colors ${
            appsSelected
              ? "border-brand/50 bg-brand/10 text-brand"
              : "border-panel-border bg-panel-card text-fg-muted hover:text-fg"
          }`}
        >
          <Sparkles size={15} />
          {pick(APP_TEMPLATE_CATEGORY)}
        </button>
      </div>

      {appsSelected && (
        <Card className="p-5">
          <h2 className="mb-3 text-base font-semibold text-fg">{pick(APP_TEMPLATE_COPY.heading)}</h2>
          <AppTemplatesPanel />
        </Card>
      )}

      {!appsSelected && <details className="calm-section">
        <summary>{pick(COPY.about)}</summary>
        <p className="text-sm leading-relaxed text-panel-muted">{pick(category.description)}</p>
        {category.highlight && (
          <p className="mt-3 flex items-start gap-2 text-sm leading-relaxed text-accent">
            <Container size={16} className="mt-0.5 shrink-0" />
            {pick(category.highlight)}
          </p>
        )}
      </details>}

      {showTrialSpotlight && trialPlan && (
        <section className="trial-spotlight relative overflow-hidden rounded-2xl border border-accent/45 p-5 shadow-xl shadow-accent/10 sm:p-7">
          <div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-16 h-52 w-52 rounded-full bg-accent/25 blur-3xl" />
          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="trial-spotlight__accent inline-flex items-center gap-1.5 rounded-full border border-accent/35 bg-accent/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em]"><Sparkles size={13} />{t("sv.trialSpotlightEyebrow")}</p>
              <h2 className="trial-spotlight__title mt-3 text-2xl font-semibold tracking-[-0.035em] sm:text-3xl">{t("sv.trialSpotlightTitle", { days: trialDays })}</h2>
              <p className="trial-spotlight__copy mt-2 max-w-2xl text-sm leading-relaxed">{t("sv.trialSpotlightLead", { plan: pick(trialPlan.name) })}</p>
              <div className="trial-spotlight__copy mt-3 max-w-2xl space-y-2 text-sm leading-relaxed">
                <p>{copy.trialScope(trialPlan.app_quota)}</p>
                <p className="font-medium">{copy.trialRenewal(formatPrice(Number(trialPlan.monthly_price), lang, trialPlan.currency))}</p>
                <p>{copy.trialPayment}</p>
                <Link to="/#offer-scope" className="inline-block underline underline-offset-4">{copy.scopeLink}</Link>
              </div>
              <div className="trial-spotlight__copy mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs">
                <span className="inline-flex items-center gap-1.5"><CalendarDays size={15} className="trial-spotlight__accent" />{t("sv.trialSpotlightLength", { days: trialDays })}</span>
                <span className="inline-flex items-center gap-1.5"><CreditCard size={15} className="trial-spotlight__accent" />{t("sv.trialSpotlightCard")}</span>
              </div>
            </div>
            <button
              type="button"
              disabled={trialing === trialPlan.id}
              onClick={() => void startTrial(trialPlan.id, pick(trialPlan.name), trialDays)}
              className={`nv-btn ${canPurchase ? "nv-btn-primary" : "nv-btn-ghost"} shrink-0 disabled:cursor-not-allowed disabled:opacity-55`}
            >
              {trialing === trialPlan.id ? t("auth.pending") : !canPurchase ? t("sv.profileRequiredCta") : t("sv.trialSpotlightCta")}
            </button>
          </div>
        </section>
      )}

      <div className="inline-flex items-center gap-1 rounded-full border border-panel-border bg-panel-card p-1.5">
        {(["monthly", "yearly"] as const).map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => setPeriod(option)}
            aria-pressed={period === option}
            className={`rounded-full px-5 py-2 text-sm font-medium transition-colors ${
              period === option ? "bg-fg text-bg" : "text-fg-muted hover:text-fg"
            }`}
          >
            {t(option === "monthly" ? "sv.monthly" : "sv.yearly")}
          </button>
        ))}
      </div>

      <details className="calm-section">
        <summary>{pick(COPY.notes)}</summary>
        <div className="space-y-2 text-sm leading-relaxed text-panel-muted">
          <p>{freeCopy.resources}</p>
          <p>{copy.taxNote}</p>
          <p>{copy.invoiceBeforePayment}</p>
        </div>
      </details>

      {error && <p className="text-sm text-danger">{t(error.key, error.vars)}<AdminUnlockHint errorKey={error.key} /></p>}

      <CurrencySelect value={currency ?? billingCurrency(state.data?.plans[0]?.currency)} onChange={setCurrency}/>
      {!appsSelected && <AsyncSection state={state}>
        {() => (
          <div data-tour="order-plans" className="order-plan-grid grid gap-5 md:grid-cols-2">
            {categoryPlans.length === 0 && (
              <Card className="p-6 text-sm text-panel-muted sm:col-span-2 lg:col-span-3">
                {t("sv.comingSoon")}
              </Card>
            )}
            {categoryPlans.map((plan: ApiPlan) => {
              const price = planPrice(plan, period);
              const discounted = planPrice(plan, period, offerPercent);
              const ownedFree = plan.id === FREE_PLAN_ID ? existingFree : undefined;
              const busy = ordering === plan.id;
              const trialBusy = trialing === plan.id;
              const popular = plan.id === "container-standard";
              const trialEligible = plan.id === trialPlan?.id && state.data?.trialClaimed === false;

              return (
                <Card
                  key={plan.id}
                  className={`relative flex flex-col p-6 ${
                    requestedPlan === plan.id
                      ? "border-accent/70 ring-2 ring-accent/15"
                      : popular
                        ? "border-accent/45"
                        : "hover:border-line-strong"
                  }`}
                >
                  {popular && (
                    <span className="absolute -top-3 left-6 inline-flex items-center gap-1.5 rounded-full bg-brand px-3 py-1 text-[11px] font-semibold text-brand-ink">
                      <Sparkles size={12} />
                      {t("sv.popular")}
                    </span>
                  )}

                  <h2 className="text-base font-semibold tracking-[-0.02em] text-fg">
                    {pick(plan.name)}
                  </h2>

                  <div className="mt-4">
                    <p className="text-xs text-panel-muted">{isFreePlan(plan) ? freeCopy.permanent : `${copy.regularPrice} · ${copy.taxIncluded}`}</p>
                    {offerOpen && !isFreePlan(plan) && <p className="mt-3 text-xs font-medium text-accent">{founderDiscountTitle(lang, offerPercent)} · <del className="text-panel-muted">{formatPrice(price.monthly, lang, plan.currency)}</del></p>}
                    <div className="mt-1 flex flex-wrap items-baseline gap-1.5">
                      <span className="text-3xl font-medium tracking-[-0.04em] text-fg">{formatPrice(discounted.monthly, lang, plan.currency)}</span>
                      <span className="text-sm text-panel-muted">{period === "yearly" ? copy.monthlyEquivalent : t("plans.perMonth")}</span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-panel-muted">{isFreePlan(plan) ? freeCopy.scope : period === "yearly" ? copy.annualBilling(formatPrice(discounted.total, lang, plan.currency)) : copy.monthlyBilling}</p>
                    {offerOpen && !isFreePlan(plan) && <p className="mt-3 rounded-xl border border-accent/20 bg-accent/5 p-3 text-xs leading-relaxed text-panel-muted">{period === "yearly" ? copy.directOfferAnnual(offerPercent, formatPrice(discounted.total, lang, plan.currency)) : copy.directOffer(offerPercent, formatPrice(discounted.monthly, lang, plan.currency))}</p>}
                  </div>

                  <ul className="mt-5 flex-1 space-y-2.5">
                    {planHighlights(plan, t, lang).map((spec) => (
                      <li
                        key={spec}
                        className="flex items-start gap-2 text-sm text-panel-muted"
                      >
                        <Check size={15} className="mt-0.5 shrink-0 text-accent" />
                        <span>{spec}</span>
                      </li>
                    ))}
                  </ul>

                  {trialEligible && <p className="mt-5 text-xs leading-relaxed text-panel-muted">{copy.afterTrial(formatPrice(Number(plan.monthly_price), lang, plan.currency))}</p>}
                  {trialEligible && (
                    <button
                      type="button"
                      disabled={trialBusy}
                      onClick={() =>
                        void startTrial(plan.id, pick(plan.name), plan.trial_days!)
                      }
                      className="nv-btn nv-btn-ghost mt-2 w-full disabled:cursor-not-allowed disabled:opacity-55"
                    >
                      {trialBusy
                        ? t("auth.pending")
                        : t("sv.startTrial", { days: plan.trial_days! })}
                    </button>
                  )}

                  {isFreePlan(plan) && <p className="mt-5 text-sm leading-relaxed text-panel-muted">{freeCopy.accountLimit}{ownedFree && <> {freeCopy.existing}</>}</p>}
                  {!ownedFree && <div className="mt-5 border-t border-panel-border pt-4"><LegalConsent context={isFreePlan(plan)?"SERVICE_FREE":"SERVICE_PAID"} accepted={Boolean(acceptedPlans[plan.id])} onAcceptedChange={checked=>setAcceptedPlans(previous=>({...previous,[plan.id]:checked}))}/></div>}
                  {!isFreePlan(plan) && <p data-testid="auto-renew-notice" className="mt-4 text-xs leading-relaxed text-panel-muted">{autoRenewNotice(lang, period)}</p>}
                  <button
                    type="button"
                    disabled={busy || (!ownedFree && !acceptedPlans[plan.id]) || (!isFreePlan(plan) && !canPurchase)}
                    onClick={() => void order(plan.id, pick(plan.name))}
                    className={`w-full rounded-full px-5 py-2.5 text-sm font-medium transition-all disabled:cursor-not-allowed disabled:opacity-55 disabled:hover:scale-100 enabled:hover:scale-[1.02] enabled:active:scale-95 ${
                      trialEligible
                        ? "mt-2 border border-panel-border bg-panel-bg text-fg enabled:hover:bg-panel-hover"
                        : `mt-6 ${
                            popular && canPurchase && !showTrialSpotlight
                              ? "bg-brand text-brand-ink enabled:hover:bg-brand-dark"
                              : "border border-panel-border bg-panel-bg text-fg enabled:hover:bg-panel-hover"
                          }`
                    }`}
                  >
                    {busy
                      ? t("auth.pending")
                      : ownedFree
                        ? freeCopy.openExisting
                      : isFreePlan(plan)
                        ? freeCopy.activate
                      : !canPurchase
                        ? t("sv.profileRequiredCta")
                        : trialEligible
                          ? t("sv.buyDirectly")
                          : t("sv.choose")}
                  </button>
                </Card>
              );
            })}
          </div>
        )}
      </AsyncSection>}
      {!appsSelected && categoryId === "container" && <PlanCompare plans={categoryPlans} />}
      <p className="text-xs leading-relaxed text-panel-muted" data-testid="multi-plan-note">{t("plans.multiNote")}</p>
    </div>
  );
}

export default function Order() {
  return internalMode ? <InternalProjectCreator /> : <PaidOrder />;
}
