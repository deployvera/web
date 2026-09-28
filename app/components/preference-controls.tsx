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

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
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
      >
        <Globe size={14} />
        {LANGUAGE_LABELS[lang].short}
      </button>

        <ul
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
                  }
                }}
                className={`flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm transition-colors hover:bg-elev ${
                  option === lang ? "text-fg" : "text-fg-muted"
                }`}
              >
                {LANGUAGE_LABELS[option].name}
              </button>
            </li>
          ))}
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
