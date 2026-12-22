import type { UpgradeOffer } from "../api/client";

/**
 * Ücretsiz -> Studio yükseltme indirimi. Tutar burada HESAPLANMAZ; ödenecek tutarı Paddle
 * ödeme ekranı gösterir. Public `/payments/paddle/config` -> `upgradeOffer` yalnızca
 * {active, percent, scope, endsAt} bildirir; İNDİRİM KODU public yanıtta yoktur (host-api#310).
 * Kod müşteriye kişisel e-posta bağlantısıyla (`?discount=KOD`) gider ve sipariş/ödeme
 * sayfalarında URL'den okunur; panel içi bağlantılar koda bağımlı değildir.
 */
const CODE_RE = /^[A-Za-z0-9_-]{3,40}$/;

export function sanitizeDiscountParam(value: string | null | undefined): string | null {
  const code = String(value ?? "").trim();
  return CODE_RE.test(code) ? code : null;
}

export function upgradeOfferActive(offer: UpgradeOffer | null | undefined): offer is UpgradeOffer {
  if (!offer?.active) return false;
  if (offer.endsAt && Date.now() > Date.parse(offer.endsAt)) return false;
  return true;
}

export function upgradeOrderPath(offer: UpgradeOffer | null | undefined): string {
  const base = "/clientarea/order?category=container&plan=container-basic";
  void offer; // kod public config'te yok; indirim yalnız e-posta bağlantısındaki ?discount= ile gelir
  return base;
}

export function upgradeOfferEnds(offer: UpgradeOffer | null | undefined, locale: string): string | null {
  if (!upgradeOfferActive(offer) || !offer.endsAt) return null;
  return new Intl.DateTimeFormat(locale, { dateStyle: "long" }).format(new Date(offer.endsAt));
}

