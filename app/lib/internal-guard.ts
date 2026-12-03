/**
 * Internal kurulumunda yalnızca panel vardır: herkese açık sayfalar girişe gider,
 * makine dosyaları (sitemap, llms) 404 döner. Saf fonksiyon; ortam değişkeni okumaz,
 * bu yüzden birim testle doğrudan denenir. Tek giriş noktası root middleware'idir.
 */
export type InternalGuardDecision =
  | { action: "allow" }
  | { action: "redirect"; to: string }
  | { action: "notfound" };

const ALLOWED_EXACT = new Set([
  "/login",
  "/forgot-password",
  "/reset-password",
  "/oauth/authorize",
  "/api/health",
  "/robots.txt",
  "/internal.webmanifest",
  "/__manifest",
]);

const MACHINE_FILES = new Set(["/sitemap.xml", "/llms.txt", "/llms-full.txt", "/docs/llms.txt", "/docs/platform.json"]);

const isUnder = (pathname: string, prefix: string) => pathname === prefix || pathname.startsWith(`${prefix}/`);

export function internalGuard(pathname: string): InternalGuardDecision {
  const path = (pathname.replace(/\.data$/, "") || "/").replace(/\/+$/, "") || "/";
  if (MACHINE_FILES.has(path) || (path.startsWith("/docs/") && path.endsWith(".md"))) return { action: "notfound" };
  // Kayıt yolları (/register, /signup, /verify-otp ...) yoktur: izinli listede olmayan her yol girişe gider.
  if (ALLOWED_EXACT.has(path) || isUnder(path, "/clientarea") || isUnder(path, "/tiramisu") || path.startsWith("/approve/")) {
    return { action: "allow" };
  }
  return { action: "redirect", to: "/login" };
}
