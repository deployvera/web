import { useLocation } from "react-router";

export const ATTRIBUTION_KEY = "deployvera_attribution";


declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export function readAttribution(): Attribution {
  try {
  } catch {
  }
}

export function trackMarketingEvent(name: string, params: Record<string, unknown> = {}) {
  window.gtag?.("event", name, params);
}



}

export default function MarketingMeasurement() {
  const location = useLocation();

  useEffect(() => {
    }

  useEffect(() => {


}
