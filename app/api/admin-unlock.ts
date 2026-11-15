import { api, setAdminUnlock } from "./client";
import { normalizeUnlockCredential } from "./admin-unlock-logic";

/**
 * Yönetim kilidini açar: yönetim sayfasındaki form ve müşteri panelindeki
 * açılır pencere aynı uç noktayı ve aynı jeton saklamasını kullanır.
 * `/admin/unlock` kilit başlığı göndermez; başarısız deneme bu yüzden başka
 * sekmenin geçerli kilidini silemez. Başarıda jeton sekmeler arasına yayılır.
 */
export async function unlockAdminArea(credential: string, passwordMode: boolean) {
  const grant = await api.adminUnlock(normalizeUnlockCredential(credential, passwordMode), passwordMode);
  setAdminUnlock(grant.token, grant.expiresInSeconds);
  return grant;
}
