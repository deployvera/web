import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  DEFAULT_LANGUAGE,
  DEFAULT_THEME,
  LANGUAGE_COOKIE,
  THEME_COOKIE,
  type Language,
  type Localized,
  type Theme,
} from "./config";
import type { Dictionary, TranslationKey } from "./translations";
import { tr as fallback } from "./base-tr";
import { formatDuration } from "./datetime";
import { brandText } from "../lib/brand";

type PreferencesValue = {
  lang: Language;
  setLang: (lang: Language) => void;
  theme: Theme;
  setTheme: (theme: Theme) => void;
  /** Anahtarı çevirir; `{ad}` yer tutucularını değiştirir. */
  t: (key: TranslationKey, vars?: Record<string, string | number>) => string;
  /** Veri dosyalarındaki üç dilli alanlardan doğru olanı seçer. */
  pick: (value: Localized) => string;
};

const PreferencesContext = createContext<PreferencesValue | null>(null);

function writeCookie(name: string, value: string) {
  if (typeof document === "undefined") return;
  // Bir yıl geçerli; SSR aynı tercihle render edebilsin diye çerez kullanıyoruz.
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=31536000; samesite=lax`;
}

export function PreferencesProvider({
  initialLang,
  initialTheme,
  dictionary,
  children,
}: {
  initialLang: Language;
  initialTheme: Theme;
  dictionary?: Partial<Dictionary>;
  children: ReactNode;
}) {
  const lang = initialLang;
  const [theme, setThemeState] = useState<Theme>(initialTheme);

  // İlk ziyarette sunucu tarayıcının Accept-Language başlığından seçim
  // yaptı. Onu da kalıcılaştır: tarayıcı dili sonradan değişse bile kişi
  // açıkça başka bir dil seçene kadar deneyim aynı dilde devam etsin.
  useEffect(() => {
    writeCookie(LANGUAGE_COOKIE, initialLang);
    document.documentElement.lang = initialLang;
  }, [initialLang]);

  const setLang = useCallback((next: Language) => {
    writeCookie(LANGUAGE_COOKIE, next);
  }, []);

  const setTheme = useCallback((next: Theme) => {
    setThemeState(next);
    writeCookie(THEME_COOKIE, next);
    if (typeof document !== "undefined") {
      const apply = () => {
        // "system" seçildiğinde öznitelik kaldırılır; CSS medya sorgusu devralır.
        if (next === "system") {
          delete document.documentElement.dataset.theme;
        } else {
          document.documentElement.dataset.theme = next;
        }
      };
      // Cross-fade the whole page for 200ms so the switch has no brightness jump. Feature-detected;
      // without the API, or under reduced motion, the change is applied instantly as before.
      const root = document.documentElement;
      if (
        typeof document.startViewTransition === "function" &&
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        root.dataset.vt = "theme";
        const transition = document.startViewTransition(apply);
        const done = () => { if (root.dataset.vt === "theme") delete root.dataset.vt; };
        transition.finished.then(done, done);
      } else {
        apply();
      }
    }
  }, []);

  const value = useMemo<PreferencesValue>(() => {
    const texts: Partial<Dictionary> = dictionary ?? fallback;
    return {
      lang,
      setLang,
      theme,
      setTheme,
      t: (key, vars) => {
        // Marka değişimi yalnız şablona uygulanır; {değişken} olarak gelen kullanıcı verisi (ad, proje adı) korunur.
        let text = brandText(texts[key] ?? (fallback as Partial<Dictionary>)[key] ?? key);
        if (key === "err.rateLimited" && typeof vars?.seconds === "number") {
          vars = { ...vars, duration: formatDuration(vars.seconds, lang) };
        }
        if (vars) {
          for (const [name, replacement] of Object.entries(vars)) {
            text = text.replaceAll(`{${name}}`, String(replacement));
          }
        }
        return text;
      },
      pick: (localized) => brandText(localized[lang] ?? (lang === "de" || lang === "fr" ? localized.en : localized.tr)),
    };
  }, [lang, theme, setLang, setTheme, dictionary]);

  return (
    <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>
  );
}

export function usePreferences(): PreferencesValue {
  const context = useContext(PreferencesContext);
  if (!context) {
    throw new Error("usePreferences, PreferencesProvider içinde kullanılmalı.");
  }
  return context;
}

export { DEFAULT_LANGUAGE, DEFAULT_THEME };
