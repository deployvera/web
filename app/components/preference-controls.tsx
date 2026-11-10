import { createPortal } from "react-dom";
import { Check, Globe, Monitor, Moon, Sun } from "lucide-react";
import { useLocation, useNavigate, useRevalidator } from "react-router";
import { LANGUAGES, LANGUAGE_LABELS, THEMES, type Theme } from "../i18n/config";
import { usePreferences } from "../i18n/context";

const THEME_ICONS: Record<Theme, typeof Sun> = {
  light: Sun,
  dark: Moon,
  system: Monitor,
};

/** Açık / koyu / sistem seçimi — üçlü segment. */
export function ThemeToggle({ className = "" }: { className?: string }) {
  const { theme, setTheme, t } = usePreferences();
  const labels: Record<Theme, string> = {
    light: t("prefs.themeLight"),
    dark: t("prefs.themeDark"),
    system: t("prefs.themeSystem"),
  };

  const activeIndex = THEMES.indexOf(theme);

  return (
    <div
      role="radiogroup"
      aria-label={t("prefs.theme")}
      className={`relative inline-grid grid-cols-3 rounded-xl border border-line bg-elev p-0.5 ${className}`}
    >
      {/*
        Seçili olanın arkasındaki vurgu kayar — ikonlar dik durur, dönmez.
        Genişlik iç alanın üçte biri, bu yüzden kendi genişliğinin %100'ü
        kadar ötelemek tam bir yuva ilerletir (piksel hesabı gerekmez).
      */}
      <span
        aria-hidden="true"
        style={{ transform: `translateX(${activeIndex * 100}%)` }}
      />

      {THEMES.map((option) => {
        const Icon = THEME_ICONS[option];
        const active = theme === option;
        return (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={labels[option]}
            title={labels[option]}
            onClick={() => setTheme(option)}
            className={`relative z-10 flex items-center justify-center rounded-[10px] p-1.5 transition-colors ${
              active ? "text-fg" : "text-fg-subtle hover:text-fg"
            }`}
          >
            <Icon size={15} />
          </button>
        );
      })}
    </div>
  );
}

/** Dil seçici — küçük açılır menü. */
export function LanguageSelect({ className = "" }: { className?: string }) {
  const { lang, setLang, t } = usePreferences();
  const revalidator = useRevalidator();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);
  const [position, setPosition] = useState({ top: 0, left: 0, maxHeight: 0 });

  useLayoutEffect(() => {
    if (!open) return;
    const place = () => {
      if (!ref.current || !menuRef.current) return;
      const anchor = ref.current.getBoundingClientRect();
      const below = window.innerHeight - anchor.bottom - 16;
      const above = anchor.top - 16;
      const height = menuRef.current.scrollHeight;
      const upwards = below < height && above > below;
      const maxHeight = Math.max(0, upwards ? above : below);
      setPosition({
        top: upwards ? anchor.top - 8 - Math.min(height, maxHeight) : anchor.bottom + 8,
        left: Math.max(8, Math.min(anchor.right - 144, window.innerWidth - 152)),
        maxHeight,
      });
    };
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (!ref.current?.contains(event.target as Node) && !menuRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={ref} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        disabled={revalidator.state !== "idle"}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={t("prefs.language")}
        className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-elev px-3 py-2 text-xs font-medium text-fg-muted transition-colors hover:text-fg"
      >
        <Globe size={14} />
        {LANGUAGE_LABELS[lang].short}
      </button>

        <ul
          ref={menuRef}
          role="listbox"
          aria-label={t("prefs.language")}
        >
          {LANGUAGES.map((option) => (
            <li key={option}>
              <button
                type="button"
                role="option"
                aria-selected={option === lang}
                onClick={() => {
                  setLang(option);
                  revalidator.revalidate();
                  setOpen(false);
                  if (["/", "/tr", "/en", "/zh"].includes(pathname)) {
                    void navigate({ tr: "/tr", en: "/en", zh: "/zh", de: "/", fr: "/" }[option]);
                  }
                  if (["/tr/vercel-alternatifi", "/vercel-alternative", "/de/vercel-alternative", "/fr/vercel-alternative", "/zh/vercel-alternative"].includes(pathname)) {
                    void navigate({
                      tr: "/tr/vercel-alternatifi",
                      en: "/vercel-alternative",
                      de: "/de/vercel-alternative",
                      fr: "/fr/vercel-alternative",
                      zh: "/zh/vercel-alternative",
                    }[option]);
                  }
                }}
                className={`flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm transition-colors hover:bg-elev ${
                  option === lang ? "text-fg" : "text-fg-muted"
                }`}
              >
                {LANGUAGE_LABELS[option].name}
                {option === lang && <Check size={14} className="text-accent" />}
              </button>
            </li>
          ))}
        </ul>,
        document.body,
      )}
    </div>
  );
}

export function PreferenceControls({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <ThemeToggle />
      <LanguageSelect />
    </div>
  );
}
