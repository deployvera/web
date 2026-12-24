/**
 * Arka plan okumalarında (commit durumu, commit geçmişi gibi aralıklı yenilenen
 * istekler) beklenen erişim sonuçları kullanıcıya hata olarak gösterilmez; bölüm
 * sessizce "kullanılamıyor" kalır. Kullanıcının başlattığı eylemler (düğme, form,
 * diyalog) bu yardımcıyı kullanmaz ve hatasını göstermeye devam eder.
 */
const QUIET_CODES = new Set([
  "ADMIN_UNLOCK_REQUIRED",
  "ACCOUNT_REAUTH_REQUIRED",
  "REAUTH_REQUIRED",
  "NO_SESSION",
  "UNAUTHORIZED",
  "FORBIDDEN",
  "NOT_FOUND",
  "GITHUB_NOT_CONNECTED",
  "GITHUB_RECONNECT_REQUIRED",
  "GITHUB_REPO_FORBIDDEN",
  "GITLAB_NOT_CONNECTED",
  "GITLAB_RECONNECT_REQUIRED",
  "GITLAB_REPO_FORBIDDEN",
  "GITEA_NOT_CONNECTED",
  "GITEA_RECONNECT_REQUIRED",
  "GITEA_REPO_FORBIDDEN",
]);

export function isQuietBackgroundError(error: { code?: string | null } | null | undefined): boolean {
  const code = error?.code;
  if (!code) return false;
  return QUIET_CODES.has(code) || code.startsWith("PAT_");
}
