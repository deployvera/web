// Node birim testlerinde import.meta.env yoktur; bu dosya Vite dışında da yüklenebilmeli.
const internalMode = ((import.meta as unknown as { env?: Record<string, string | undefined> }).env ?? {}).VITE_INTERNAL_MODE === "true";

export const MAIN_ORIGIN = "https://deployvera.com";
export const PANEL_ORIGIN = MAIN_ORIGIN;
export const LANDING_ORIGIN = MAIN_ORIGIN;
export const NOINDEX = "noindex, nofollow, noarchive, noimageindex";

/** Public site and account routes share the main origin; old hosts only redirect. */
export function publicationFor(
  url: URL,
  _prelaunch = false,
  _pauseIndexing = false,
) {
  const legacy = [
    "panel.deployvera.com",
    "landing.apps.deployvera.com",
    "www.deployvera.com",
  ].includes(url.hostname);
  const pathname = url.pathname.replace(/\.data$/, "") || "/";
  const account =
    /^(?:\/(?:login|register|verify-otp|forgot-password|reset-password|client-panel|newsletter\/confirm|oauth\/authorize)$|\/approve\/[^/]+$|\/(?:clientarea|tiramisu)(?:\/|$))/.test(
      pathname,
    );
  const operational = [
    "/api/health",
    "/robots.txt",
    "/sitemap.xml",
    "/llms.txt",
    "/llms-full.txt",
    "/pricing.md",
    "/docs/llms.txt",
    "/docs/platform.json",
    "/__manifest",
  ].includes(pathname);
  const query = new URLSearchParams(url.search);
  query.delete("_routes");
  const path =
    url.hostname === "panel.deployvera.com" && pathname === "/"
      ? "/clientarea"
      : pathname;
  const destination =
    legacy && !operational
      ? `${MAIN_ORIGIN}${path}${query.size ? `?${query}` : ""}`
      : null;
  // Dev ve önizleme dağıtımları (ör. deployvera-web-dev-xxxxxx.apps.deployvera.com) hiçbir koşulda
  // dizine girmemeli; ana site ve eski yönlendirme sunucuları bu kuralın dışındadır.
  const nonProductionApp = url.hostname.endsWith(".apps.deployvera.com") && !legacy;
  return {
    comingSoon: false,
    noindex: account || nonProductionApp || internalMode,
    panel: account,
    destination,
    redirectStatus: account ? 302 : 308,
  };
}
