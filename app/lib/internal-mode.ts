// Node birim testlerinde `import.meta.env` yoktur; Vite derlemesinde bu ifade değişkenlerle değiştirilir.
const env: Record<string, string | undefined> = (import.meta as unknown as { env?: Record<string, string | undefined> }).env ?? {};
/** Build-time UI companion to the API's authoritative INTERNAL_MODE guard. */
export const internalMode = env.VITE_INTERNAL_MODE === "true";
export const internalEmailDomain = String(env.VITE_INTERNAL_ALLOWED_EMAIL_DOMAIN || "example.com")
  .trim()
  .toLowerCase()
  .replace(/^@/, "");

export const isAllowedInternalEmail = (email: string) =>
  email.trim().toLowerCase().endsWith(`@${internalEmailDomain}`);

/** Dahili kurulumda görünen ürün adı (build-time). Boş bırakılırsa "Internal Workspace". */
export const internalBrandName =
  String(env.VITE_INTERNAL_BRAND_NAME || "").trim() || "Internal Workspace";

/** Internal Workspace'de kendi kendine kayıt yoktur ve ayarla açılamaz; hesapları yalnız yönetici açar. */

/** Dahili kurulumda MCP adresi (build-time). Boşsa panel adresinden türetilir. */
export const internalMcpUrl = String(env.VITE_INTERNAL_MCP_URL || "").trim();
