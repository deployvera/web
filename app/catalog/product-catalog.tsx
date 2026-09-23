import { useState } from "react";
import type { Route } from "./+types/product-catalog";
import PageShell from "../components/page-shell";
import Reveal from "../components/reveal";
import { api, type ApiPlan } from "../api/client";
import { useApi } from "../api/use-api";
import { usePreferences } from "../i18n/context";
import { PRODUCT_CATEGORIES, type ProductCategory } from "../data/products";
import { formatPrice } from "../data/plans";
import { useSessionHint } from "../api/auth";
import { canonicalTag, langFromMatches, ogTags } from "../i18n/meta";
import StructuredData from "../components/structured-data";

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
};

function replace(text: string, vars: Record<string, string | number>) {
  return Object.entries(vars).reduce((value, [key, part]) => value.replaceAll(`{${key}}`, String(part)), text);
}

function validProduct(value: string | undefined): value is ProductSlug {
  return Boolean(value && value in CATEGORY_BY_SLUG);
}

  if (!validProduct(params.product)) {
    throw new Response("Sayfa bulunamadı", { status: 404 });
  }
}

export function meta({ params, matches }: Route.MetaArgs) {
  const slug = validProduct(params.product) ? params.product : "docker";
  const lang = langFromMatches(matches);
  const fallbackName = slug.toUpperCase();
  const entries = slug === "docker" ? {
  } : {
    tr: { title: `${fallbackName} Paketleri — DeployVera`, description: `DeployVera ${fallbackName} paketleri, güncel fiyatlar ve kaynak limitleri.` },
    en: { title: `${fallbackName} Plans — DeployVera`, description: `Current DeployVera ${fallbackName} plans, pricing and resource limits.` },
    zh: { title: `${fallbackName} 套餐 — DeployVera`, description: `DeployVera ${fallbackName} 套餐、最新价格与资源限制。` },
  };
  const entry = entries[lang];
  const path = `/${slug}`;
  return [
    { title: entry.title },
    { name: "description", content: entry.description },
    canonicalTag(path),
    ...ogTags({ title: entry.title, description: entry.description, path, lang }),
  ];
}

  const items = [];
  items.push(replace(pick(copy.apps), { count: plan.app_quota }));
  return items;
}

export default function ProductCatalog() {
  const { product } = useParams();
  const { pick, lang } = usePreferences();
  const sessionUser = useSessionHint();
  const [period, setPeriod] = useState<BillingPeriod>("monthly");
  const productValid = validProduct(product);
  const categoryId = productValid ? CATEGORY_BY_SLUG[product] : "container";
  const category = PRODUCT_CATEGORIES.find((item) => item.id === categoryId) as ProductCategory;
  const Icon = ICON_BY_CATEGORY[categoryId as keyof typeof ICON_BY_CATEGORY];
  const state = useApi(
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
          name: "DeployVera PaaS",
          url: "https://deployvera.com/docker",
      )}
      <section className="relative overflow-hidden border-b border-line bg-bg-2">
        <div className="relative mx-auto max-w-7xl px-5 py-20 text-center sm:px-6 sm:py-28">
          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-fg-muted sm:text-lg">{pick(category.description)}</p>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-fg-subtle">{pick(copy.liveCatalog)}</p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-6 sm:py-28">

            {(state.data?.plans ?? []).map((plan, index) => {
              const price = planPrice(plan, period);
              const discounted = planPrice(plan, period, offerPercent);
              const href = sessionUser ? `/clientarea/order?${query}` : `/register?${query}`;
                <h2 className="pr-20 text-xl font-semibold text-fg">{pick(plan.name)}</h2>
                <div className="mt-7">
                </div>
              </article></Reveal>;
            })}
          </div>
        )}
        {state.data && <div className="mx-auto mt-6 max-w-6xl space-y-2 text-sm leading-relaxed text-fg-muted"><p>{terms.taxNote}</p>{offerOpen && <p>{terms.offerTerms}</p>}</div>}
        {state.data && state.data.plans.every((plan) => !plan.active) && <p className="mx-auto mt-8 max-w-2xl text-center text-sm leading-relaxed text-fg-muted">{pick(copy.unavailable)}</p>}
        <p className="mx-auto mt-10 max-w-3xl text-center text-xs leading-relaxed text-fg-subtle">{pick(copy.fairUse)}</p>
      </section>
    </PageShell>
  );
}
