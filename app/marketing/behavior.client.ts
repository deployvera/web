/**
 * Onaya bağlı, birinci taraf ziyaretçi davranış ölçümü (yalnız istemci).
 *
 * Toplananlar: olay adı, sayfa yolu, öğe kimliği (data-track veya kısa CSS seçici), x/y yüzdesi,
 * görünür kalma süresi, scroll derinliği ve kaynak. Toplanmayanlar: IP, parmak izi, form alanı
 * içeriği, metin girdisi, öğe metni, query/hash. Çerez kullanılmaz; oturum kimliği rastgele bir
 * UUID'dir ve sessionStorage'da durur. Onay yoksa, DNT/GPC açıksa, özellik bayrağı kapalıysa veya
 * yol /clientarea, /tiramisu ya da kimlik doğrulama sayfasıysa hiçbir şey kaydedilmez.
 * Scroll/animasyon davranışına dokunulmaz: yalnız pasif dinleyiciler kullanılır.
 */
import { apiUrl } from "../api/client";
import { behaviorPathAllowed, clampDurationMs, elementIdentifier, TOKEN } from "./behavior-policy";
import { MEASUREMENT_CONSENT_EVENT, measurementAllowed } from "./consent";

export const BEHAVIOR_SESSION_KEY = "deployvera_behavior_session_v1";
export const BEHAVIOR_SEEN_KEY = "deployvera_behavior_seen";
const POLICY_VERSION = "measurement-2026-12-08";
const IDLE_MS = 30 * 60 * 1000;
const FLUSH_MS = 10_000;
const MAX_BATCH = 40;
const MAX_CLICKS_PER_VIEW = 40;
const MAX_EVENTS_PER_SESSION = 400;

export const behaviorFeatureEnabled = () => import.meta.env.VITE_VISITOR_BEHAVIOR_ENABLED === "true";

type BehaviorEvent = Record<string, unknown> & { id: string; type: string; path: string };
type Session = { id: string; lastActivity: number; returning: boolean; count: number };

let queue: BehaviorEvent[] = [];
let session: Session | null = null;
let running = false;
let flushTimer: ReturnType<typeof setInterval> | undefined;
let cleanup: (() => void) | undefined;

let currentPath: string | null = null;
let visibleSince = 0;
let visibleAccumulated = 0;
let maxDepth = 0;
let clicksInView = 0;
let leaveSent = false;

const device = () => {
  const width = window.innerWidth;
  return width < 640 ? "mobile" : width < 1024 ? "tablet" : "desktop";
};

function privacySignalsOff() {
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
  return nav.doNotTrack === "1" || nav.globalPrivacyControl === true;
}

function readSession(): Session {
  const now = Date.now();
  try {
    const stored = JSON.parse(sessionStorage.getItem(BEHAVIOR_SESSION_KEY) || "null") as Session | null;
    if (stored?.id && now - stored.lastActivity < IDLE_MS) {
      stored.lastActivity = now;
      sessionStorage.setItem(BEHAVIOR_SESSION_KEY, JSON.stringify(stored));
      return stored;
    }
    const returning = localStorage.getItem(BEHAVIOR_SEEN_KEY) !== null;
    localStorage.setItem(BEHAVIOR_SEEN_KEY, "1");
    const fresh: Session = { id: crypto.randomUUID(), lastActivity: now, returning, count: 0 };
    sessionStorage.setItem(BEHAVIOR_SESSION_KEY, JSON.stringify(fresh));
    return fresh;
  } catch {
    return { id: crypto.randomUUID(), lastActivity: now, returning: false, count: 0 };
  }
}

function push(event: Omit<BehaviorEvent, "id">) {
  session ??= readSession();
  if (session.count >= MAX_EVENTS_PER_SESSION) return;
  session.count += 1;
  session.lastActivity = Date.now();
  try { sessionStorage.setItem(BEHAVIOR_SESSION_KEY, JSON.stringify(session)); } catch { /* yoksay */ }
  queue.push({ id: crypto.randomUUID(), device: device(), returning: session.returning, ...event } as unknown as BehaviorEvent);
  if (queue.length >= MAX_BATCH) flush();
}

export function flush() {
  if (!queue.length || !session || !measurementAllowed()) { queue = []; return; }
  const events = queue.splice(0, 50);
  const body = JSON.stringify({ consent: true, policyVersion: POLICY_VERSION, sessionId: session.id, events });
  const url = apiUrl("/measurement/behavior");
  try {
    if (navigator.sendBeacon?.(url, new Blob([body], { type: "application/json" }))) return;
  } catch { /* fetch'e düş */ }
  void fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true }).catch(() => {});
}

const scrollDepth = () => {
  const doc = document.documentElement;
  const total = Math.max(doc.scrollHeight, 1);
  return Math.min(100, Math.max(0, Math.round(((window.scrollY + window.innerHeight) / total) * 100)));
};

function accumulateVisible() {
  if (visibleSince) { visibleAccumulated += performance.now() - visibleSince; visibleSince = 0; }
}

function sendLeave() {
  if (currentPath === null || leaveSent) return;
  accumulateVisible();
  maxDepth = Math.max(maxDepth, scrollDepth());
  push({ type: "page_leave", path: currentPath, durationMs: clampDurationMs(visibleAccumulated), depth: maxDepth });
  leaveSent = true;
}

/** SPA rota değişimi: önceki sayfayı kapatır, yenisini açar. */
export function behaviorRoute(pathname: string, attribution: { source?: string; medium?: string; campaign?: string; referrerHost?: string } = {}) {
  if (!running) return;
  sendLeave();
  currentPath = null;
  if (!behaviorPathAllowed(pathname)) { flush(); return; }
  currentPath = (pathname.split(/[?#]/, 1)[0] || "/").slice(0, 200);
  visibleAccumulated = 0;
  visibleSince = document.visibilityState === "visible" ? performance.now() : 0;
  maxDepth = scrollDepth();
  clicksInView = 0;
  leaveSent = false;
  const token = (value?: string, max = 80) => (value && value.length <= max && TOKEN.test(value) ? value : undefined);
  push({
    type: "page_view", path: currentPath,
    source: token(attribution.source), medium: token(attribution.medium), campaign: token(attribution.campaign, 120),
    referrerHost: token(attribution.referrerHost, 120),
    lang: token((navigator.language || "").split("-")[0], 12),
  });
}

function onClick(event: MouseEvent) {
  if (currentPath === null || clicksInView >= MAX_CLICKS_PER_VIEW || !(event.target instanceof Element)) return;
  clicksInView += 1;
  const doc = document.documentElement;
  const x = Math.round((event.clientX / Math.max(window.innerWidth, 1)) * 100);
  const y = Math.round(((event.clientY + window.scrollY) / Math.max(doc.scrollHeight, 1)) * 100);
  push({
    type: "click", path: currentPath, element: elementIdentifier(event.target),
    x: Math.min(100, Math.max(0, x)), y: Math.min(100, Math.max(0, y)),
  });
}

let scrollFrame = 0;
function onScroll() {
  if (scrollFrame) return;
  scrollFrame = requestAnimationFrame(() => { scrollFrame = 0; maxDepth = Math.max(maxDepth, scrollDepth()); });
}

function onVisibility() {
  if (document.visibilityState === "hidden") {
    sendLeave();
    flush();
  } else if (currentPath !== null) {
    // Sekmeye dönüş: aynı sayfada süre saymaya devam eder, yeni bir kapanış gönderilebilir.
    leaveSent = false;
    visibleAccumulated = 0;
    visibleSince = performance.now();
  }
}

/**
 * Sayfa kapanışı (mobil tarayıcılar visibilitychange'i atlayabilir). Aynı görünüm için page_leave
 * yalnız bir kez gider; leaveSent bayrağı visibilitychange ve pagehide tekrarını engeller.
 */
function onPageHide() {
  sendLeave();
  flush();
}

/** bfcache'ten geri dönüş: sayfa yeniden görünür, yeni görüntüleme ve süre sayacı başlar. */
function onPageShow(event: PageTransitionEvent) {
  if (!event.persisted || currentPath === null) return;
  leaveSent = false;
  visibleAccumulated = 0;
  visibleSince = document.visibilityState === "visible" ? performance.now() : 0;
  maxDepth = scrollDepth();
  clicksInView = 0;
  push({ type: "page_view", path: currentPath });
}

function onGoal(event: Event) {
  const detail = (event as CustomEvent<{ step: string; state: string }>).detail;
  if (detail?.step === "registration_submit" && detail.state === "completed" && currentPath !== null) {
    push({ type: "goal", path: currentPath, element: "signup_completed" });
    flush();
  }
}

export function stopBehavior() {
  if (!running) return;
  running = false;
  cleanup?.();
  cleanup = undefined;
  clearInterval(flushTimer);
  queue = [];
  session = null;
  currentPath = null;
}

/** Yalnız özellik açık + onay verilmiş + DNT/GPC yokken başlar. */
export function startBehavior() {
  if (typeof window === "undefined") return false;
  if (running) return true;
  if (!behaviorFeatureEnabled() || !measurementAllowed() || privacySignalsOff()) return false;
  running = true;
  session = readSession();
  document.addEventListener("click", onClick, { capture: true, passive: true });
  window.addEventListener("scroll", onScroll, { passive: true });
  document.addEventListener("visibilitychange", onVisibility);
  window.addEventListener("pagehide", onPageHide);
  window.addEventListener("pageshow", onPageShow);
  window.addEventListener("deployvera:journey", onGoal);
  const onConsent = () => { if (!measurementAllowed()) stopBehavior(); };
  window.addEventListener(MEASUREMENT_CONSENT_EVENT, onConsent);
  flushTimer = setInterval(flush, FLUSH_MS);
  cleanup = () => {
    document.removeEventListener("click", onClick, { capture: true });
    window.removeEventListener("scroll", onScroll);
    document.removeEventListener("visibilitychange", onVisibility);
    window.removeEventListener("pagehide", onPageHide);
    window.removeEventListener("pageshow", onPageShow);
    window.removeEventListener("deployvera:journey", onGoal);
    window.removeEventListener(MEASUREMENT_CONSENT_EVENT, onConsent);
  };
  return true;
}
