import type { DeploymentStatus } from "../../api/client";
import { usePreferences } from "../../i18n/context";
import type { TranslationKey } from "../../i18n/translations";

/**
 * Dağıtım durumunun görsel karşılığı.
 *
 * bekleyen sarı, hata kırmızı, durdurulmuş nötr.
 */
const TONES: Record<DeploymentStatus, string> = {
};

const LABELS: Record<DeploymentStatus, TranslationKey> = {
  LIVE: "dp.live",
  BUILDING: "dp.building",
  STARTING: "dp.starting",
  QUEUED: "dp.queued",
  FAILED: "dp.failed",
  STOPPED: "dp.stopped",
};

/** Durum değişmeye devam ediyor mu — yoklamanın sürüp sürmeyeceğini belirler. */
export const isTransitional = (status: DeploymentStatus) =>
  status === "QUEUED" || status === "BUILDING" || status === "STARTING";


  return (
    <span
    >
      {/* Geçiş halindeyken nokta yanıp söner: bir şeyin sürdüğü belli olsun. */}
      )}
    </span>
  );
}
