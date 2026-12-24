/**
 * Önbellekten gelen derleme tespiti. Saf hesap: API'ye dokunmaz.
 *
 * Bir başarılı derleme, zorunlu yeniden derleme olmadan ve aynı dağıtımın
 * yakın geçmişindeki başarılı derlemelerin medyanına göre belirgin biçimde
 * kısa sürdüyse "önbellekten" sayılır. Kesin bir kanıt değildir; yalnızca
 * süreden çıkarılan bir gösterimdir.
 */

export type CacheableBuild = {
  id: string;
  status: string;
  forceRebuild: boolean;
  durationSeconds: number | null;
};

/** Başarılı derlemenin Coolify'daki durum karşılığı. */
const SUCCESS_STATUS = "finished";
/** Karşılaştırma için gereken en az başarılı derleme sayısı (derlemenin kendisi hariç). */
const MIN_BASELINE = 3;
/** Kazanç bu eşiğin altındaysa rozet gösterilmez. */
const MIN_SAVED_SECONDS = 30;
/** Derleme medyanın en az bu oranı kadar kısa olmalı (%30 daha kısa). */
const MIN_SAVED_RATIO = 0.3;

function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

/**
 * Derlemenin önbellek sayesinde kazandırdığı saniye sayısını döndürür;
 * rozet gösterilmemesi gerekiyorsa null.
 *
 * `recent` aynı dağıtımın listelenen derlemeleridir; hedef derleme bu
 * listede olabilir, karşılaştırmaya dahil edilmez.
 */
export function cachedSavingsSeconds(build: CacheableBuild, recent: CacheableBuild[]): number | null {
  if (build.status !== SUCCESS_STATUS || build.forceRebuild) return null;
  if (build.durationSeconds === null) return null;

  const baseline = recent
    .filter(
      (other) =>
        other.id !== build.id &&
        other.status === SUCCESS_STATUS &&
        other.durationSeconds !== null,
    )
    .map((other) => other.durationSeconds as number);
  if (baseline.length < MIN_BASELINE) return null;

  const reference = median(baseline);
  const saved = reference - build.durationSeconds;
  if (saved < MIN_SAVED_SECONDS) return null;
  if (saved / reference < MIN_SAVED_RATIO) return null;

  return Math.round(saved);
}
