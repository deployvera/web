// Bağımlılıksız tutulur (node:test doğrudan içe aktarır); app/data/plans.ts içindeki
// currencyForCountry ile aynı ülke listesini kullanır.
const currencyForCountry = (country?: string | null) =>
  ["tr", "turkey", "turkiye", "türkiye"].includes(String(country || "").trim().toLocaleLowerCase("tr-TR")) ? "TRY" : "USD";

export type PurchaseProfileInput = {
  name?: string | null;
  surname?: string | null;
  country?: string | null;
  city?: string | null;
  zip?: string | null;
  has_phone?: boolean;
  has_address?: boolean;
  has_identity_record?: boolean;
  email_verified?: boolean;
};

/**
 * Yabancı sipariş: ödeme Paddle (USD/EUR, merchant of record) ve ülke
 * Türkiye değil. Sunucudaki `isForeignPaddleOrder` kuralının yansımasıdır;
 * esas denetim host-api'dedir. Ülke bilinmiyorsa katı (TR) kural geçerlidir.
 */
export function isForeignPaddleOrder(country?: string | null, currency?: string | null) {
  if (!String(country ?? "").trim() || currencyForCountry(country) === "TRY") return false;
  const code = String(currency ?? "").trim().toUpperCase() || currencyForCountry(country);
  return code === "USD" || code === "EUR";
}

export function purchaseProfileComplete(profile: PurchaseProfileInput, currency?: string | null) {
  const present = (value?: string | null) => Boolean(value?.trim());
  if (isForeignPaddleOrder(profile.country, currency)) {
    return present(profile.name) && present(profile.surname) && present(profile.country) && profile.email_verified === true;
  }
  return Boolean(
    present(profile.name) &&
      present(profile.surname) &&
      profile.has_phone &&
      profile.has_address &&
      present(profile.city) &&
      present(profile.country) &&
      present(profile.zip),
  );
}
