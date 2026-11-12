/**
 * Yönetim kilidini açan form ve pencerenin saf mantığı. Ağ/DOM bilgisi yok;
 * yönetim sayfasındaki form ile müşteri panelindeki açılır pencere aynı
 * kuralları buradan okur.
 */

/** TOTP/kurtarma kodundaki boşluklar atılır (sunucu da aynısını yapar); parolaya dokunulmaz. */
export function normalizeUnlockCredential(value: string, passwordMode: boolean): string {
  return passwordMode ? value : value.replace(/\s/g, "");
}

export const MIN_UNLOCK_CODE_LENGTH = 6;

/** Gönderim: yeterli uzunlukta kod (ya da parola) var ve bir istek sürmüyor. */
export function canSubmitUnlock(credential: string, passwordMode: boolean, busy: boolean): boolean {
  if (busy) return false;
  return passwordMode ? credential.length > 0 : credential.length >= MIN_UNLOCK_CODE_LENGTH;
}

/**
 * Hata sonrası pencere açık kalmalı mı? Yanlış kod, hız sınırı ve ağ hatası
 * kullanıcının yeniden deneyebileceği durumlardır. Oturum kaybı (401) ve
 * yönetici olmayan hesap (404) için kilit açılamaz; pencere kapanır ve
 * oturum yönlendirmesini mevcut RequireSession yapar.
 */
export function unlockLeavesDialogOpen(error: unknown): boolean {
  const status = (error as { httpStatus?: unknown } | null)?.httpStatus;
  return status !== 401 && status !== 404;
}

/**
 * Aynı anda gelen birden çok "kilidi aç" isteği tek pencerede ve tek
 * sonuçta birleşir. `settle` bekleyen herkesi aynı değerle çözer.
 */
export function createUnlockRequests() {
  let pending: Promise<boolean> | null = null;
  let resolvePending: ((value: boolean) => void) | null = null;
  return {
    request(open: () => void): Promise<boolean> {
      if (pending) return pending;
      pending = new Promise<boolean>((resolve) => {
        resolvePending = resolve;
      });
      open();
      return pending;
    },
    settle(result: boolean) {
      const resolve = resolvePending;
      pending = null;
      resolvePending = null;
      resolve?.(result);
    },
    isPending: () => pending !== null,
  };
}
