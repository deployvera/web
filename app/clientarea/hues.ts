import { useLocation } from "react-router";
import { Database, Globe, LayoutDashboard, LifeBuoy, Rocket, Server, ShoppingCart, CreditCard, type LucideIcon } from "lucide-react";
import { internalMode } from "../lib/internal-mode";

/** Category hues of the customer panel. Colour values live in app.css (--hue-*). */
export type PanelHue = "projects" | "deployments" | "databases" | "domains" | "services" | "support";

export type PanelSection = { to: string; hue: PanelHue; icon: LucideIcon };

/** Single source for the sidebar, page headers and empty states: longest prefix wins. */
export const PANEL_SECTIONS: PanelSection[] = [
  { to: "/clientarea/services", hue: "services", icon: Server },
  { to: "/clientarea/databases", hue: "databases", icon: Database },
  { to: "/clientarea/deployments", hue: "deployments", icon: Rocket },
  { to: "/clientarea/order", hue: "services", icon: ShoppingCart },
  { to: "/clientarea/domains", hue: "domains", icon: Globe },
  { to: "/clientarea/invoices", hue: "services", icon: CreditCard },
  { to: "/clientarea/support", hue: "support", icon: LifeBuoy },
  { to: "/clientarea/host-services", hue: "projects", icon: Server },
  { to: "/clientarea", hue: "projects", icon: LayoutDashboard },
];

/** In Internal the services page is the project list, so it takes the projects hue. */
export function hueForPath(pathname: string, internal = internalMode): PanelSection | undefined {
  // The overview matches exactly; profile and settings stay neutral (no hue).
  const match = PANEL_SECTIONS.filter((s) => pathname === s.to || (s.to !== "/clientarea" && pathname.startsWith(s.to + "/")))
    .sort((a, b) => b.to.length - a.to.length)[0];
  if (!match) return undefined;
  if (internal && match.to === "/clientarea/services") return { ...match, hue: "projects" };
  return match;
}

export function usePanelSection(): PanelSection | undefined {
  const { pathname } = useLocation();
  return hueForPath(pathname);
}
