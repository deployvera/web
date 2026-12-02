const INTERNAL_BLOCKED_PATHS = [
  "/clientarea/invoices",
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


/** Yalnızca Internal kurulumunda var olan yönetim sayfaları; diğer derlemelerde engellenir (engelli yolun tersi). */
export function isInternalOnlyPath(pathname: string) {
  return INTERNAL_ONLY_PATHS.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}
