import { createContext, useContext, useEffect, useState } from "react";
import { useLocation } from "react-router";
import { internalMode } from "../../lib/internal-mode";

/**
 * Harman panel switch for one release. Off with VITE_HARMAN_PANEL=false at build time, or per browser tab
 * with `?eski=1` (remembered in this browser via localStorage; `?eski=0` returns to Harman). Internal keeps its own panel.
 */
const BUILD_OFF = internalMode || import.meta.env.VITE_HARMAN_PANEL === "false";
const LEGACY_KEY = "dv-eski-panel";

export function useHarmanSwitch(): boolean {
  const { search } = useLocation();
  const param = new URLSearchParams(search).get("eski");
  const [storedLegacy, setStoredLegacy] = useState(false);
  useEffect(() => {
    try {
      if (param === "1") localStorage.setItem(LEGACY_KEY, "1");
      else if (param === "0") localStorage.removeItem(LEGACY_KEY);
      setStoredLegacy(localStorage.getItem(LEGACY_KEY) === "1");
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
