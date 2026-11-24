import type { BillingCurrency } from "./currency";

/**
 * Optional one-time setup services. These are not catalog plans, so their
 * prices live here (one place of truth) instead of coming from the plan API.
 * Prices are fixed per currency; nothing is converted in the browser.
 */
export const SETUP_PACKAGE_IDS = ["golive", "quick", "migration", "agency"] as const;
export type SetupPackageId = (typeof SETUP_PACKAGE_IDS)[number];

export type SetupPackage = {
  id: SetupPackageId;
  prices: Readonly<Record<BillingCurrency, number>>;
  businessDays: number;
};

export const SETUP_PACKAGES: readonly SetupPackage[] = [
  { id: "golive", prices: { USD: 149, EUR: 149, TRY: 5490 }, businessDays: 3 },
  { id: "quick", prices: { USD: 49, EUR: 49, TRY: 1799 }, businessDays: 2 },
  { id: "migration", prices: { USD: 149, EUR: 149, TRY: 5490 }, businessDays: 5 },
  { id: "agency", prices: { USD: 390, EUR: 390, TRY: 14490 }, businessDays: 10 },
];

export const setupPackagePrice = (pkg: SetupPackage, currency: BillingCurrency): number => pkg.prices[currency];

export const setupRequestPath = (id: SetupPackageId): string => `/contact?topic=setup&package=${id}`;
export const BUSINESS_WAITLIST_PATH = "/contact?topic=business";

/** Where the full setup package list lives; the /docker page renders it with this anchor. */
export const SETUP_PACKAGES_HREF = "/docker#setup-packages";

/** Smallest setup price in the given currency, for one-line hints under plan cards. */
export const quickSetupPrice = (currency: BillingCurrency): number =>
  Math.min(...SETUP_PACKAGES.map((pkg) => setupPackagePrice(pkg, currency)));

/** The primary setup offer (Go-live, for bots); its amount comes from the same table as the setup packages page. */
export const PRIMARY_SETUP_ID: SetupPackageId = "golive";
export const primarySetupPrice = (currency: BillingCurrency): number =>
  setupPackagePrice(SETUP_PACKAGES.find((pkg) => pkg.id === PRIMARY_SETUP_ID) ?? SETUP_PACKAGES[0], currency);
