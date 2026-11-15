import type { BillingCurrency } from "../data/currency";
import type { PlanCatalog } from "./plan-catalog";

/**
 * Sunucu tarafı paket kataloğu okuyucusu.
 *
 * Amaç, tarayıcıda JS çalıştırmayan tarayıcıların (arama ve yapay zeka
 * botları) fiyatları ilk HTML'de görmesi. Bu yüzden:
 *   * kısa bir bellek önbelleği ve eşzamanlı isteklerin birleştirilmesi var
 *     (her sayfa isteği API'ye gitmesin);
 *   * katı bir zaman aşımı var — API yavaşsa sayfa beklemez;
 *   * hiçbir çerez/yetki başlığı gönderilmez (herkese açık katalog);
 *   * her hata `null` döner; sayfa render edilir ve istemci kendi
 *     isteğini yapmaya devam eder. Hata asla sayfayı bozmaz.
 *
 * Bu dosya bilerek `import.meta`/`process` okumaz; ortamdan gelen değerleri
 * `server` katmanı verir, böylece birim testleri doğrudan çalıştırabilir.
 */
export const PLAN_FEED_TTL_MS = 60_000;
/** Hata/zaman aşımı sonrası kısa süre yeniden denemeyiz; yavaş API her isteği 2,5 sn bekletmesin. */
export const PLAN_FEED_FAILURE_TTL_MS = 5_000;
export const PLAN_FEED_TIMEOUT_MS = 2_500;
const MAX_BODY_BYTES = 512 * 1024;
const MAX_ENTRIES = 24;

export type PlanQuery = { category?: string; includeUnavailable?: boolean; currency?: BillingCurrency };

export type PlanFeedOptions = {
  /** Mutlak http(s) API adresi, örn. `https://api.deployvera.com/api`. */
  baseUrl: string;
  /** Ham gövdeyi doğrular; geçersizse `null` (bkz. `parsePlanCatalog`). Dışarıdan verilir ki bu dosya çıplak Node'da da çalışsın. */
  parse: (raw: unknown) => PlanCatalog | null;
  fetchImpl?: typeof fetch;
  now?: () => number;
  ttlMs?: number;
  failureTtlMs?: number;
  timeoutMs?: number;
  onError?: (message: string) => void;
};

type Entry = { value: PlanCatalog | null; expires: number };

/** İstemcideki `api.plans` ile aynı sorgu dizisi. */
export function planQueryString(query: PlanQuery) {
  const params = new URLSearchParams();
  if (query.category) params.set("category", query.category);
  if (query.includeUnavailable) params.set("includeUnavailable", "true");
  if (query.currency) params.set("currency", query.currency);
  return params.size ? `?${params}` : "";
}

export function createPlanFeed(options: PlanFeedOptions) {
  const base = options.baseUrl.replace(/\/+$/, "");
  const fetchImpl = options.fetchImpl ?? fetch;
  const now = options.now ?? Date.now;
  const ttl = options.ttlMs ?? PLAN_FEED_TTL_MS;
  const failureTtl = options.failureTtlMs ?? PLAN_FEED_FAILURE_TTL_MS;
  const timeout = options.timeoutMs ?? PLAN_FEED_TIMEOUT_MS;
  const entries = new Map<string, Entry>();
  const pending = new Map<string, Promise<PlanCatalog | null>>();

  async function request(url: string): Promise<PlanCatalog> {
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;
    // `fetch` iptal sinyalini yok sayan bir uygulama olsa bile süre dolunca bırakırız.
    const expiry = new Promise<never>((_, reject) => {
      timer = setTimeout(() => {
        controller.abort();
        reject(new Error(`timeout after ${timeout}ms`));
      }, timeout);
    });
    const read = (async () => {
      const response = await fetchImpl(url, {
        method: "GET",
        headers: { Accept: "application/json" },
        // Herkese açık katalog: çerez/oturum asla gönderilmez, yönlendirme izlenmez.
        credentials: "omit",
        redirect: "error",
        signal: controller.signal,
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const text = await response.text();
      if (text.length > MAX_BODY_BYTES) throw new Error("response too large");
      const catalog = options.parse(JSON.parse(text));
      if (!catalog) throw new Error("malformed catalog");
      return catalog;
    })();
    read.catch(() => undefined);
    try {
      return await Promise.race([read, expiry]);
    } finally {
      clearTimeout(timer);
    }
  }

  function loadOne(query: PlanQuery): Promise<PlanCatalog | null> {
    const suffix = planQueryString(query);
    const key = suffix;
    const hit = entries.get(key);
    if (hit && hit.expires > now()) return Promise.resolve(hit.value);
    const inFlight = pending.get(key);
    if (inFlight) return inFlight;

    const run = request(`${base}/plans${suffix}`).then(
      (value) => ({ value, ttl }),
      (error: unknown) => {
        options.onError?.(`plans${suffix}: ${error instanceof Error ? error.message : String(error)}`);
        return { value: null, ttl: failureTtl };
      },
    ).then(({ value, ttl: lifetime }) => {
      if (entries.size >= MAX_ENTRIES) entries.delete(entries.keys().next().value!);
      entries.set(key, { value, expires: now() + lifetime });
      return value;
    }).finally(() => pending.delete(key));
    pending.set(key, run);
    return run;
  }

  return {
    async load(query: PlanQuery): Promise<PlanCatalog | null> {
      const result = await loadOne(query);
      // USD fiyatları tanımlanana kadar İngilizce vitrini boş bırakmayan istemci davranışı (api.plans).
      if (query.currency !== "USD" || !result || result.plans.length) return result;
      return loadOne({ ...query, currency: "TRY" });
    },
    clear() {
      entries.clear();
      pending.clear();
    },
  };
}

export type PlanFeed = ReturnType<typeof createPlanFeed>;
