export type PaddleEnvironment = "live" | "sandbox";

const VALID_COUNTRY = /^[A-Z]{2}$/;
const IGNORED_COUNTRIES = new Set(["XX", "T1"]);

/**
 * İstek başlıklarından (ör. x-vercel-ip-country, cf-ipcountry) ISO-3166-1 alpha-2
 * ülke kodunu okur. Başlık yoksa veya 'OTHERS'/'XX' gibi bir değer içeriyorsa null
 * döner — böylece Paddle.PricePreview() ziyaretçinin IP'sinden otomatik tespit eder.
 */
export function extractCountryCodeFromHeaders(headers: Headers): string | null {
  const raw = headers.get("x-vercel-ip-country")
    ?? headers.get("cf-ipcountry")
    ?? headers.get("x-country-code")
    ?? "";
  const code = raw.trim().toUpperCase();
  if (!VALID_COUNTRY.test(code) || IGNORED_COUNTRIES.has(code)) return null;
  return code;
}

/**
 * Paddle ortamını doğrular. Tanımsızsa sessizce varsayılan seçilmez;
 * yanlış hesaba istek atılmasını önlemek için açıkça hata fırlatır.
 */
export function requirePaddleEnvironment(value: unknown): PaddleEnvironment {
  const normalized = String(value ?? "").trim().toLowerCase();
  if (normalized === "live" || normalized === "production") return "live";
  if (normalized === "sandbox") return "sandbox";
  throw new Error("Paddle environment must be explicitly configured as 'live' or 'sandbox'");
}
