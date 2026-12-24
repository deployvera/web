import { useEffect, useState } from "react";
import { api, type UpgradeOffer } from "../api/client";
export * from "./upgrade-offer-core";

let cached: Promise<UpgradeOffer | null> | null = null;
function loadOffer(): Promise<UpgradeOffer | null> {
  cached ??= api.paddleConfig().then((cfg) => cfg.upgradeOffer ?? null).catch(() => {
    cached = null;
    return null;
  });
  return cached;
}

/** İstemci tarafında bir kez okunur; başarısızlıkta null (indirim gösterilmez, bağlantı yine çalışır). */
export function useUpgradeOffer(): UpgradeOffer | null {
  const [offer, setOffer] = useState<UpgradeOffer | null>(null);
  useEffect(() => {
    let live = true;
    void loadOffer().then((value) => { if (live) setOffer(value); });
    return () => { live = false; };
  }, []);
  return offer;
}
