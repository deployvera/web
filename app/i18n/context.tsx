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
      } else {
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
