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
  let reauth: AdminGrant | null = null;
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

    reauthUpdatedAt = bump(reauthUpdatedAt);
    broadcast();
  };

  };

  const hasValidReauth = (intent?: ReauthIntent) => {
  };

  /** Bilinçli temizleme: çıkış, oturum kaybı, "şimdi kilitle". Tüm sekmelere yayılır. */
  const clear = () => {
    const hadUnlock = unlock !== null;
    unlock = null;
    reauth = null;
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
