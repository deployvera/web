/** Admin hesabında /account/reauth, şifre + TOTP ile yönetim kilidini de açar. */
export type AccountReauthGrant = {
  token: string;
  expiresInSeconds: number;
  mfaRequired: boolean;
  /** Sunucunun açtığı mutlak yeniden doğrulama penceresi (yalnız izinli niyetlerde). */
  window?: { expiresAt: number; expiresInSeconds: number };
  adminUnlock?: { token: string; expiresInSeconds: number };
};

/**
 * Yanıtta yönetim kilidi varsa saklar: ardından gelen işlem isteği aynı
 * doğrulamayla geçer, yönetici ikinci bir TOTP kodu beklemez.
 */
export function applyAccountReauthGrant<T extends AccountReauthGrant>(
  grant: T,
  setUnlock: (token: string, expiresInSeconds: number) => void,
): T {
  const unlock = grant.adminUnlock;
  if (unlock?.token && unlock.expiresInSeconds > 0) setUnlock(unlock.token, unlock.expiresInSeconds);
  return grant;
}
