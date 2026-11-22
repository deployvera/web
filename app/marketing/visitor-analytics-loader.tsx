import { useEffect } from "react";

import { MEASUREMENT_CONSENT_EVENT, readMeasurementChoice } from "./consent";
import { loadSessionRecorder, loadVisitorAnalytics, recorderEligible } from "./visitor-analytics";

/**
 * Çerezsiz ziyaretçi istatistiği betiğini yalnız tarayıcıda, bir kez yükler.
 * Isı haritası / oturum kaydı ise yalnız ölçüm onayı verilince başlar
 * (onay sonradan verilirse o anda başlar; reddetme sonraki sayfa yüklemesinden geçerlidir).
 */
export default function VisitorAnalytics() {
  useEffect(() => {
    loadVisitorAnalytics();
    const startRecorderIfAllowed = () => {
      const { hostname, pathname } = window.location;
      if (recorderEligible({ hostname, pathname, choice: readMeasurementChoice() })) loadSessionRecorder();
    };
    startRecorderIfAllowed();
    window.addEventListener(MEASUREMENT_CONSENT_EVENT, startRecorderIfAllowed);
    return () => window.removeEventListener(MEASUREMENT_CONSENT_EVENT, startRecorderIfAllowed);
  }, []);
  return null;
}
