import { initializePaddle, type Paddle } from "@paddle/paddle-js";
import { requirePaddleEnvironment, type PaddleEnvironment } from "./paddle";

let cachedPromise: Promise<Paddle | null> | null = null;
let cachedKey = "";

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
): Promise<Map<string, PaddlePricePreviewEntry>> {
  const unique = [...new Set(priceIds.filter((id) => typeof id === "string" && id.trim()))];
  const map = new Map<string, PaddlePricePreviewEntry>();
  if (unique.length === 0) return map;

    items: unique.map((priceId) => ({ priceId, quantity: 1 })),
    ...(countryCode && /^[A-Z]{2}$/.test(countryCode) ? { address: { countryCode } } : {}),
  };

  for (const item of items) {
    const id = item?.price?.id;
    const formattedTotal = item?.formattedTotals?.total;
    if (id && formattedTotal) {
    }
  }
  return map;
}

export function openPaddleOverlayCheckout(
  paddle: Paddle,
  options: {
    priceId: string;
    customerId?: string | null;
    customerEmail?: string | null;
    customData?: Record<string, string>;
    successUrl: string;
  },
) {
  const customer = options.customerId
    ? { id: options.customerId }
    : options.customerEmail
      ? { email: options.customerEmail }
      : undefined;

  paddle.Checkout.open({
    items: [{ priceId: options.priceId, quantity: 1 }],
    ...(customer ? { customer } : {}),
    ...(options.customData ? { customData: options.customData } : {}),
  });
}
