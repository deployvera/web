/**
 * Oluşturma sonrası açılacak detay sayfası.
 *
 * API ilk derlemeyi artık kendisi başlatıyor (`buildStarted: true`). Sayfa
 * yalnızca sunucu başlatamadıysa ya da eski bir API yanıt verdiyse
 * `?deploy=1` ile derlemeyi tetikler; böylece aynı dağıtım iki kez derlenmez.
 */
export function deploymentDetailPath(deploymentId: string, buildStarted: boolean | undefined): string {
  const path = `/clientarea/deployments/${deploymentId}`;
  return buildStarted === true ? path : `${path}?deploy=1`;
}
