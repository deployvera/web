import { Link, Navigate, NavLink, Outlet, useLocation, useNavigation } from "react-router";
import {
  Compass,
  CreditCard,
  Database,
  Globe,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  Menu,
  MessageSquarePlus,
  Rocket,
  ShieldCheck,
  ShoppingCart,
  Server,
  Settings,
  User,
  X,
} from "lucide-react";
import { FeedbackDialog } from "./feedback/feedback-dialog";
import "./com.css";
import "./client-panel.css";
import { ACCOUNT } from "../data/account";
import { RequireSession, useAuth } from "../api/auth";
import { LogoMark, LogoWordmark } from "../components/logo";
import { usePreferences } from "../i18n/context";
import type { TranslationKey } from "../i18n/translations";
import PanelTour, { PANEL_TOUR_EVENT } from "./panel-tour";
import { DeploymentQueue } from "./deployments/deployment-queue";
import { internalMode } from "../lib/internal-mode";
import { isInternalBlockedPath } from "../lib/internal-access";
import { HOST_SERVICES_NAV_ITEM } from "./host-services/host-services";
import { hueForPath } from "./hues";
import { VeyraBubble } from "./veyra/veyra-bubble";

const LANDING_HOME = internalMode ? "/clientarea" : "https://deployvera.com/";

const NAV_SECTIONS: Array<{
  title: TranslationKey;
  items: Array<{ to: string; label: TranslationKey; icon: typeof Server; end: boolean; copy?: Record<"tr" | "en" | "de" | "fr" | "zh", string> }>;
}> = [
  {
    title: "panel.general",
    items: [
      { to: "/clientarea", label: "panel.dashboard", icon: LayoutDashboard, end: true },
      { to: "/clientarea/deployments", label: "dp.nav", icon: Rocket, end: false },
      { to: "/clientarea/domains", label: "panel.domains", icon: Globe, end: false },
    ],
  },
  {
    title: "panel.account",
    items: [
      { to: "/clientarea/invoices", label: "panel.invoices", icon: CreditCard, end: false },
      { to: "/clientarea/support", label: "panel.support", icon: LifeBuoy, end: false },
      { to: "/clientarea/profile", label: "panel.profile", icon: User, end: false },
      { to: "/clientarea/settings", label: "panel.settings", icon: Settings, end: false },
    ],
  },
];

// "Sunucu servislerim" yalnız Internal kenar çubuğunda bulunur (NAV_SECTIONS'ta yok); "Genel" bölümünün sonuna eklenir.
const INTERNAL_NAV_SECTIONS: typeof NAV_SECTIONS = NAV_SECTIONS.map((section, index) => ({
  ...section,
  items: [
    ...section.items.filter((item) => item.to !== "/clientarea/invoices"),
    ...(index === 0 ? [{ ...HOST_SERVICES_NAV_ITEM, label: "panel.services" as TranslationKey, icon: Server }] : []),
  ],
})).filter((section) => section.items.length > 0);

  const { t, pick } = usePreferences();
  const { user, logout } = useAuth();
  const adminUnlock = useAdminUnlock();

  // API ad ve soyadı ayrı tutuyor; ikisi de boşsa e-postanın baş harfi kalsın.
  const displayName =
    [user?.name, user?.surname].filter(Boolean).join(" ") || user?.email || "";
  const initials =
    [user?.name?.[0], user?.surname?.[0]].filter(Boolean).join("").toUpperCase() ||
    (user?.email?.[0] ?? "?").toUpperCase();

  return (
      </a>

        {(internalMode ? INTERNAL_NAV_SECTIONS : NAV_SECTIONS).map((section) => (
              {section.items.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.to}>
                    <NavLink
                      prefetch="intent"
                      to={item.to}
                      end={item.end}
                      onClick={onNavigate}
                      data-hue={hueForPath(item.to)?.hue}
                    >
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

        </div>
        {user?.role === "admin" && (() => {
          // Kilit kapalıyken pencere açılır (yönetim paneline gitmeden); açıkken
          // doğrudan yönetim paneline bağlantı ve kalan süre görünür. Internal
          // kipinde kilit yoktur, bağlantı her zaman çalışır.
          if (!internalMode && unlockRemaining === 0 && adminUnlock?.canUnlock && !adminUnlock.unlocked) {
            return (
              <button
                type="button"
                data-admin-box="locked"
                onClick={() => { void adminUnlock.requestUnlock().then((ok) => { if (ok) onNavigate?.(); }); }}
              >
              </button>
            );
          }
          return (
            <Link to="/tiramisu" data-admin-box="open" onClick={onNavigate} className={adminBoxClass}>
            </Link>
          );
        })()}
      </div>
    </div>
  );
}

/**
 * Panel iskeleti. Oturum denetimi dışarıda (<RequireSession>) yapılıyor;
 * buraya gelindiğinde geçerli bir oturum var demektir.
 */
function ClientAreaChrome() {
  const { t, pick } = usePreferences();
  const [menuOpen, setMenuOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const location = useLocation();
  const deploymentDetail = /^\/clientarea\/deployments\/[^/]+\/?$/.test(location.pathname) && !location.pathname.endsWith("/new");
  const showQueueRail = !deploymentDetail && !/^\/clientarea\/?$/.test(location.pathname);

  const navigation = useNavigation();

  // Sayfa değişince mobil menüyü kapat.
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!menuOpen) return;

    const { body, documentElement } = document;
    const pathname = window.location.pathname;
    const scrollY = window.scrollY;
    const previousBody = { position: body.style.position, top: body.style.top, width: body.style.width };
    const previousOverflow = documentElement.style.overflow;
    const desktop = window.matchMedia("(min-width: 64rem)");
    const closeOnDesktop = () => { if (desktop.matches) setMenuOpen(false); };
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === "Escape") setMenuOpen(false); };

    body.style.position = "fixed";
    body.style.top = `-${scrollY}px`;
    body.style.width = "100%";
    documentElement.style.overflow = "hidden";
    desktop.addEventListener("change", closeOnDesktop);
    window.addEventListener("keydown", closeOnEscape);

    return () => {
      desktop.removeEventListener("change", closeOnDesktop);
      window.removeEventListener("keydown", closeOnEscape);
      Object.assign(body.style, previousBody);
      documentElement.style.overflow = previousOverflow;
      if (window.location.pathname === pathname) window.scrollTo({ top: scrollY, behavior: "instant" });
    };
  }, [menuOpen]);

  if (internalMode && isInternalBlockedPath(location.pathname)) {
    return <Navigate to="/clientarea" replace />;
  }

  return (
      {/* Masaüstü kenar çubuğu */}
      </aside>

          <LogoWordmark className="text-lg" />
        </a>
        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label={menuOpen ? t("nav.closeMenu") : t("nav.openMenu")}
          aria-expanded={menuOpen}
          aria-controls={menuOpen ? "clientarea-mobile-menu" : undefined}
        >
        </button>
      </header>

      {menuOpen && (
        <>
          </aside>
        </>
      )}

          <div className={showQueueRail ? "grid grid-cols-1 items-start gap-6 2xl:gap-8 2xl:has-[[data-queue-engaged=true]]:grid-cols-[minmax(0,1fr)_17rem]" : "min-w-0"}>
            {showQueueRail && (
              <div className="order-first 2xl:has-[[data-queue-engaged=true]]:col-start-2 2xl:has-[[data-queue-engaged=true]]:row-start-1 2xl:has-[[data-queue-engaged=true]]:self-stretch 2xl:has-[[data-queue-engaged=true]]:pt-24">
                <DeploymentQueue />
              </div>
            )}
            </div>
          </div>
        </div>
      </main>
      {feedbackOpen && <FeedbackDialog onClose={() => setFeedbackOpen(false)} />}
      <PanelTour />
    </div>
  );
}

export default function ClientAreaLayout() {
  return (
    <RequireSession>
      <AdminUnlockProvider>
      </AdminUnlockProvider>
    </RequireSession>
  );
}
