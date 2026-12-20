import { GLITCHTIP_DSN, TRACES_SAMPLE_RATE, errorTrackingEnabled } from "./config";
import { DENY_URLS, IGNORE_ERRORS, createRateLimiter, scrubBreadcrumb, scrubEvent, type AuthFailureReason } from "./privacy";

type SentryModule = typeof import("./sdk.client");

let sdk: Promise<SentryModule | null> | null = null;
const authLimiter = createRateLimiter(60_000);
const early: unknown[] = [];

function queueEarly(event: ErrorEvent | PromiseRejectionEvent) {
  if (early.length < 5) early.push("reason" in event ? event.reason : event.error ?? event.message);
}

function loadSdk(): Promise<SentryModule | null> {
  sdk ??= import("./sdk.client").then((Sentry) => {
    Sentry.init({
      dsn: GLITCHTIP_DSN,
      environment: "production",
      // Sentry 11 replaced sendDefaultPii with dataCollection; everything off.
      dataCollection: { userInfo: false, cookies: false, httpHeaders: false, httpBodies: [], urlQueryParams: false },
      tracesSampleRate: TRACES_SAMPLE_RATE,
      // Never attach trace headers to API calls (would need CORS changes).
      tracePropagationTargets: [],
      // GlitchTip does not support these; keep them off explicitly.
      replaysSessionSampleRate: 0,
      replaysOnErrorSampleRate: 0,
      maxBreadcrumbs: 20,
      ignoreErrors: IGNORE_ERRORS,
      denyUrls: DENY_URLS,
      integrations: (defaults) => defaults.filter((i) => i.name !== "Breadcrumbs").concat(Sentry.browserTracingIntegration()),
      beforeSend: (event) => scrubEvent(event),
      beforeSendTransaction: (event) => scrubEvent(event),
      beforeBreadcrumb: (crumb) => scrubBreadcrumb(crumb),
    });
    window.removeEventListener("error", queueEarly);
    window.removeEventListener("unhandledrejection", queueEarly);
    for (const error of early.splice(0)) Sentry.captureException(error);
    return Sentry;
  }).catch(() => null);
  return sdk;
}

/** Idle fallback after load; first user input starts the SDK sooner (first paint and PageSpeed's measuring window stay free of its ~55 KB). */
const SDK_IDLE_DELAY_MS = 8000;
const SDK_START_EVENTS = ["pointerdown", "keydown", "touchstart", "scroll"] as const;

/** Starts the SDK after load: on first user input or after a long idle delay, whichever comes first. Early errors are queued (queueEarly). */
export function initErrorTracking() {
  if (!errorTrackingEnabled || typeof window === "undefined" || sdk) return;
  window.addEventListener("error", queueEarly);
  window.addEventListener("unhandledrejection", queueEarly);
  let timer: ReturnType<typeof setTimeout> | undefined;
  const start = () => {
    clearTimeout(timer);
    for (const name of SDK_START_EVENTS) window.removeEventListener(name, start);
    void loadSdk();
  };
  for (const name of SDK_START_EVENTS) window.addEventListener(name, start, { once: true, passive: true });
  const arm = () => { timer = setTimeout(start, SDK_IDLE_DELAY_MS); };
  if (document.readyState === "complete") arm();
  else window.addEventListener("load", arm, { once: true });
}

/** Route ErrorBoundary hook: reports unexpected render/loader errors. */
export function reportRouteError(error: unknown) {
  if (!errorTrackingEnabled || typeof window === "undefined") return;
  void loadSdk().then((Sentry) => Sentry?.captureException(error, { mechanism: { type: "react-router.error-boundary", handled: true } }));
}

/**
 * Client-side login failure signal. Only a coarse reason code is sent (never
 * the e-mail, password, token or API message); one event per reason per minute.
 */
export function reportAuthFailure(reason: AuthFailureReason | null) {
  if (!reason || !errorTrackingEnabled || typeof window === "undefined" || !authLimiter(reason)) return;
  void loadSdk().then((Sentry) => {
    Sentry?.captureEvent({
      message: "login_failed",
      level: "info",
      tags: { kind: "login_failed", reason },
      fingerprint: ["login_failed", reason],
    });
  });
}
