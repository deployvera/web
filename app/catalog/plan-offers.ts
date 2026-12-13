import type { ApiPlan } from "../api/client";
import type { Language } from "../i18n/config";

/**
 * API paketlerinden schema.org Offer üretimi.
 *
 * Fiyat API'nin değeridir; burada dönüştürme/kur hesabı yoktur. Her sayfa
 * tek para birimi gösterir (TRY/USD/EUR sabit, bağımsız fiyatlardır) ve
 * yapılandırılmış veri sayfada görünen paketlerle aynı kaynaktan gelir.
 * Yalnızca etkin paketler teklif sayılır. `url` kanonik sayfa ya da
 * kayıt adresidir; `?category=…&plan=…` sorgu adresleri kullanılmaz.
 */
export type OfferJsonLd = {
  "@type": "Offer";
  name: string;
  price: string;
  priceCurrency: string;
  availability: "https://schema.org/InStock";
  url: string;
  priceSpecification: {
    "@type": "UnitPriceSpecification";
    price: string;
    priceCurrency: string;
    billingDuration: "P1M";
    unitCode: "MON";
  };
};

/** "199.00" → "199", "0.00" → "0", "3.50" → "3.5". */
export function offerPrice(value: string | number): string {
  return String(Number(value));
}

export function planOffers(plans: readonly ApiPlan[], options: { lang: Language; url: string }): OfferJsonLd[] {
  return plans.filter((plan) => plan.active).map((plan) => {
    const price = offerPrice(plan.monthly_price);
    return {
      "@type": "Offer",
      name: plan.name[options.lang] ?? plan.name.en,
      price,
      priceCurrency: plan.currency,
      availability: "https://schema.org/InStock",
      url: options.url,
      priceSpecification: { "@type": "UnitPriceSpecification", price, priceCurrency: plan.currency, billingDuration: "P1M", unitCode: "MON" },
    };
  });
}

type SoftwareApplicationInput = {
  name: string;
  url: string;
  description: string;
  plans: readonly ApiPlan[];
  lang: Language;
  /** Teklif adresi; verilmezse sayfanın kendi adresi. */
  offerUrl?: string;
};

/** `offers` yalnızca en az bir etkin paket varsa yazılır; boş dizi basılmaz. */
export function softwareApplicationJsonLd(input: SoftwareApplicationInput): Record<string, unknown> {
  const offers = planOffers(input.plans, { lang: input.lang, url: input.offerUrl ?? input.url });
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: input.name,
    applicationCategory: "DeveloperApplication",
    operatingSystem: "Web",
    url: input.url,
    description: input.description,
    ...(offers.length ? { offers } : {}),
  };
}
