import type { ApiPlan, FounderOffer } from "../api/client";
import type { BillingCurrency } from "../data/currency";

/**
 * Herkese açık paket kataloğunun (`GET /plans`) doğrulanmış hali.
 *
 * Sunucu tarafında yüklenen veri HTML'e ve yapılandırılmış veriye
 * basıldığı için API gövdesine güvenmiyoruz: bozuk bir paket sessizce
 * atılır, tamamen bozuk bir yanıt `null` olur ve sayfa istemci tarafı
 * yüklemesine düşer. Fiyat burada hesaplanmaz; API'nin değeri aynen
 * taşınır.
 */
export type PlanCatalog = { plans: ApiPlan[]; founderOffer: FounderOffer };

const NO_FOUNDER_OFFER: FounderOffer = { total: 0, claimed: 0, remaining: 0, discount_percent: "0" };
const CURRENCY_CODE = /^[A-Z]{3}$/;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const isText = (value: unknown): value is string => typeof value === "string" && value.trim().length > 0;
const isCount = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value) && value >= 0;
const nullableCount = (value: unknown) => value === null || value === undefined || isCount(value);

/** API fiyatı metin ("199.00") gönderir; sayı da kabul edilir, negatif ve sonsuz değerler reddedilir. */
function priceText(value: unknown): string | null {
  const numeric = typeof value === "string" && value.trim() !== "" ? Number(value) : typeof value === "number" ? value : NaN;
  return Number.isFinite(numeric) && numeric >= 0 ? String(value).trim() : null;
}

function nameOf(value: unknown): ApiPlan["name"] | null {
  if (!isRecord(value)) return null;
  const { tr, en, zh, de, fr } = value;
  if (!isText(tr) || !isText(en) || !isText(zh)) return null;
  if ((de !== undefined && !isText(de)) || (fr !== undefined && !isText(fr))) return null;
  return { tr, en, zh, ...(de === undefined ? {} : { de }), ...(fr === undefined ? {} : { fr }) };
}

export function parsePlan(raw: unknown): ApiPlan | null {
  if (!isRecord(raw)) return null;
  const name = nameOf(raw.name);
  const monthly = priceText(raw.monthly_price);
  const yearly = priceText(raw.yearly_price);
  if (!name || monthly === null || yearly === null) return null;
  if (!isText(raw.id) || !isText(raw.category) || (raw.kind !== "CONTAINER" && raw.kind !== "MANUAL")) return null;
  if (typeof raw.currency !== "string" || !CURRENCY_CODE.test(raw.currency)) return null;
  if (typeof raw.active !== "boolean" || !isCount(raw.app_quota)) return null;
  if (!nullableCount(raw.memory_mb) || !nullableCount(raw.disk_gb) || !nullableCount(raw.trial_days)) return null;
  if (raw.cpu_limit !== null && raw.cpu_limit !== undefined && !isText(raw.cpu_limit)) return null;
  return {
    id: raw.id,
    category: raw.category,
    kind: raw.kind,
    name,
    monthly_price: monthly,
    yearly_price: yearly,
    // The API's real annual amount; dropping it made `planPrice` fall back to yearly_price * 12 (290.04 instead of 290).
    yearly_total: priceText(raw.yearly_total),
    currency: raw.currency,
    cpu_limit: (raw.cpu_limit as string | null | undefined) ?? null,
    memory_mb: (raw.memory_mb as number | null | undefined) ?? null,
    disk_gb: (raw.disk_gb as number | null | undefined) ?? null,
    app_quota: raw.app_quota,
    active: raw.active,
    trial_days: (raw.trial_days as number | null | undefined) ?? null,
  };
}

function parseFounderOffer(raw: unknown): FounderOffer {
  if (!isRecord(raw)) return NO_FOUNDER_OFFER;
  const { total, claimed, remaining, discount_percent: percent } = raw;
  const percentNumber = Number(percent);
  if (!isCount(total) || !isCount(claimed) || !isCount(remaining)) return NO_FOUNDER_OFFER;
  if ((typeof percent !== "string" && typeof percent !== "number") || !Number.isFinite(percentNumber)) return NO_FOUNDER_OFFER;
  return { total, claimed, remaining, discount_percent: String(percent) };
}

/** Geçersiz yanıtta `null`; geçerli ama boş katalog boş dizi olarak döner. */
export function parsePlanCatalog(raw: unknown): PlanCatalog | null {
  if (!isRecord(raw) || !Array.isArray(raw.plans)) return null;
  const seen = new Set<string>();
  const plans: ApiPlan[] = [];
  for (const candidate of raw.plans) {
    const plan = parsePlan(candidate);
    if (!plan || seen.has(plan.id)) continue;
    seen.add(plan.id);
    plans.push(plan);
  }
  // Dolu bir liste tamamen bozuksa "katalog boş" demek yanlış olur.
  if (raw.plans.length > 0 && plans.length === 0) return null;
  return { plans, founderOffer: parseFounderOffer(raw.founderOffer) };
}

/** Loader'ın sayfaya verdiği paket: hangi para biriminin istendiği ve (varsa) doğrulanmış katalog. */
export type SsrPlanData = { currency: BillingCurrency; catalog: PlanCatalog | null };

/** Sunucu verisi yalnızca ilk görünen para birimi için geçerlidir; başkası için istemci yüklemesi beklenir. */
export function initialCatalog(data: SsrPlanData | null | undefined, currency: BillingCurrency): PlanCatalog | null {
  return data && data.currency === currency ? data.catalog : null;
}
