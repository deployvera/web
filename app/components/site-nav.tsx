import { Menu, X } from "lucide-react";
import Logo from "./logo";
import { PreferenceControls } from "./preference-controls";
import { usePreferences } from "../i18n/context";
import { PRODUCT_CATEGORIES } from "../data/products";
import { useSessionHint } from "../api/auth";


type SiteNavProps = {
  /**
   * "overlay": hero üzerinde şeffaf başlar, kaydırınca camlaşır (ana sayfa).
   * "solid": her zaman cam arka planlı (iç sayfalar).
   */
  variant?: "overlay" | "solid";
};

export default function SiteNav({ variant = "overlay" }: SiteNavProps) {
  // Girişli ziyaretçiye "Giriş yap / Kayıt ol" göstermek anlamsız — onu
  // doğrudan panele alıyoruz.
  const sessionUser = useSessionHint();
  const [scrolled, setScrolled] = useState(variant === "solid");
  const [menuOpen, setMenuOpen] = useState(false);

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

              key={link.to}
              to={link.to}
            >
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

                key={category.id}
                to={category.href}
              >
                {pick(category.name)}
              </Link>
            ))}
                key={link.to}
                to={link.to}
              >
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
