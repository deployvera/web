const INTERNAL_BLOCKED_PATHS = [
  "/clientarea/invoices",
  "/tiramisu/invoices",
  "/tiramisu/plans",
] as const;

export function isInternalBlockedPath(pathname: string) {
  return INTERNAL_BLOCKED_PATHS.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}
