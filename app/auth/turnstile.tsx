import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import { usePreferences } from "../i18n/context";
import { internalMode } from "../lib/internal-mode";

/**
 * Cloudflare Turnstile (Managed). Yalnızca kayıt, kod yeniden gönderme ve bülten formunda
 * bağlanır; site anahtarı yoksa hiçbir şey çizilmez ve jeton gönderilmez.
 * Betik yalnızca istemcide, bileşen bağlandığında yüklenir.
 */
// Site anahtarı herkese açıktır (sayfaya yazılır). Dockerfile build'i Coolify ortam değişkenlerini almadığı için
// production build'i "DeployVera signup" widget anahtarına düşer; dev/test build'lerinde değişken yoksa kapalıdır.
const PRODUCTION_TURNSTILE_SITE_KEY = "";
export const TURNSTILE_SITE_KEY = (
  import.meta.env.VITE_TURNSTILE_SITE_KEY ?? (import.meta.env.PROD ? PRODUCTION_TURNSTILE_SITE_KEY : "")
).trim();
// Internal kurulumunda dış betik yüklenmez (CSP de izin vermez).
export const turnstileEnabled = !internalMode && TURNSTILE_SITE_KEY.length > 0;

const SCRIPT_SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

type TurnstileApi = {
  render: (el: HTMLElement, options: Record<string, unknown>) => string;
  reset: (id?: string) => void;
  remove: (id?: string) => void;
};
declare global {
  interface Window { turnstile?: TurnstileApi }
}

let loading: Promise<TurnstileApi> | null = null;
function loadTurnstile(): Promise<TurnstileApi> {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  loading ??= new Promise<TurnstileApi>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SCRIPT_SRC;
    script.async = true;
    script.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error("turnstile")));
    script.onerror = () => { loading = null; reject(new Error("turnstile")); };
    document.head.appendChild(script);
  });
  return loading;
}

/** Turnstile `language` değeri arayüz dilini izler; zh için zh-cn. */
export const turnstileLanguage = (lang: string) => (lang === "zh" ? "zh-cn" : lang);

export type TurnstileHandle = { reset: () => void };
type Props = {
  /** Jeton alınınca dolu, süresi dolunca/hatada null. */
  onToken: (token: string | null) => void;
  className?: string;
};

export const TurnstileWidget = forwardRef<TurnstileHandle, Props>(function TurnstileWidget({ onToken, className }, ref) {
  const { lang, theme } = usePreferences();
  const host = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | undefined>(undefined);
  const callback = useRef(onToken);
  callback.current = onToken;

  useImperativeHandle(ref, () => ({
    reset() {
      callback.current(null);
      if (widgetId.current !== undefined) window.turnstile?.reset(widgetId.current);
    },
  }), []);

  useEffect(() => {
    if (!turnstileEnabled || !host.current) return;
    let cancelled = false;
    loadTurnstile().then((api) => {
      if (cancelled || !host.current) return;
      widgetId.current = api.render(host.current, {
        sitekey: TURNSTILE_SITE_KEY,
        size: "normal",
        appearance: "always",
        theme: theme === "light" || theme === "dark" ? theme : "auto",
        language: turnstileLanguage(lang),
        callback: (token: string) => callback.current(token),
        "expired-callback": () => callback.current(null),
        "error-callback": () => callback.current(null),
      });
    }).catch(() => callback.current(null));
    return () => {
      cancelled = true;
      if (widgetId.current !== undefined) window.turnstile?.remove(widgetId.current);
      widgetId.current = undefined;
    };
  }, [lang, theme]);

  if (!turnstileEnabled) return null;
  return <div ref={host} className={className} data-turnstile />;
});
