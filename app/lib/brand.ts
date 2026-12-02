import { internalBrandName, internalMode } from "./internal-mode";
import { sanitizeBrandCopy, sanitizeBrandText } from "./brand-text";

export { sanitizeBrandText };

/** Görünen ürün adı: Internal kurulumunda yapılandırılan ad, aksi halde DeployVera. */
export function brandName(): string {
  return internalMode ? internalBrandName : "DeployVera";
}

/** Aynı değer; bileşenlerde okunuşu rahat olsun diye. */
export function useBrand(): string {
  return brandName();
}

export function brandText(text: string): string {
  return sanitizeBrandText(text, internalBrandName, internalMode);
}

export function brandCopy<T extends Record<string, unknown>>(copy: T): T {
  return sanitizeBrandCopy(copy, internalBrandName, internalMode);
}
