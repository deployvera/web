import type { UpgradeOffer } from "../api/client";

/**
 */
const CODE_RE = /^[A-Za-z0-9_-]{3,40}$/;

export function sanitizeDiscountParam(value: string | null | undefined): string | null {
  const code = String(value ?? "").trim();
  return CODE_RE.test(code) ? code : null;
}

  if (offer.endsAt && Date.now() > Date.parse(offer.endsAt)) return false;
  return true;
}

export function upgradeOrderPath(offer: UpgradeOffer | null | undefined): string {
  const base = "/clientarea/order?category=container&plan=container-basic";
}

export function upgradeOfferEnds(offer: UpgradeOffer | null | undefined, locale: string): string | null {
  if (!upgradeOfferActive(offer) || !offer.endsAt) return null;
  return new Intl.DateTimeFormat(locale, { dateStyle: "long" }).format(new Date(offer.endsAt));
}

