const INTERNAL_BLOCKED_PATHS = [
  "/clientarea/invoices",
  "/clientarea/billing",
  "/clientarea/checkout",
  "/clientarea/upgrade",
  "/clientarea/plans",
  "/clientarea/payment",
  // Özel alan adı: Dahili kurulumda uygulamayı dış ağa yalnız yönetici açar (dış adres app.example.com altında).
  "/clientarea/domains",
  "/tiramisu/domains", // alan adı satışı: kayıt fiyatları ve siparişleri
  "/tiramisu/audience", // herkese açık site ziyaretçi/dönüşüm analitiği: ücretsiz→ücretli huni, plan dağılımı
  "/tiramisu/visitors",
  "/tiramisu/sales",
  "/tiramisu/billing",
  "/tiramisu/invoices",
  "/tiramisu/plans",
  "/clientarea/settings/veyra-tokens",
  "/tiramisu/veyra",
  "/tiramisu/newsletter",
  "/tiramisu/active-customers",
] as const;

export function isInternalBlockedPath(pathname: string) {
  return INTERNAL_BLOCKED_PATHS.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

const INTERNAL_ONLY_PATHS = ["/tiramisu/temporary-accounts", "/tiramisu/pm2", "/tiramisu/adopt", "/tiramisu/public-apps", "/tiramisu/access"] as const;

/** Yalnızca Internal kurulumunda var olan yönetim sayfaları; diğer derlemelerde engellenir (engelli yolun tersi). */
export function isInternalOnlyPath(pathname: string) {
  return INTERNAL_ONLY_PATHS.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}
