import { useEffect, useState, type CSSProperties } from "react";
import { Link, useLocation } from "react-router";
import { Menu, X } from "lucide-react";
import Logo from "./logo";
import { PreferenceControls } from "./preference-controls";
import { usePreferences } from "../i18n/context";
import { PRODUCT_CATEGORIES } from "../data/products";
import { useSessionHint } from "../api/auth";
import "./site-nav.css";

// Karşılaştırma tablosu sayfa içinde kalır; tek ürünlü MVP'de ana
// navigasyonu gereksiz bir bağlantıyla kalabalıklaştırmıyoruz.
export const NAV_LINKS: ReadonlyArray<{
  key: "nav.about" | "nav.help";
  to: string;
}> = [
  { key: "nav.about", to: "/about" },
  { key: "nav.help", to: "/help" },
];

const PRIMARY_PRODUCTS = PRODUCT_CATEGORIES.filter((category) =>
  // VPS/VDS paketleri veri tabanında da pasif. Sağlama ve teslim hattı
  // kurulmadan navigasyonda satılabilir bir ürün gibi göstermiyoruz.
  ["container"].includes(category.id),
);

function shortProductName(id: string) {
  if (id === "shared") return "Hosting";
  if (id === "container") return "Docker";
  return id.toUpperCase();
}

type SiteNavProps = {
  /**
   * "overlay": hero üzerinde şeffaf başlar, kaydırınca camlaşır (ana sayfa).
   * "solid": her zaman cam arka planlı (iç sayfalar).
   */
  variant?: "overlay" | "solid";
};

import { aiIntegrationPath } from "../company/ai-paths";

export default function SiteNav({ variant = "overlay" }: SiteNavProps) {
  const { t, pick, lang } = usePreferences();
  const navigationLinks = [...NAV_LINKS.map(link => ({ to: link.to, label: t(link.key), track: link.key === "nav.about" ? "nav-about" : "nav-help" })), { to: `/docs/${lang === "tr" ? "tr" : "en"}/overview`, label: pick({tr:"Dokümanlar",en:"Documentation",de:"Dokumentation",fr:"Documentation",zh:"文档"}), track: "nav-docs" }, { to: aiIntegrationPath(lang), label: pick({ tr: "Yapay zekâ", en: "AI", de: "KI", fr: "IA", zh: "AI" }), track: "nav-ai" }];
  // Girişli ziyaretçiye "Giriş yap / Kayıt ol" göstermek anlamsız — onu
  // doğrudan panele alıyoruz.
  const sessionUser = useSessionHint();
  const [scrolled, setScrolled] = useState(variant === "solid");
  const [menuOpen, setMenuOpen] = useState(false);
  // The sheet stays mounted for one close transition so toggling mid-animation reverses along the same path.
  const [sheetMounted, setSheetMounted] = useState(false);
  const onHero = variant === "overlay" && !scrolled && !menuOpen;

  useEffect(() => {
    if (variant === "solid") return;
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [variant]);

  useEffect(() => {
    if (menuOpen) { setSheetMounted(true); return; }
    const timer = window.setTimeout(() => setSheetMounted(false), 260);
    return () => window.clearTimeout(timer);
  }, [menuOpen]);

  // Menü açıkken arka planın kaymasını engelle.
  useEffect(() => {
    if (!menuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [menuOpen]);

  const { pathname } = useLocation();
  const isCurrent = (to: string) => {
    const base = to.startsWith("/docs/") ? "/docs" : to;
    return pathname === base || pathname.startsWith(`${base}/`);
  };
  const closeMenu = () => setMenuOpen(false);

  return (
    <nav
      className={`site-nav ${onHero ? "site-nav-on-hero" : ""}`}
      data-scrolled={scrolled || undefined}
      data-open={menuOpen || undefined}
    >
      <div className="site-nav-bar">
        <Logo />

        <div className="site-nav-links">
          {PRIMARY_PRODUCTS.map((category) => (
            <Link viewTransition
              key={category.id}
              to={category.href}
              data-track={`nav-${category.id}`}
              className="site-nav-link"
              aria-current={isCurrent(category.href) ? "page" : undefined}
            >
              {shortProductName(category.id)}
            </Link>
          ))}
          {navigationLinks.map((link) => (
            <Link viewTransition
              key={link.to}
              to={link.to}
              data-track={link.track}
              className="site-nav-link"
              aria-current={isCurrent(link.to) ? "page" : undefined}
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="site-nav-actions">
          <PreferenceControls className="site-nav-prefs" />
          {sessionUser ? (
            <Link to="/clientarea" className="site-nav-cta">
              {t("nav.panel")}
            </Link>
          ) : (
            <>
              <Link viewTransition to="/login" data-track="nav-login" className="site-nav-login">
                {t("nav.login")}
              </Link>
              <Link viewTransition to="/register" data-track="nav-register" className="site-nav-cta">
                {t("nav.register")}
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label={menuOpen ? t("nav.closeMenu") : t("nav.openMenu")}
          aria-expanded={menuOpen}
          className="site-nav-toggle"
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {(menuOpen || sheetMounted) && (
        <div className="site-nav-sheet" data-state={menuOpen ? "open" : "closed"} inert={!menuOpen}>
          <div className="site-nav-sheet-links">
            {/* Ürün hatları mobilde de tek tek ve doğrudan görünür. */}
            <p className="site-nav-sheet-label">{t("sv.menu")}</p>
            {PRIMARY_PRODUCTS.map((category, index) => (
              <Link viewTransition
                key={category.id}
                to={category.href}
                data-track={`nav-${category.id}`}
                style={{ "--i": index } as CSSProperties}
                onClick={closeMenu}
                aria-current={isCurrent(category.href) ? "page" : undefined}
              >
                {pick(category.name)}
              </Link>
            ))}
            {navigationLinks.map((link, index) => (
              <Link viewTransition
                key={link.to}
                to={link.to}
                data-track={link.track}
                style={{ "--i": PRIMARY_PRODUCTS.length + index } as CSSProperties}
                onClick={closeMenu}
                aria-current={isCurrent(link.to) ? "page" : undefined}
              >
                {link.label}
              </Link>
            ))}
          </div>
          <div className="site-nav-sheet-foot">
            <PreferenceControls className="site-nav-prefs" />
            {sessionUser ? (
              <Link to="/clientarea" onClick={closeMenu} className="site-nav-cta">
                {t("nav.panel")}
              </Link>
            ) : (
              <>
                <Link viewTransition to="/login" data-track="nav-login" onClick={closeMenu} className="site-nav-ghost">
                  {t("nav.login")}
                </Link>
                <Link viewTransition to="/register" data-track="nav-register" onClick={closeMenu} className="site-nav-cta">
                  {t("nav.register")}
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
