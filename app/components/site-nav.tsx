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

export default function SiteNav({ variant = "overlay" }: SiteNavProps) {
  const { t, pick, lang } = usePreferences();
  // Girişli ziyaretçiye "Giriş yap / Kayıt ol" göstermek anlamsız — onu
  // doğrudan panele alıyoruz.
  const sessionUser = useSessionHint();
  const [scrolled, setScrolled] = useState(variant === "solid");
  const [menuOpen, setMenuOpen] = useState(false);
  const onHero = variant === "overlay" && !scrolled && !menuOpen;

  useEffect(() => {
    if (variant === "solid") return;
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [variant]);

  // Menü açıkken arka planın kaymasını engelle.
  useEffect(() => {
    if (!menuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [menuOpen]);

  return (
    <nav
    >
        <Logo />

          {PRIMARY_PRODUCTS.map((category) => (
              key={category.id}
              to={category.href}
            >
              {shortProductName(category.id)}
            </Link>
          ))}
          {navigationLinks.map((link) => (
              key={link.to}
              to={link.to}
            >
              {link.label}
            </Link>
          ))}
        </div>

          {sessionUser ? (
              {t("nav.panel")}
            </Link>
          ) : (
            <>
                {t("nav.login")}
              </Link>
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
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

            {/* Ürün hatları mobilde de tek tek ve doğrudan görünür. */}
                key={category.id}
                to={category.href}
              >
                {pick(category.name)}
              </Link>
            ))}
                key={link.to}
                to={link.to}
              >
                {link.label}
              </Link>
            ))}
          </div>
            {sessionUser ? (
                {t("nav.panel")}
              </Link>
            ) : (
              <>
                  {t("nav.login")}
                </Link>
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
