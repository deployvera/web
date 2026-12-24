import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useLocation, useNavigate, useRouteLoaderData } from "react-router";
import { usePreferences } from "../i18n/context";
import { withNext } from "../auth/next-path";
import {
  api,
  clearAdminSecurity,
  ensureAccessToken,
  onSessionLost,
  startAutoRefresh,
} from "./client";
import {
  forgetSession,
  getAccessToken,
  readSessionHint,
  type SessionUser,
} from "./session";

/**
 * Panelin oturum katmanı.
 *
 * Erişim jetonu yalnızca bellekte durduğu için sayfa her yenilendiğinde
 * kaybolur; buradaki ilk iş onu refresh çerezinden yeniden almak. Çerez
 * `HttpOnly` olduğundan JavaScript "var mı yok mu" diye bakamaz — bunun
 * yerine ipucu çerezine bakıyoruz. İpucu yoksa kullanıcı zaten çıkmıştır
 * ve boşuna ağ isteği atmıyoruz.
 *
 * İpucu, güvenlik kararı DEĞİL: elle yazılabilir. Asıl doğrulama API'nin
 * jetonu kabul etmesi; ipucu yalnızca "girişli mi çizelim" sorusuna hızlı
 * cevap veriyor.
 */

type SessionStatus = "checking" | "authenticated" | "anonymous";

type AuthValue = {
  status: SessionStatus;
  user: SessionUser | null;
  /** `next` verilirse çıkıştan sonra giriş ekranı aynı (güvenli) yola döner: ajan ekranlarında hesap değiştirme. */
  logout: (next?: string) => Promise<void>;
};

const AuthContext = createContext<AuthValue | null>(null);

export function useAuth(): AuthValue {
  const value = useContext(AuthContext);
  if (!value)
    throw new Error("useAuth yalnızca <RequireSession> içinde kullanılabilir");
  return value;
}

/** Fırlatmayan sürüm: <RequireSession> dışındaki (ör. /tiramisu) sayfalar için; sağlayıcı yoksa null. */
export function useOptionalAuth(): AuthValue | null {
  return useContext(AuthContext);
}

/** Oturum koptuğunda giriş ekranında gösterilecek nedeni URL'e taşır. */
export const reasonFor = (code: string) =>
  code === "REFRESH_REUSED" ? "revoked"
  // Workspace geçici hesabı: yenilemede hesap durumu kodu gelir; giriş ekranı doğrudan girişteki iletiyi gösterir.
  : code === "ACCOUNT_DISABLED" ? "account-disabled"
  : code === "ACCOUNT_EXPIRED" ? "account-expired"
  : "expired";

export function RequireSession({ children }: { children: React.ReactNode }) {
  const { t } = usePreferences();
  const navigate = useNavigate();
  const location = useLocation();
  const [status, setStatus] = useState<SessionStatus>("checking");
  const [user, setUser] = useState<SessionUser | null>(null);
  /** Çıkış sırasında "oturum koptu" yönlendirmesi tetiklenmesin. */
  const leaving = useRef(false);
  /**
   * Bootstrap ve oturum-kaybı efektleri yalnızca bir kez kurulmalı; `next`
   * yalnızca yönlendirme ANINDAki adresi yakalasın diye ref'ten okunuyor.
   * `location`'ı bağımlılığa koymak her navigasyonda efekti yeniden
   * çalıştırıp gereksiz `/me` isteği ve geçici kimlik sıfırlamasına yol
   * açıyordu.
   */
  const locationRef = useRef(location);
  locationRef.current = location;

  useEffect(() => {
    let cancelled = false;

    const hint = readSessionHint();
    if (!hint) {
      setStatus("anonymous");
      const { pathname, search, hash } = locationRef.current;
      const next = `${pathname}${search}${hash}`;
      navigate(`/login?next=${encodeURIComponent(next)}`, { replace: true });
      return;
    }

    // İpucu varken arayüzü hemen çizebiliriz; jeton arkada tazeleniyor.
    setUser(hint);

    (async () => {
      const ok = getAccessToken() ? true : await ensureAccessToken();
      if (cancelled) return;

      if (!ok) {
        // Neden bilgisi onSessionLost tarafından zaten yönlendirmeye eklendi.
        setStatus("anonymous");
        return;
      }

      setStatus("authenticated");

      // İpucu çerezi eskimiş olabilir (ad değişmiş, rol değişmiş); doğrusunu
      // API'den alıyoruz. Başarısız olursa ipucuyla devam etmek yeterli.
      try {
        const { user: profile } = await api.me();
        if (!cancelled) setUser({ ...hint, ...profile });
      } catch {
        /* ipucu yeterli */
      }
    })();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `next` yalnızca locationRef üzerinden okunur.
  }, [navigate]);

  // Süre dolmadan tazele: açık duran sekmede boşa giden 401 olmasın.
  useEffect(() => {
    if (status !== "authenticated") return;
    return startAutoRefresh();
  }, [status]);

  // Sunucu jetonu reddettiğinde (süre doldu ya da güvenlik iptali) çıkışa geç.
  useEffect(() => {
    onSessionLost((code) => {
      if (leaving.current) return;
      setStatus("anonymous");
      const { pathname, search, hash } = locationRef.current;
      const next = `${pathname}${search}${hash}`;
      navigate(`/login?reason=${reasonFor(code)}&next=${encodeURIComponent(next)}`, { replace: true });
    });
    return () => onSessionLost(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `next` yalnızca locationRef üzerinden okunur.
  }, [navigate]);

  const logout = useCallback(async (next?: string) => {
    leaving.current = true;
    try {
      // Sunucudaki refresh token'ı düşürür; yapılmazsa jeton çerez silinse
      // bile veritabanında geçerli kalırdı.
      await api.logout();
    } catch {
      /* çıkış hiçbir koşulda engellenmemeli */
    }
    clearAdminSecurity();
    forgetSession();
    navigate(next ? withNext("/login", next) : "/login", { replace: true });
  }, [navigate]);

  const value = useMemo<AuthValue>(
    () => ({ status, user, logout }),
    [status, user, logout],
  );

  // Oturum doğrulanmadan panel çizilmez: aksi halde girişsiz kullanıcıya
  // bir an için panel görünür, sonra giriş ekranına atılırdı.
  if (status !== "authenticated") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-panel-bg text-sm text-panel-muted">
        {status === "checking" ? t("auth.checkingSession") : null}
      </div>
    );
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/**
 * Sunucu render'ında bilinen oturum ipucu (kök loader'dan).
 *
 * Genel sayfalarda (landing, sözleşmeler) "Giriş yap / Kayıt ol" mu yoksa
 * "Panele git" mi gösterileceğini belirler. Çerezden istemci tarafında
 * okumak da mümkündü ama o zaman ilk render'da yanlış düğme çizilir, sonra
 * değişirdi; loader'dan gelince sunucu ve istemci aynı HTML'i üretiyor.
 */
export function useSessionHint(): SessionUser | null {
  const data = useRouteLoaderData<{ sessionUser: SessionUser | null }>("root");
  return data?.sessionUser ?? null;
}
