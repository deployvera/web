import type { ReactNode } from "react";
import SiteNav from "./site-nav";
import SiteFooter from "./site-footer";

/** İç sayfalar için ortak çerçeve: opak gezinme + footer. */
export default function PageShell({ children }: { children: ReactNode }) {
  return (
    <div
      className="min-h-screen bg-bg tracking-[-0.02em] flex flex-col"
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      <SiteNav variant="solid" />
      <main className="public-main flex-1 pt-20">{children}</main>
      <SiteFooter />
    </div>
  );
}
