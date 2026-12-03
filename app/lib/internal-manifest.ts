/** Workspace uygulama manifesti: ad, derleme anındaki VITE_INTERNAL_BRAND_NAME'den gelir (yüklü uygulamada doğru marka). */
export const INTERNAL_DEFAULT_BRAND = "Internal Workspace";

export function internalManifest(brand: string) {
  const name = brand.trim() || INTERNAL_DEFAULT_BRAND;
  // Varsayılan markada kısa ad "Workspace"; özel markada ana ekran sınırı (~12 karakter) için ilk kelime.
  const shortName = name === INTERNAL_DEFAULT_BRAND ? "Workspace" : name.length <= 12 ? name : name.split(/\s+/)[0].slice(0, 12);
  return {
    id: "/",
    name,
    short_name: shortName,
    start_url: "/login",
    scope: "/",
    display: "standalone",
    background_color: "#06080b",
    theme_color: "#06080b",
    icons: [{ src: "/brand/internal/mark.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }],
  };
}
