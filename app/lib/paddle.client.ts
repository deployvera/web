import { initializePaddle, type Paddle } from "@paddle/paddle-js";
import { requirePaddleEnvironment, type PaddleEnvironment } from "./paddle";
import { trackJourney } from "../marketing/analytics";

let cachedPromise: Promise<Paddle | null> | null = null;
let cachedKey = "";
let checkoutCompleted = false;

/**
 * Ödeme penceresi tepkisi: açıldı → entered, tamamlandı → completed, tamamlanmadan kapandı → left (terk).
 * Yalnız aşama + durum gider (rıza yoksa trackJourney zaten hiçbir şey yollamaz); tutar/kart/müşteri verisi yok.
 */
function onCheckoutEvent(event: { name?: string }) {
  if (event?.name === "checkout.loaded") { checkoutCompleted = false; trackJourney("checkout", "entered"); }
  else if (event?.name === "checkout.completed") { checkoutCompleted = true; trackJourney("checkout", "completed"); }
  else if (event?.name === "checkout.closed" && !checkoutCompleted) trackJourney("checkout", "left");
}

export async function getPaddleClient(environmentRaw: unknown, tokenRaw: unknown): Promise<Paddle> {
  const environment: PaddleEnvironment = requirePaddleEnvironment(environmentRaw);
  const token = String(tokenRaw ?? "").trim();
  if (!token) {
    throw new Error("Paddle client token is not configured");
  }
  const key = `${environment}:${token}`;
  if (!cachedPromise || cachedKey !== key) {
    cachedKey = key;
    const sdkEnv = environment === "live" ? "production" : "sandbox";
    cachedPromise = initializePaddle({ environment: sdkEnv, token, eventCallback: onCheckoutEvent }).then((instance) => instance ?? null);
  }
  const paddle = await cachedPromise;
  if (!paddle) {
    throw new Error("Paddle.js could not be initialized");
  }
  return paddle;
}

export interface PaddlePricePreviewEntry {
  priceId: string;
  formattedTotal: string;
  regularFormattedTotal?: string;
  currencyCode: string;
}

/**
 * Paddle.PricePreview() çağırır ve Paddle'ın döndürdüğü hazır `formattedTotals.total`
 * metnini olduğu gibi döndürür (ön yüzde fiyat hesabı/biçimlendirme yapılmaz).
 */
export async function previewPaddlePrices(
  paddle: Paddle,
  priceIds: string[],
  countryCode?: string | null,
  discountId?: string | null,
): Promise<Map<string, PaddlePricePreviewEntry>> {
  const unique = [...new Set(priceIds.filter((id) => typeof id === "string" && id.trim()))];
  const map = new Map<string, PaddlePricePreviewEntry>();
  if (unique.length === 0) return map;

  const baseRequest: Parameters<Paddle["PricePreview"]>[0] = {
    items: unique.map((priceId) => ({ priceId, quantity: 1 })),
    ...(countryCode && /^[A-Z]{2}$/.test(countryCode) ? { address: { countryCode } } : {}),
  };

  const cleanDiscountId = typeof discountId === "string" && discountId.trim() ? discountId.trim() : null;
  const [primaryResult, regularResult] = cleanDiscountId
    ? await Promise.all([
        paddle.PricePreview({ ...baseRequest, discountId: cleanDiscountId }),
        paddle.PricePreview(baseRequest).catch(() => null),
      ])
    : [await paddle.PricePreview(baseRequest), null];

  const regularMap = new Map<string, string>();
  for (const item of regularResult?.data?.details?.lineItems ?? []) {
    if (item?.price?.id && item?.formattedTotals?.total) {
      regularMap.set(item.price.id, item.formattedTotals.total);
    }
  }

  const items = primaryResult?.data?.details?.lineItems ?? [];
  const currencyCode = primaryResult?.data?.currencyCode ?? "";
  for (const item of items) {
    const id = item?.price?.id;
    const formattedTotal = item?.formattedTotals?.total;
    if (id && formattedTotal) {
      const regularFormattedTotal = regularMap.get(id);
      map.set(id, {
        priceId: id,
        formattedTotal,
        ...(regularFormattedTotal && regularFormattedTotal !== formattedTotal ? { regularFormattedTotal } : {}),
        currencyCode,
      });
    }
  }
  return map;
}

export function openPaddleOverlayCheckout(
  paddle: Paddle,
  options: {
    priceId: string;
    discountId?: string | null;
    discountCode?: string | null;
    customerId?: string | null;
    customerEmail?: string | null;
    customData?: Record<string, string>;
    successUrl: string;
    /** Verilirse ödeme formu bu sınıf adlı öğenin içine gömülür (yönlendirme/pencere yok); verilmezse açılır pencere. */
    inlineTarget?: string;
  },
) {
  const customer = options.customerId
    ? { id: options.customerId }
    : options.customerEmail
      ? { email: options.customerEmail }
      : undefined;

  paddle.Checkout.open({
    items: [{ priceId: options.priceId, quantity: 1 }],
    ...(options.discountCode ? { discountCode: options.discountCode } : options.discountId ? { discountId: options.discountId } : {}),
    ...(customer ? { customer } : {}),
    ...(options.customData ? { customData: options.customData } : {}),
    settings: options.inlineTarget
      ? {
          displayMode: "inline",
          variant: "one-page",
          frameTarget: options.inlineTarget,
          frameInitialHeight: 480,
          frameStyle: "width: 100%; min-width: 312px; background-color: transparent; border: none;",
          successUrl: options.successUrl,
        }
      : {
          displayMode: "overlay",
          variant: "one-page",
          successUrl: options.successUrl,
        },
  });
}
