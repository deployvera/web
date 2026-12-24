import CurrencySelect from "../components/currency-select";
import {currencyForLanguage,type BillingCurrency} from "../data/currency";
import {FREE_PLAN_ID, freePlanCopy} from "../data/free-plan";
import { useState } from "react";
import ResourceSlider from "../playful/resource-slider";
import { Check, Container, Cpu, Gauge, HardDrive, Network, Server } from "lucide-react";
import { Link, useLoaderData, useParams } from "react-router";
import type { Route } from "./+types/product-catalog";
import PageShell from "../components/page-shell";
import Reveal from "../components/reveal";
import { api, type ApiPlan } from "../api/client";
import { useApi } from "../api/use-api";
import { initialCatalog, type SsrPlanData } from "./plan-catalog";
import { softwareApplicationJsonLd } from "./plan-offers";
import { loadPlanCatalogForRequest } from "./plans.server";
import { usePreferences } from "../i18n/context";
import { formatPlanCpu, formatPlanMemory, type Language } from "../i18n/config";
import { PRODUCT_CATEGORIES, type ProductCategory } from "../data/products";
import { formatPrice } from "../data/plans";
import { autoRenewNotice, directPurchaseOffer, offerCopy, planPrice } from "../data/offer-copy";
import { useSessionHint } from "../api/auth";
import { canonicalTag, langFromMatches, ogTags } from "../i18n/meta";
import StructuredData from "../components/structured-data";
import SetupPackages from "../components/setup-packages";
import PlanCompare from "./plan-compare";

type ProductSlug = "hosting" | "docker" | "vps" | "vds";
type BillingPeriod = "monthly" | "yearly";

const CATEGORY_BY_SLUG: Record<ProductSlug, string> = {
  hosting: "shared",
  docker: "container",
  vps: "vps",
  vds: "vds",
};

const ICON_BY_CATEGORY = {
  shared: HardDrive,
  container: Container,
  vps: Server,
  vds: Cpu,
} as const;

const copy = {
  eyebrow: { tr: "DeployVera altyapısı", en: "DeployVera infrastructure",
 de: "DeployVera-Infrastruktur",
 fr: "Infrastructure DeployVera", zh: "DeployVera 基础设施" },
  liveCatalog: { tr: "Paket fiyatını, ödeme dönemini ve uygulama limitini birlikte karşılaştırın.", en: "Compare plan prices, billing periods and application limits together.",
 de: "Vergleichen Sie gemeinsam Planpreise, Abrechnungszeiten und Anwendungsgrenzen.",
 fr: "Comparez ensemble les prix du plan, les périodes de facturation et les limites d'application.", zh: "同时比较套餐价格、计费周期与应用限制。" },
  monthly: { tr: "Aylık", en: "Monthly",
 de: "Monatlich",
 fr: "Mensuel", zh: "按月" },
  yearly: { tr: "Yıllık", en: "Yearly",
 de: "Jährlich",
 fr: "Annuelle", zh: "按年" },
  perMonth: { tr: "/ ay", en: "/ mo",
 de: "/ mo",
 fr: "/ mo", zh: "/ 月" },
  traffic: { tr: "Ölçüsüz trafik*", en: "Unmetered traffic*",
 de: "Unbegrenzter Datenverkehr*",
 fr: "Trafic non facturé au volume*", zh: "不限流量*" },
  uptime: { tr: "%99,9 hedef uptime", en: "99.9% uptime target",
 de: "Angestrebte Verfügbarkeit: 99,9 %",
 fr: "Objectif de disponibilité : 99,9 %", zh: "99.9% 可用性目标" },
  support: { tr: "İzleme ve teknik destek", en: "Monitoring and technical support",
 de: "Überwachung und technische Unterstützung",
 fr: "Suivi et appui technique", zh: "监控与技术支持" },
  fairUse: { tr: "* Ölçüsüz trafik adil kullanım ve altyapı güvenliği politikasına tabidir; sabit bir GB kotası uygulanmaz.", en: "* Unmetered traffic is subject to fair-use and infrastructure security policies; no fixed GB quota applies.",
 de: "* Unmetered Traffic unterliegt einer Fair-Use- und Infrastruktursicherheitspolitik; es gilt keine feste GB-Quote.",
 fr: "* Le trafic non mesuré est soumis à des politiques d'utilisation équitable et de sécurité de l'infrastructure; aucun quota fixe de GB ne s'applique.", zh: "* 不限流量受公平使用与基础设施安全政策约束，不设置固定 GB 配额。" },
  dockerHeading: { tr: "Docker hosting paketleri", en: "Docker hosting plans",
 de: "Docker-Hosting-Tarife",
 fr: "Forfaits d’hébergement Docker", zh: "Docker 托管套餐" },
  choose: { tr: "Paketi seç", en: "Choose plan",
 de: "Tarif auswählen",
 fr: "Choisir une offre", zh: "选择套餐" },
  soon: { tr: "Yakında", en: "Coming soon",
 de: "Demnächst verfügbar",
 fr: "Bientôt disponible", zh: "即将推出" },
  unavailable: { tr: "Bu ürün hattı henüz siparişe kapalı. Fiyatları inceleyebilir, açıldığında aynı sayfadan satın alabilirsiniz.", en: "This product line is not open for orders yet. Review pricing now and purchase here once enabled.",
 de: "Diese Produktlinie ist noch nicht für Bestellungen geöffnet. Überprüfen Sie jetzt die Preise und kaufen Sie hier einmal aktiviert.",
 fr: "Cette ligne de produits n'est pas encore ouverte pour les commandes. Révisez les prix maintenant et achetez ici une fois activé.", zh: "该产品线暂未开放订购。您可以先查看价格，开放后可在此购买。" },
  apps: { tr: "{count} uygulama/hizmet", en: "Apps/services: {count}",
 de: "Apps/Dienste: {count}",
 fr: "Applications/services : {count}", zh: "{count} 个应用/服务" },
  popular: { tr: "Önerilen", en: "Recommended",
 de: "Empfohlen",
 fr: "Recommandé", zh: "推荐" },
  loading: { tr: "Paketler yükleniyor…", en: "Loading plans…",
 de: "Pläne werden geladen...",
 fr: "Chargement des plans...", zh: "正在加载套餐…" },
  loadError: { tr: "Paketler şu anda yüklenemedi. Lütfen biraz sonra tekrar deneyin.", en: "Plans could not be loaded right now. Please try again shortly.",
 de: "Pläne konnten im Moment nicht geladen werden. Bitte versuchen Sie es in Kürze noch einmal.",
 fr: "Les plans n'ont pas pu être chargés en ce moment. Veuillez réessayer rapidement.", zh: "暂时无法加载套餐，请稍后重试。" },
  autoDeploy: { tr: "Git push → otomatik deploy", en: "Git push → automatic deploy",
 de: "Git Push → automatische Bereitstellung",
 fr: "Git push → déploiement automatique", zh: "Git push → 自动部署" },
};

function replace(text: string, vars: Record<string, string | number>) {
  return Object.entries(vars).reduce((value, [key, part]) => value.replaceAll(`{${key}}`, String(part)), text);
}

function validProduct(value: string | undefined): value is ProductSlug {
  return Boolean(value && value in CATEGORY_BY_SLUG);
}

export async function loader({ params, request }: Route.LoaderArgs): Promise<SsrPlanData> {
  if (!validProduct(params.product)) {
    throw new Response("Sayfa bulunamadı", { status: 404 });
  }
  // Kartlar ve Offer verisi ilk HTML'de de görünsün; istemci aynı isteği yine yapıp tazeler.
  return loadPlanCatalogForRequest(request, { category: CATEGORY_BY_SLUG[params.product], includeUnavailable: true });
}

export function meta({ params, matches }: Route.MetaArgs) {
  const slug = validProduct(params.product) ? params.product : "docker";
  const lang = langFromMatches(matches);
  const fallbackName = slug.toUpperCase();
  const entries = slug === "docker" ? {
    tr: { title: "DeployVera PaaS Fiyatları — Öngörülebilir Docker Paketleri", description: "Uygulamanızı çevrimiçi tutmanın aylık fiyatı sabittir: kullanıma göre artan fatura yok. CPU, RAM, depolama ve uygulama limitleri satın almadan önce görünür." },
    en: { title: "DeployVera PaaS Pricing — Predictable Docker Plans", description: "Keeping your app online costs one fixed price a month: no usage-based bill. CPU, memory, storage and app limits are shown before you buy." },
 de: { title: "DeployVera PaaS-Preise — Planbare Docker-Tarife", description: "Ihre App online zu halten kostet einen festen Preis pro Monat, keine nutzungsabhängige Rechnung. Limits für CPU, RAM, Speicher und Apps sehen Sie vor dem Kauf." },
 fr: { title: "DeployVera PaaS Tarification — Plans Docker prévisibles", description: "Garder votre application en ligne coûte un prix fixe par mois, sans facture à l’usage. Limites de CPU, mémoire, stockage et applications visibles avant l’achat." },
    zh: { title: "DeployVera PaaS 定价 — 可预测的 Docker 套餐", description: "让应用保持在线，每月固定价格，没有按用量计费的账单。购买前即可看到 CPU、内存、存储和应用数量限制。" },
  } : {
    tr: { title: `${fallbackName} Paketleri — DeployVera`, description: `DeployVera ${fallbackName} paketleri, güncel fiyatlar ve kaynak limitleri.` },
    en: { title: `${fallbackName} Plans — DeployVera`, description: `Current DeployVera ${fallbackName} plans, pricing and resource limits.` },
 de: { title: `${fallbackName} Pläne — DeployVera`, description: `Aktuelle DeployVera-${fallbackName}-Pläne mit Preisen und Ressourcenlimits.` },
 fr: { title: `Forfaits ${fallbackName} — DeployVera`, description: `Forfaits DeployVera ${fallbackName} : prix actuels et limites de ressources.` },
    zh: { title: `${fallbackName} 套餐 — DeployVera`, description: `DeployVera ${fallbackName} 套餐、最新价格与资源限制。` },
  };
  const entry = entries[lang];
  const path = `/${slug}`;
  return [
    { title: entry.title },
    // Only /docker has real, orderable content; the other catalog slugs are thin placeholders.
    ...(slug === "docker" ? [] : [{ name: "robots", content: "noindex, follow" }]),
    { name: "description", content: entry.description },
    canonicalTag(path),
    ...ogTags({ title: entry.title, description: entry.description, path, lang }),
  ];
}

function resources(plan: ApiPlan, category: string, pick: ReturnType<typeof usePreferences>["pick"], lang: Language) {
  const items = [];
  if (plan.cpu_limit) items.push(`${formatPlanCpu(plan.cpu_limit, lang)} vCPU`);
  if (plan.memory_mb) items.push(`${formatPlanMemory(plan.memory_mb, lang)} RAM`);
  if (plan.disk_gb) items.push(`${plan.disk_gb} GB SSD`);
  items.push(replace(pick(copy.apps), { count: plan.app_quota }));
  if (category === "container" && plan.id !== FREE_PLAN_ID) items.push(pick(copy.autoDeploy));
  return items;
}

export default function ProductCatalog() {
  const { product } = useParams();
  const { pick, lang } = usePreferences();
  const sessionUser = useSessionHint();
  const [period, setPeriod] = useState<BillingPeriod>("monthly");
  const [recommendedId, setRecommendedId] = useState<string | null>(null);
  const [currency,setCurrency]=useState<BillingCurrency>(currencyForLanguage(lang));
  const productValid = validProduct(product);
  const categoryId = productValid ? CATEGORY_BY_SLUG[product] : "container";
  const category = PRODUCT_CATEGORIES.find((item) => item.id === categoryId) as ProductCategory;
  const Icon = ICON_BY_CATEGORY[categoryId as keyof typeof ICON_BY_CATEGORY];
  const ssrPlans = useLoaderData() as SsrPlanData | null | undefined;
  const state = useApi(
    () => api.plans({ category: categoryId, includeUnavailable: true, currency }),
    [categoryId, lang, currency],
    { initialData: initialCatalog(ssrPlans, currency), keepDataOnError: true },
  );
  const offer = state.data?.founderOffer;
  const terms = offerCopy(lang);
  const offerPercent = directPurchaseOffer(offer);
  const offerOpen = offerPercent > 0;
  const activePlans = (state.data?.plans ?? []).filter((plan) => plan.active);

  if (!productValid) {
    return <PageShell><div className="mx-auto max-w-3xl px-5 py-32 text-center"><h1 className="text-4xl text-fg">404</h1></div></PageShell>;
  }

  return (
    <PageShell>
      {categoryId === "container" && activePlans.length > 0 && (
        <StructuredData value={softwareApplicationJsonLd({
          name: "DeployVera PaaS",
          url: "https://deployvera.com/docker",
          description: "Uygulamanızı GitHub veya GitLab’dan yayına alıp gece gündüz çalışır tutan, sabit aylık fiyatlı yönetilen Docker hosting.",
          plans: activePlans,
          lang,
        })} />
      )}
      <section className="relative overflow-hidden border-b border-line bg-bg-2">
        <div className="absolute left-1/2 top-0 h-80 w-80 -translate-x-1/2 rounded-full bg-accent/15 blur-[110px]" />
        <div className="relative mx-auto max-w-7xl px-5 py-20 text-center sm:px-6 sm:py-28">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-accent/25 bg-accent/10 text-accent"><Icon size={26} /></span>
          <p className="mt-6 nv-mono font-medium text-accent">{pick(copy.eyebrow)}</p>
          <h1 className="mx-auto mt-4 max-w-3xl text-5xl tracking-[-0.055em] text-fg sm:text-7xl">{categoryId === "container" ? pick(copy.dockerHeading) : pick(category.name)}</h1>
          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-fg-muted sm:text-lg">{pick(category.description)}</p>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-fg-subtle">{pick(copy.liveCatalog)}</p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-6 sm:py-28">
        <div className="flex flex-wrap items-center justify-center gap-4"><CurrencySelect value={currency} onChange={setCurrency}/><div className="inline-flex rounded-xl border border-line p-1">{(["monthly", "yearly"] as const).map((value) => <button key={value} type="button" aria-pressed={period === value} onClick={() => setPeriod(value)} className={`rounded-lg px-5 py-2 text-sm font-semibold ${period === value ? "bg-fg text-bg" : "text-fg-muted"}`}>{pick(copy[value])}</button>)}</div></div>

        {categoryId === "container" && activePlans.length > 0 && (
          <ResourceSlider plans={activePlans} period={period} onRecommend={setRecommendedId}
            hrefFor={(plan) => { const query = `category=${categoryId}&plan=${plan.id}&period=${period}&currency=${currency}`; return sessionUser ? `/clientarea/order?${query}` : `/register?${query}`; }} />
        )}

        {state.loading && !state.data ? <p className="py-20 text-center text-fg-muted">{pick(copy.loading)}</p> : state.error ? <p className="py-20 text-center text-danger">{pick(copy.loadError)}</p> : (
          <div className="mx-auto mt-12 grid max-w-6xl gap-5 md:grid-cols-2 xl:grid-cols-4">
            {(state.data?.plans ?? []).map((plan, index) => {
              const price = planPrice(plan, period);
              const discounted = planPrice(plan, period, offerPercent);
              const popular = plan.id === "container-standard";
              const free=plan.id===FREE_PLAN_ID;
              const query = `category=${categoryId}&plan=${plan.id}&period=${period}&currency=${currency}`;
              const href = sessionUser ? `/clientarea/order?${query}` : `/register?${query}`;
              return <Reveal key={plan.id} delay={index * 70} className="h-full"><article data-plan-id={plan.id} className={`relative flex h-full flex-col rounded-[20px] border p-7 ${plan.id === recommendedId ? "pl-recommended " : ""}${popular ? "border-accent/50 bg-surface" : "border-line bg-surface"}`}>
                {popular && <span className="absolute -top-3 left-7 rounded-md bg-brand px-3 py-1 text-[11px] font-semibold text-brand-ink">{pick(copy.popular)}</span>}
                {!plan.active && <span className="absolute right-6 top-6 rounded-md border border-line bg-surface px-3 py-1 text-xs text-fg-muted">{pick(copy.soon)}</span>}
                <h2 className="pr-20 text-xl font-semibold text-fg">{pick(plan.name)}</h2>
                <div className="mt-7">
                  <p className="mb-1 text-xs text-fg-subtle">{free ? freePlanCopy(lang).permanent : `${terms.regularPrice} · ${terms.taxIncluded}`}</p>
                  <span className="text-4xl font-medium tracking-[-0.05em] text-fg">{formatPrice(price.monthly, lang, plan.currency)}</span><span className="ml-1 text-sm text-fg-muted">{free ? "" : period === "yearly" ? terms.monthlyEquivalent : pick(copy.perMonth)}</span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-fg-subtle">{free ? freePlanCopy(lang).scope : period === "yearly" ? terms.annualBilling(formatPrice(price.total, lang, plan.currency)) : terms.monthlyBilling}</p>
                {!free && plan.active && <p data-testid="auto-renew-notice" className="mt-2 text-xs leading-relaxed text-fg-subtle">{autoRenewNotice(lang, period)}</p>}
                {offerOpen && plan.active && !free && <p className="mt-3 rounded-xl border border-accent/20 bg-accent/5 p-3 text-xs leading-relaxed text-fg-muted">{period === "yearly" ? terms.directOfferAnnual(offerPercent, formatPrice(discounted.total, lang, plan.currency)) : terms.directOffer(offerPercent, formatPrice(discounted.monthly, lang, plan.currency))}</p>}
                <ul className="mt-7 flex-1 space-y-3">{resources(plan, categoryId, pick, lang).map((item) => <li key={item} className="flex gap-2.5 text-sm text-fg-muted"><Check size={16} className="mt-0.5 shrink-0 text-accent" />{item}</li>)}<li className="flex gap-2.5 text-sm text-fg-muted"><Network size={16} className="mt-0.5 shrink-0 text-accent" />{pick(copy.traffic)}</li><li className="flex gap-2.5 text-sm text-fg-muted"><Gauge size={16} className="mt-0.5 shrink-0 text-accent" />{pick(copy.uptime)}</li><li className="flex gap-2.5 text-sm text-fg-muted"><Check size={16} className="mt-0.5 shrink-0 text-accent" />{pick(copy.support)}</li></ul>
                {plan.active ? <Link viewTransition={!href.startsWith("/clientarea")} to={href} className={`mt-8 nv-btn ${popular ? "nv-btn-primary" : "nv-btn-ghost"}`}>{pick(copy.choose)}</Link> : <span className="nv-btn nv-btn-ghost mt-8 text-center text-fg-muted">{pick(copy.soon)}</span>}
              </article></Reveal>;
            })}
          </div>
        )}
        {state.data && categoryId === "container" && <PlanCompare plans={state.data.plans.filter((plan) => plan.active)} />}
        {state.data && <div className="mx-auto mt-6 max-w-6xl space-y-2 text-sm leading-relaxed text-fg-muted"><p>{terms.taxNote}</p>{offerOpen && <p>{terms.offerTerms}</p>}</div>}
        {state.data && state.data.plans.every((plan) => !plan.active) && <p className="mx-auto mt-8 max-w-2xl text-center text-sm leading-relaxed text-fg-muted">{pick(copy.unavailable)}</p>}
        {categoryId === "container" && <SetupPackages currency={currency} />}
        <p className="mx-auto mt-10 max-w-3xl text-center text-xs leading-relaxed text-fg-subtle">{pick(copy.fairUse)}</p>
      </section>
    </PageShell>
  );
}
