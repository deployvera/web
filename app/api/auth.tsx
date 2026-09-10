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
};

const AuthContext = createContext<AuthValue | null>(null);

export function useAuth(): AuthValue {
  const value = useContext(AuthContext);
  if (!value)
    throw new Error("useAuth yalnızca <RequireSession> içinde kullanılabilir");
  return value;
}

/** Oturum koptuğunda giriş ekranında gösterilecek nedeni URL'e taşır. */

export function RequireSession({ children }: { children: React.ReactNode }) {
  const { t } = usePreferences();
  const navigate = useNavigate();
  const location = useLocation();
  const [status, setStatus] = useState<SessionStatus>("checking");
  const [user, setUser] = useState<SessionUser | null>(null);
  /** Çıkış sırasında "oturum koptu" yönlendirmesi tetiklenmesin. */
  const leaving = useRef(false);

  useEffect(() => {
    let cancelled = false;

    const hint = readSessionHint();
    if (!hint) {
      setStatus("anonymous");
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
      navigate(`/login?reason=${reasonFor(code)}&next=${encodeURIComponent(next)}`, { replace: true });
    });
    return () => onSessionLost(null);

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
