import { currencyForLanguage, type BillingCurrency } from "../data/currency";
import { languageForRequest } from "../i18n/request-language.server";
import { parsePlanCatalog, type PlanCatalog } from "./plan-catalog";
import { createPlanFeed, type PlanFeed, type PlanQuery } from "./plan-feed";

/**
 * Sunucu tarafı paket kataloğu (SSR). Önbellek/zaman aşımı/doğrulama
 * mantığı `plan-feed.ts` içinde; burada yalnızca ortamdan API adresi
 * çözülür.
 *
 * API adresi istemciyle aynı kaynaktan gelir: `VITE_API_URL` (üretimde
 * derleme zamanında verilir). Verilmemişse üretimde `root.tsx` CSP'deki
 * gibi `https://api.deployvera.com/api`, geliştirmede istemcinin
 * varsayılanı `http://localhost:<VITE_API_PORT|8000>/api`. Bağıl adres
 * (`/api`, yerel dev proxy) sunucudan çağrılamaz: SSR verisi atlanır ve
 * istemci kendi isteğini yapar.
 */
export function serverApiBaseUrl(): string | null {
  const configured = import.meta.env.VITE_API_URL;
  const base = configured
    ? String(configured)
    : import.meta.env.PROD
      ? "https://api.deployvera.com/api"
      : `http://localhost:${import.meta.env.VITE_API_PORT ?? "8000"}/api`;
  return /^https?:\/\//i.test(base) ? base : null;
}

let feed: PlanFeed | null | undefined;

function sharedFeed(): PlanFeed | null {
  if (feed === undefined) {
    const baseUrl = serverApiBaseUrl();
    feed = baseUrl
      ? createPlanFeed({ baseUrl, parse: parsePlanCatalog, onError: (message) => console.warn(`[plans-ssr] ${message}`) })
      : null;
  }
  return feed;
}

/** Hata, zaman aşımı ya da doğrulama başarısızlığında `null`; çağıran sayfa istemci yüklemesine düşer. */
export async function loadPlanCatalog(query: PlanQuery): Promise<PlanCatalog | null> {
  try {
    return (await sharedFeed()?.load(query)) ?? null;
  } catch (error) {
    console.warn("[plans-ssr] unexpected failure", error);
    return null;
  }
}

/** Sayfa dili (istek) için katalog; para birimi dilden türer, istemcideki başlangıç durumuyla aynı. */
export async function loadPlanCatalogForRequest(request: Request, query: Omit<PlanQuery, "currency">) {
  const currency: BillingCurrency = currencyForLanguage(languageForRequest(request));
  return { currency, catalog: await loadPlanCatalog({ ...query, currency }) };
}
