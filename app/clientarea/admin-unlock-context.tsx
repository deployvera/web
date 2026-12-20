import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { adminUnlockMillisRemaining, hasAdminUnlock, subscribeAdminSecurity } from "../api/client";
import { useAuth } from "../api/auth";
import { createUnlockRequests } from "../api/admin-unlock-logic";
import { usePreferences } from "../i18n/context";
import { AdminUnlockDialog } from "./admin-unlock-dialog";

/**
 * Müşteri panelinde yönetim kilidi gerektiğinde, yönetim paneline gitmeden
 * kilidi açan tek pencere. Panelin tamamında tek örnek bağlanır
 * (<AdminUnlockProvider>); çağıranlar `useAdminUnlock().requestUnlock()`
 * ile pencereyi açar ve sonucu (true/false) bekler.
 *
 * Yalnız yönetici hesapları için vardır: yönetici olmayan kullanıcıya hiçbir
 * zaman gösterilmez, istek false döner. Sunucu tarafındaki her denetim
 * (jeton, TOTP, hız sınırı) aynen geçerlidir.
 */
type AdminUnlockValue = {
  /** Hesap yönetici mi (kilit açma önerilebilir mi)? */
  canUnlock: boolean;
  /** Bu sekmede geçerli bir yönetim kilidi var mı? */
  unlocked: boolean;
  /** Pencereyi açar; kilit açılırsa true, vazgeçilirse/açılamazsa false. */
  requestUnlock: () => Promise<boolean>;
  /** Kilit bu sekmede ya da bir kardeş sekmede açıldığında haber verir. */
  onUnlocked: (listener: () => void) => () => void;
};

const AdminUnlockContext = createContext<AdminUnlockValue | null>(null);

/** Sağlayıcı dışında (ör. yönetim alanında) güvenli no-op döner. */
export function useAdminUnlock(): AdminUnlockValue | null {
  return useContext(AdminUnlockContext);
}

/** Kalan kilit süresi (ms). Sayaç yalnız yönetici ve açık kilit varken çalışır; süre bitince durur. */
export function useAdminUnlockRemaining(): number {
  const ctx = useContext(AdminUnlockContext);
  const active = Boolean(ctx?.canUnlock && ctx.unlocked);
  const [remaining, setRemaining] = useState(0);
  useEffect(() => {
    if (!active) { setRemaining(0); return; }
    const update = () => {
      const left = adminUnlockMillisRemaining();
      setRemaining(left);
      if (left === 0) window.clearInterval(timer);
    };
    const timer = window.setInterval(update, 1000);
    update();
    return () => window.clearInterval(timer);
  }, [active]);
  return remaining;
}

/**
 * Kilit açıldığında (bu pencereden ya da başka sekmeden) `callback`i çağırır;
 * kilitle engellenen okumayı yeniden denemek için. `enabled` false iken dinlemez.
 */
export function useOnAdminUnlocked(callback: () => void, enabled = true) {
  const ctx = useContext(AdminUnlockContext);
  const latest = useRef(callback);
  latest.current = callback;
  const subscribe = ctx?.onUnlocked;
  useEffect(() => {
    if (!enabled || !subscribe) return;
    return subscribe(() => latest.current());
  }, [enabled, subscribe]);
}

export function AdminUnlockProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const [open, setOpen] = useState(false);
  const requests = useRef(createUnlockRequests());
  const listeners = useRef(new Set<() => void>());
  const unlocked = useSyncExternalStore(subscribeAdminSecurity, hasAdminUnlock, () => false);

  useEffect(() => subscribeAdminSecurity((event) => {
    if (event !== "unlocked") return;
    for (const listener of [...listeners.current]) listener();
  }), []);

  // Panel kapanırken bekleyen çağıranlar sonsuza dek asılı kalmasın.
  useEffect(() => () => requests.current.settle(false), []);

  const requestUnlock = useCallback(() => {
    if (!isAdmin) return Promise.resolve(false);
    if (hasAdminUnlock()) return Promise.resolve(true);
    return requests.current.request(() => setOpen(true));
  }, [isAdmin]);

  const done = useCallback((result: boolean) => {
    setOpen(false);
    requests.current.settle(result);
  }, []);

  const onUnlocked = useCallback((listener: () => void) => {
    listeners.current.add(listener);
    return () => { listeners.current.delete(listener); };
  }, []);

  const value = useMemo<AdminUnlockValue>(
    () => ({ canUnlock: isAdmin, unlocked, requestUnlock, onUnlocked }),
    [isAdmin, unlocked, requestUnlock, onUnlocked],
  );

  return (
    <AdminUnlockContext.Provider value={value}>
      {children}
      {open && isAdmin && <AdminUnlockDialog onDone={done} />}
    </AdminUnlockContext.Provider>
  );
}

/**
 * Kilitli durumun yanında gösterilen eylem. Kilit kapalıyken "Yönetim
 * kilidini aç" düğmesi; kilit (başka sekmede de olsa) açıldıysa "tekrar
 * deneyin" notu. Yönetici olmayana ya da sağlayıcı dışında hiçbir şey çizmez.
 */
export function AdminUnlockAction({
  onUnlocked,
  className = "text-sm text-accent underline underline-offset-4",
  children,
}: {
  onUnlocked?: () => void;
  className?: string;
  /** Düğme metni; verilmezse "Yönetim kilidini aç". */
  children?: ReactNode;
}) {
  const { t } = usePreferences();
  const ctx = useAdminUnlock();
  if (!ctx?.canUnlock) return null;
  if (ctx.unlocked) {
    return <span role="status" data-admin-unlocked="" className="text-xs text-accent">{t("unl.done")}</span>;
  }
  return (
    <button
      type="button"
      data-admin-unlock-action=""
      onClick={() => { void ctx.requestUnlock().then((ok) => { if (ok) onUnlocked?.(); }); }}
      className={className}
    >
      {children ?? t("unl.action")}
    </button>
  );
}

/** Hata anahtarı kilit hatasıysa `AdminUnlockAction`ı çizer; değilse hiçbir şey. */
export function AdminUnlockHint({ errorKey, onUnlocked, className }: { errorKey: string | undefined; onUnlocked?: () => void; className?: string }) {
  if (errorKey !== "err.adminUnlockRequired") return null;
  return <span className="mt-2 block"><AdminUnlockAction onUnlocked={onUnlocked} className={className} /></span>;
}
