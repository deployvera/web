import { createContext, useContext, useEffect, useState } from "react";
import { useLocation } from "react-router";
import { internalMode } from "../../lib/internal-mode";

/**
 * Harman panel switch for one release. Off with VITE_HARMAN_PANEL=false at build time, or per browser tab
 */
const BUILD_OFF = internalMode || import.meta.env.VITE_HARMAN_PANEL === "false";
const LEGACY_KEY = "dv-eski-panel";

export function useHarmanSwitch(): boolean {
  const { search } = useLocation();
  const param = new URLSearchParams(search).get("eski");
  const [storedLegacy, setStoredLegacy] = useState(false);
  useEffect(() => {
    try {
    } catch {
      setStoredLegacy(false); // storage blocked: only the URL decides
    }
  }, [param]);
  if (BUILD_OFF || param === "1") return false;
  return param === "0" || !storedLegacy;
}

const HarmanContext = createContext(false);
export const HarmanProvider = HarmanContext.Provider;
export const useHarman = () => useContext(HarmanContext);
