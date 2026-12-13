/**
 * Internal kurulumunda görünür metinlerden ürün adlarını ayıklar. Saf ve bağımsız;
 * kullanım yerleri `brand.ts` üzerinden gelir.
 */
export function sanitizeBrandText(text: string, name: string, active: boolean): string {
  if (!active || !text) return text;
  return text
    .replace(/(?:https?:\/\/)?[\w.-]*deployvera\.com\S*/gi, name)
    .replace(/deployvera|veyra/gi, name)
    .replace(/(^|[^\w])Vera(?![\w])/g, `$1${name}`);
}

/** Her alanı süzülmüş kopya; çok dilli metin nesneleri için. */
export function sanitizeBrandCopy<T extends Record<string, unknown>>(copy: T, name: string, active: boolean): T {
  if (!active) return copy;
  return Object.fromEntries(
    Object.entries(copy).map(([key, value]) => [key, typeof value === "string" ? sanitizeBrandText(value, name, true) : value]),
  ) as T;
}
