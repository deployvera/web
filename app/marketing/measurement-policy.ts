const SENSITIVE_MEASUREMENT_PATH = /^\/(?:login|register|verify-otp|forgot-password|reset-password)(?:\/|$)/i;

function normalizedPathname(pathname: string) {
  let normalized = pathname.split(/[?#]/, 1)[0] || "/";

  // Router ve proxy katmanları yüzde-kodlamasını farklı aşamalarda çözebilir.
  // Ölçüm kararı ham URL'ye göre verilirse `%72eset-password` gibi bir adres
  // ekranda hassas rotaya dönüşürken izin kontrolünü atlayabilir.
  for (let pass = 0; pass < 8; pass += 1) {
    let decoded: string;
    try {
      decoded = decodeURIComponent(normalized);
    } catch {
      return null;
    }
    if (decoded === normalized) return normalized;
    normalized = decoded;
  }

  // Aşırı iç içe kodlanmış bir yolu ölçmek yerine güvenli biçimde reddet.
  return /%[0-9a-f]{2}/i.test(normalized) ? null : normalized;
}

/**
 * Kimlik doğrulama ve hesap kurtarma adresleri üçüncü taraf ölçümüne
 * gönderilmez. Bu sayfalarda sorgu dizesi kimlik bilgisi veya PII taşıyabilir.
 */
export function allowsThirdPartyMeasurement(pathname: string) {
  const normalized = normalizedPathname(pathname);
  return normalized !== null && !SENSITIVE_MEASUREMENT_PATH.test(normalized);
}

/** Google'a yalnızca aynı origin ve pathname gider; query/hash hiçbir zaman gitmez. */
export function measurementPageLocation(origin: string, pathname: string) {
  const url = new URL(origin);
  const pathOnly = pathname.split(/[?#]/, 1)[0] || "/";
  url.pathname = pathOnly.startsWith("/") ? pathOnly : `/${pathOnly}`;
  url.search = "";
  url.hash = "";
  return `${url.origin}${url.pathname}`;
}
