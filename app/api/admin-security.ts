/**
 * Yönetim kilidi ve kısa ömürlü reauth kanıtının sekmeler arası durumu.
 *
 * Yönetim kilidi sayfa yenilemesinde kaybolmamalı; sessionStorage aynı
 * sekmedeki Command-R boyunca yaşar ama sekme/tarayıcı kapanınca silinir.
 * Sunucu tokenı ayrıca Redis'te aynı 30 dakikalık süreyle doğrular.
 *
 * Ayrı sekmelerin sessionStorage alanı ortak değildir. BroadcastChannel, yalnız
 * aynı origin'de o anda açık DeployVera sekmeleri arasında kilit ve kısa
 * reauth kanıtını eşitler. Jetonlar localStorage'a yazılmaz.
 *
 * Çok sekmeli kural (kilitlenme hatasının nedeni): bir sekmenin YEREL olarak
 * kilidi olmaması ya da yerel kopyanın süresinin dolması, kardeş sekmelerin
 * kilidini düşürmemeli. Yalnızca BİLİNÇLİ temizleme (çıkış, "şimdi kilitle")
 * ve sunucunun GÖNDERİLEN jetonu reddetmesi yayınlanır.
 */

export type ReauthIntent = { method: string; path: string };
/** Sunucu ömründen düşülen güvenlik payı: ömrün %10'u, en az 5 sn, en çok 60 sn. */
export const unlockLifetimeMs = (expiresInSeconds: number) => {
  const ms = Math.max(0, Number(expiresInSeconds) || 0) * 1000;
  return Math.max(0, ms - Math.min(60_000, Math.max(5_000, ms * 0.1)));
};

export type AdminGrant = { token: string; expiresAt: number; intent?: ReauthIntent };

type StoredAdminUnlock = AdminGrant & { updatedAt?: number };
type AdminSecurityMessage =
  | { type: "REQUEST_STATE" }
  | {
      type: "STATE";
      unlockUpdatedAt: number;
      reauthUpdatedAt: number;
      unlock: AdminGrant | null;
      reauth: AdminGrant | null;
      /** Eski sekmeler bu alanı göndermez. */
      actionReauth?: AdminGrant | null;
    };

/** Kilidin durumu değişti: bu sekmede ya da bir kardeş sekmeden geldi. */
export type AdminSecurityEvent = "unlocked" | "locked";

export type ChannelLike = {
  onmessage: ((event: { data: unknown }) => void) | null;
  postMessage: (message: unknown) => void;
};
export type StorageLike = {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem: (key: string) => void;
};

const ADMIN_UNLOCK_STORAGE = "deployvera_admin_unlock";

export function createAdminSecurity({
  channel,
  storage,
  now = () => Date.now(),
}: {
  channel: ChannelLike | null;
  storage: StorageLike | null;
  now?: () => number;
}) {
  const validGrant = (grant: AdminGrant | null | undefined): AdminGrant | null =>
    grant && typeof grant.token === "string" && grant.expiresAt > now() ? grant : null;

  function readStored(): { grant: AdminGrant | null; updatedAt: number } {
    if (!storage) return { grant: null, updatedAt: 0 };
    try {
      const value = JSON.parse(storage.getItem(ADMIN_UNLOCK_STORAGE) || "null") as StoredAdminUnlock;
      if (typeof value?.token === "string" && value.expiresAt > now()) {
        return { grant: value, updatedAt: value.updatedAt ?? 1 };
      }
    } catch {
      // Bozuk/elle değiştirilmiş değer aşağıda temizlenir.
    }
    storage.removeItem(ADMIN_UNLOCK_STORAGE);
    return { grant: null, updatedAt: 0 };
  }

  const listeners = new Set<(event: AdminSecurityEvent) => void>();
  const emit = (event: AdminSecurityEvent) => {
    for (const listener of [...listeners]) {
      try {
        listener(event);
      } catch {
        // Bir dinleyicinin hatası kilit durumunu bozmamalı.
      }
    }
  };

  const stored = readStored();
  let unlock: AdminGrant | null = stored.grant;
  // Görüntüleme onayı (kapsamsız, 5 dk) ile tek kullanımlık işlem kanıtı ayrı
  // tutulur: işlem kanıtı görüntüleme onayını ezerse işlem sonrası sayfa
  // yenilenirken şifre ikinci kez sorulur.
  let reauth: AdminGrant | null = null;
  let actionReauth: AdminGrant | null = null;
  let unlockUpdatedAt = stored.updatedAt;
  let reauthUpdatedAt = 0;

  function persistUnlock() {
    if (!storage) return;
    if (unlock) storage.setItem(ADMIN_UNLOCK_STORAGE, JSON.stringify({ ...unlock, updatedAt: unlockUpdatedAt }));
    else storage.removeItem(ADMIN_UNLOCK_STORAGE);
  }

  function broadcast() {
    channel?.postMessage({
      type: "STATE",
      unlockUpdatedAt,
      reauthUpdatedAt,
      unlock: validGrant(unlock),
      reauth: validGrant(reauth),
      actionReauth: validGrant(actionReauth),
    } satisfies AdminSecurityMessage);
  }

  const bump = (current: number) => Math.max(now(), current + 1);

  if (channel) {
    channel.onmessage = (event) => {
      const message = event.data as AdminSecurityMessage | null;
      if (!message || typeof message !== "object") return;
      if (message.type === "REQUEST_STATE") {
        // Yalnızca bilgisi olan sekme yanıtlar; boş sekmenin yanıtı zaten
        // zaman damgası 0 olduğu için kimseyi ezmez.
        broadcast();
        return;
      }
      if (message.type !== "STATE") return;

      if (Number.isFinite(message.unlockUpdatedAt) && message.unlockUpdatedAt > unlockUpdatedAt) {
        const previousToken = unlock?.token;
        unlockUpdatedAt = message.unlockUpdatedAt;
        unlock = validGrant(message.unlock);
        persistUnlock();
        if (unlock && unlock.token !== previousToken) emit("unlocked");
        else if (!unlock && previousToken) emit("locked");
      }
      if (Number.isFinite(message.reauthUpdatedAt) && message.reauthUpdatedAt > reauthUpdatedAt) {
        reauthUpdatedAt = message.reauthUpdatedAt;
        const incoming = validGrant(message.reauth);
        // Görüntüleme yuvasına yalnız kapsamsız onay girer. Eski sekmeler tek
        // yuva kullanır ve işlem kanıtını `reauth` alanında yollar.
        reauth = incoming && !incoming.intent ? incoming : null;
        if (message.actionReauth !== undefined) actionReauth = validGrant(message.actionReauth);
        else if (incoming?.intent) actionReauth = incoming;
      }
    };
    // Yeni açılan sekme, açık kardeşlerden mevcut kanıtları hemen ister.
    channel.postMessage({ type: "REQUEST_STATE" } satisfies AdminSecurityMessage);
  }

  /** Açık kardeş sekmelerden mevcut kısa süreli yönetim kanıtlarını alır. */
  const syncFromPeers = async (waitMs = 180) => {
    if (!channel) return;
    channel.postMessage({ type: "REQUEST_STATE" } satisfies AdminSecurityMessage);
    await new Promise<void>((resolve) => setTimeout(resolve, waitMs));
  };

  /**
   * Geçerli kilit ya da null. Süresi dolmuş yerel kopya YALNIZCA yerelde
   * atılır: süre mutlak zamandır, kardeşlerin kopyası da aynı anda dolar;
   * yayın yapmak taze bir kilidi ezerdi.
   */
  const headerUnlock = (): AdminGrant | null => {
    if (unlock && unlock.expiresAt > now()) return unlock;
    if (unlock) {
      unlock = null;
      persistUnlock();
    }
    return null;
  };

  const setUnlock = (token: string | null, expiresInSeconds = 0) => {
    // Sunucu süreyi isteği işlediği an başlatır; yanıt bize geç ulaşır (yavaş bağlantıda saniyeler).
    // Yerel kopya sunucudan ÖNCE dolsun diye süreden pay düşülür: ekran "açık" derken API'nin
    // ADMIN_UNLOCK_REQUIRED döndürdüğü an kalmasın.
    unlock = token ? { token, expiresAt: now() + unlockLifetimeMs(expiresInSeconds) } : null;
    unlockUpdatedAt = bump(unlockUpdatedAt);
    persistUnlock();
    broadcast();
    emit(token ? "unlocked" : "locked");
  };

  /**
   * Sunucu gönderdiğimiz kilit jetonunu reddetti. Jeton ölüyse hepsi için
   * ölüdür → temizle ve yay. Ama jeton hiç gönderilmediyse ya da bu arada
   * yenisiyle değiştiyse kimseye dokunma.
   */
  const rejectUnlock = (sentToken: string | undefined) => {
    if (!sentToken || unlock?.token !== sentToken) return;
    setUnlock(null);
  };

  const changedReauth = () => {
    reauthUpdatedAt = bump(reauthUpdatedAt);
    broadcast();
  };

  /** Kapsamlı (intent) kanıt işlem yuvasına, kapsamsız onay görüntüleme yuvasına yazılır. */
  const setReauth = (token: string | null, expiresInSeconds = 0, intent?: ReauthIntent) => {
    const grant = token ? { token, expiresAt: now() + expiresInSeconds * 1000, ...(intent ? { intent } : {}) } : null;
    if (intent) actionReauth = grant;
    else reauth = grant;
    changedReauth();
  };

  /** Kanıt harcandı/reddedildi; yalnız hâlâ o kanıtı tutan yuvayı temizle. */
  const consumeReauth = (usedToken: string | undefined) => {
    if (!usedToken) return;
    if (actionReauth?.token === usedToken) actionReauth = null;
    else if (reauth?.token === usedToken) reauth = null;
    else return;
    changedReauth();
  };

  const matches = (grant: AdminGrant | null, intent: ReauthIntent) =>
    grant?.intent?.method === intent.method && grant.intent.path === intent.path;

  const hasValidReauth = (intent?: ReauthIntent) => {
    if (!intent) return validGrant(reauth) !== null && !reauth?.intent;
    return validGrant(actionReauth) !== null && matches(actionReauth, intent);
  };

  /** İsteğe gidecek kanıt: hedefe bağlı işlem kanıtı varsa o, yoksa görüntüleme onayı. */
  const reauthFor = (request: ReauthIntent): AdminGrant | null => {
    const action = validGrant(actionReauth);
    if (action && matches(action, request)) return action;
    const view = validGrant(reauth);
    return view && !view.intent ? view : null;
  };

  /** Bilinçli temizleme: çıkış, oturum kaybı, "şimdi kilitle". Tüm sekmelere yayılır. */
  const clear = () => {
    const hadUnlock = unlock !== null;
    unlock = null;
    reauth = null;
    actionReauth = null;
    const clearedAt = Math.max(now(), unlockUpdatedAt + 1, reauthUpdatedAt + 1);
    unlockUpdatedAt = clearedAt;
    reauthUpdatedAt = clearedAt;
    persistUnlock();
    broadcast();
    if (hadUnlock) emit("locked");
  };

  /** Kilit durumu değişince haber verir (UI'nin yeniden denemesi için). Aboneliği döndürür. */
  const subscribe = (listener: (event: AdminSecurityEvent) => void) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  };

  return {
    subscribe,
    syncFromPeers,
    headerUnlock,
    hasUnlock: () => headerUnlock() !== null,
    unlockMillisRemaining: () => Math.max(0, (headerUnlock()?.expiresAt ?? 0) - now()),
    setUnlock,
    rejectUnlock,
    setReauth,
    consumeReauth,
    hasValidReauth,
    reauthFor,
    clear,
  };
}

function browserStorage(): StorageLike | null {
  try {
    return typeof sessionStorage === "undefined" ? null : sessionStorage;
  } catch {
    return null; // Depolama kapalı olabilir.
  }
}

/** Tarayıcıdaki tekil örnek. Sunucu render'ında kanal/depolama yok. */
export const adminSecurity = createAdminSecurity({
  channel:
    typeof window !== "undefined" && typeof window.BroadcastChannel !== "undefined"
      ? (new window.BroadcastChannel("deployvera_admin_security_v1") as unknown as ChannelLike)
      : null,
  storage: browserStorage(),
});
