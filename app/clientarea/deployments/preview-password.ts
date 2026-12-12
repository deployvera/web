const CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@_-";
const LENGTH = 22;

/** Önizleme parolası: tarayıcı kriptosu, 22 karakter (en az 12 / en çok 72 bayt kuralını karşılar). */
export function generatePreviewPassword(): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(LENGTH)), (n) => CHARS[n % CHARS.length]).join("");
}
