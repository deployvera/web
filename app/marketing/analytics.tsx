import {useSessionHint} from "../api/auth";
import { mergeAttribution, type Attribution } from "./attribution";
import {purgeOptionalMeasurementStorage,readMeasurementChoice} from "./consent";
import {measurementAllowed, MEASUREMENT_CONSENT_EVENT} from "./consent";
import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router";
import {
  api,
  type ProductJourneyState,
  type ProductJourneyStep,
} from "../api/client";
import { readSessionHint } from "../api/session";
import {
  allowsThirdPartyMeasurement,
} from "./measurement-policy";

export const ATTRIBUTION_KEY = "deployvera_attribution";
const JOURNEY_SESSION_KEY = "deployvera_journey_session_v1";
const LAST_VISIT_KEY = "deployvera_journey_last_visit";
const SESSION_IDLE_MS = 30 * 60 * 1000;
const RAGE_CLICKS = 4;
const RAGE_WINDOW_MS = 1000;
const RAGE_RADIUS_PX = 40;
const RAGE_COOLDOWN_MS = 15_000;

type JourneyDetail = { step: ProductJourneyStep; state: ProductJourneyState };

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

// İlk temas onaydan bağımsız yalnız sessionStorage'da (çerez/localStorage yok, ölçüm başlatmaz) tutulur ve
// yalnız kayıt isteğiyle gönderilir. Bellek kopyası, depolama kapalıyken SPA içi geçişler içindir.
let memoryAttribution: Attribution = {};

export function readAttribution(): Attribution {
  if (typeof sessionStorage === "undefined") return memoryAttribution;
  try {
    const stored = JSON.parse(sessionStorage.getItem(ATTRIBUTION_KEY) || "{}") as Attribution;
    return stored.source || stored.landingPath ? stored : memoryAttribution;
  } catch {
    return memoryAttribution;
  }
}

export function trackMarketingEvent(name: string, params: Record<string, unknown> = {}) {
  if (!measurementAllowed() || !allowsThirdPartyMeasurement(window.location.pathname)) return;
  window.gtag?.("event", name, params);
}

/** Kritik ürün düğmeleri serbest tıklama verisi yerine bu izinli aşamaları yollar. */
export function trackJourney(step: ProductJourneyStep, state: ProductJourneyState) {
  if (typeof window === "undefined" || !measurementAllowed()) return;
  window.dispatchEvent(new CustomEvent<JourneyDetail>("deployvera:journey", {
    detail: { step, state },
  }));
}

function routeStep(pathname: string): ProductJourneyStep | null {
  if (["/", "/tr", "/en", "/zh"].includes(pathname)) return "landing";
  if (pathname === "/register") return "registration";
  if (pathname === "/verify-otp") return "email_verification";
  if (pathname === "/login") return "sign_in";
  if (pathname === "/clientarea") return "dashboard";
  if (pathname === "/clientarea/profile") return "profile";
  if (pathname === "/clientarea/order") return "order";
  if (pathname.startsWith("/clientarea/invoices/") && pathname.endsWith("/pay")) return "payment";
  if (pathname.startsWith("/clientarea/invoices")) return "invoice";
  if (pathname === "/clientarea/deployments/new") return "deployment_setup";
  if (pathname.startsWith("/clientarea/services")) return "service_creation";
  if (/^\/(?:shared|container|vps|vds|domain|tr\/docker-hosting|en\/docker-hosting|deployvera-paas|predictable-pricing-paas)$/.test(pathname)) return "pricing";
  return null;
}

function journeySessionId() {
  const now = Date.now();
  try {
    const stored = JSON.parse(sessionStorage.getItem(JOURNEY_SESSION_KEY) || "null") as {
      id?: string; lastActivity?: number;
    } | null;
    const id = stored?.id && stored.lastActivity && now - stored.lastActivity < SESSION_IDLE_MS
      ? stored.id
      : crypto.randomUUID();
    sessionStorage.setItem(JOURNEY_SESSION_KEY, JSON.stringify({ id, lastActivity: now }));
    return id;
  } catch {
    return crypto.randomUUID();
  }
}

async function sendJourney(step: ProductJourneyStep, state: ProductJourneyState, durationMs?: number) {
  if(!measurementAllowed())return;
  const sessionId = journeySessionId();
  try {
    await api.recordJourneyEvent({
      consent: true,
      policyVersion:"measurement-2026-12-08",
      id: crypto.randomUUID(),
      sessionId,
      step,
      state,
      ...(durationMs === undefined ? {} : { durationMs: Math.min(3_600_000, Math.max(0, Math.round(durationMs))) }),
    }, Boolean(readSessionHint()));
  } catch {
    // Ölçüm arızası kullanıcı akışını ve hata ekranlarını asla etkilemez.
  }
}

const CONSENT_SYNCED_KEY="deployvera_measurement_consent_synced";

export default function MarketingMeasurement() {
  const session=useSessionHint();
  const sessionId=session?.id;
  const location = useLocation();
  const [allowed,setAllowed]=useState(false);
  useEffect(()=>{const sync=()=>{const enabled=measurementAllowed();if(!enabled)purgeOptionalMeasurementStorage();setAllowed(enabled);};sync();window.addEventListener(MEASUREMENT_CONSENT_EVENT,sync);window.addEventListener("storage",sync);return()=>{window.removeEventListener(MEASUREMENT_CONSENT_EVENT,sync);window.removeEventListener("storage",sync);};},[]);
  useEffect(()=>{
   // Send the choice once per user and change: the session object is recreated on every refresh, and each PUT is an audit-log row.
   const sync=()=>{const choice=readMeasurementChoice();if(!sessionId||!choice)return;const key=`${CONSENT_SYNCED_KEY}:${sessionId}`;try{if(localStorage.getItem(key)===choice)return;}catch{/* storage blocked: send anyway */}void api.saveMeasurementConsent(choice).then(()=>{try{localStorage.setItem(key,choice);}catch{/* ignore */}}).catch(()=>{});};
   sync();window.addEventListener(MEASUREMENT_CONSENT_EVENT,sync);return()=>window.removeEventListener(MEASUREMENT_CONSENT_EVENT,sync);
  },[sessionId]);
  const active = useRef<{ step: ProductJourneyStep; enteredAt: number } | null>(null);

  useEffect(() => {
    const next = mergeAttribution(readAttribution(), {
      referrer: document.referrer, siteHost: window.location.hostname, pathname: location.pathname, search: location.search,
    });
    memoryAttribution = next;
    try {
      sessionStorage.setItem(ATTRIBUTION_KEY, JSON.stringify(next));
      // Landing'de gelen ?ref= tam sayfa yüklemeyle /register'a taşınsın (signup bu anahtarı okur).
      const ref = new URLSearchParams(location.search).get("ref")?.trim();
      if (ref && /^[a-z0-9._-]{1,64}$/i.test(ref) && !sessionStorage.getItem("deployvera_ref_code")) sessionStorage.setItem("deployvera_ref_code", ref);
    } catch { /* depolama kapalı: bellek kopyası yeter */ }

    if (!location.pathname.startsWith("/tiramisu")) {
      void api.recordPageVisit({
        path: location.pathname,
        referrerHost: next.referrerHost || null,
        source: next.source || null,
        medium: next.medium || null,
        campaign: next.campaign || null,
        lang: typeof navigator !== "undefined" ? (navigator.language || "").split("-")[0] : null,
      }).catch(() => {});
    }
  }, [location.pathname, location.search]);

  // Davranış ölçümü: yalnız onay + bayrak; modül tembel yüklenir, panel/yönetim yollarında kapalıdır.
  useEffect(() => {
    if (!allowed) { void import("./behavior.client").then((behavior) => behavior.stopBehavior()); return; }
    let cancelled = false;
    void import("./behavior.client").then((behavior) => {
      if (cancelled || !behavior.startBehavior()) return;
      behavior.behaviorRoute(location.pathname, readAttribution());
    });
    return () => { cancelled = true; };
  }, [location.pathname, allowed]);

  useEffect(() => {
    if(!allowed){active.current=null;return;}
    const step = routeStep(location.pathname);
    const now = performance.now();
    if (active.current) {
      void sendJourney(active.current.step, "left", now - active.current.enteredAt);
    }
    active.current = step ? { step, enteredAt: now } : null;
    if (step) void sendJourney(step, "entered");
  }, [location.pathname,allowed]);

  // Sürtünme: aynı yerde kısa sürede art arda hızlı tıklama (bir şey takıldı/çalışmıyor işareti).
  // Yalnız "oldu" bilgisi gider; konum, öğe, metin ya da sayfa içeriği ölçülmez. Yönetim paneli dışlanır.
  useEffect(() => {
    if(!allowed||location.pathname.startsWith("/tiramisu"))return;
    const recent: Array<{ at: number; x: number; y: number }> = [];
    let lastSent = 0;
    const onClick = (event: MouseEvent) => {
      const now = Date.now();
      recent.push({ at: now, x: event.clientX, y: event.clientY });
      while (recent.length && now - recent[0].at > RAGE_WINDOW_MS) recent.shift();
      const close = recent.filter((click) => Math.hypot(click.x - event.clientX, click.y - event.clientY) <= RAGE_RADIUS_PX);
      if (close.length >= RAGE_CLICKS && now - lastSent > RAGE_COOLDOWN_MS) {
        lastSent = now;
        recent.length = 0;
        void sendJourney("friction", "failed");
      }
    };
    document.addEventListener("click", onClick, { capture: true, passive: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, [allowed, location.pathname]);

  useEffect(() => {
    if(!allowed)return;
    const onJourney = (event: Event) => {
      const { step, state } = (event as CustomEvent<JourneyDetail>).detail;
      void sendJourney(step, state);
    };
    window.addEventListener("deployvera:journey", onJourney);

    const previous = Number(localStorage.getItem(LAST_VISIT_KEY) || 0);
    if (previous && Date.now() - previous > 24 * 60 * 60 * 1000) {
      void sendJourney("return_visit", "completed");
    }
    localStorage.setItem(LAST_VISIT_KEY, String(Date.now()));

    return () => window.removeEventListener("deployvera:journey", onJourney);
  }, [allowed]);

  return null;
}
