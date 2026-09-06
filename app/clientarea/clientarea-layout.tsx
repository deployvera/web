import {
  CreditCard,
  Globe,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  Menu,
  Rocket,
  ShoppingCart,
  Server,
  Settings,
  User,
  X,
} from "lucide-react";
import "./com.css";
import "./client-panel.css";
import { ACCOUNT } from "../data/account";
import { usePreferences } from "../i18n/context";
import type { TranslationKey } from "../i18n/translations";

const NAV_SECTIONS: Array<{
  title: TranslationKey;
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


  return (

              {section.items.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      end={item.end}
                      onClick={onNavigate}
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
          </span>
        </div>
      </div>
    </div>
  );
}

  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  // Sayfa değişince mobil menüyü kapat.
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  return (
      {/* Masaüstü kenar çubuğu */}
      </aside>

        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label={menuOpen ? t("nav.closeMenu") : t("nav.openMenu")}
          aria-expanded={menuOpen}
        >
        </button>
      </header>

      {menuOpen && (
        <>
          </aside>
        </>
      )}

        </div>
      </main>
    </div>
  );
}
