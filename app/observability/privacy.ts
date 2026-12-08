// Pure, dependency-free privacy rules for error tracking (GlitchTip / Sentry
// protocol). Kept free of imports so the unit tests can load it directly.

export const FILTERED = "[Filtered]";

/** Query/fragment parameter names whose values must never leave the browser. */
const SENSITIVE_PARAM = /token|secret|passw|pwd|code|otp|auth|key|sig|email|mail|phone|session|sid|state|challenge|nonce|credential|bearer|jwt|reset|invite|support/i;

const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const BEARER = /\b(Bearer|Basic)\s+[A-Za-z0-9._~+/=-]{8,}/gi;
const API_TOKEN = /\b(?:dvp|dvk|sk|pk|ghp|gho|ghs|xox[abp])_[A-Za-z0-9_-]{8,}\b/g;
const JWT = /\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{4,}\b/g;
/** Long opaque path segments (reset links, invite tokens, support tokens). */
const OPAQUE_SEGMENT = /^(?=.*\d)[A-Za-z0-9_-]{24,}$/;

/** Removes e-mail addresses, bearer credentials and API tokens from free text. */
export function scrubString(value: string): string {
  return value.replace(BEARER, "$1 " + FILTERED).replace(API_TOKEN, FILTERED).replace(JWT, FILTERED).replace(EMAIL, FILTERED);
}

function scrubPath(pathname: string): string {
  return pathname.split("/").map((segment) => (OPAQUE_SEGMENT.test(segment) ? "_token_" : segment)).join("/");
}

/** Keeps origin and path; filters sensitive query values and drops the fragment. */
export function scrubUrl(input: string, base = "https://deployvera.invalid"): string {
  if (typeof input !== "string" || input.length === 0) return input;
  try {
    const absolute = /^[a-z][a-z0-9+.-]*:/i.test(input);
    const url = new URL(input, base);
    for (const name of [...url.searchParams.keys()]) {
      url.searchParams.set(name, SENSITIVE_PARAM.test(name) ? FILTERED : scrubString(url.searchParams.get(name) ?? ""));
    }
    url.hash = "";
    url.pathname = scrubPath(decodeURIComponent(url.pathname)).split("/").map(encodeURIComponent).join("/");
    const text = absolute ? url.toString() : `${url.pathname}${url.search}`;
    return text.replace(/%5BFiltered%5D/g, FILTERED);
  } catch {
    return scrubString(input.split("#")[0].replace(/([?&][^=&]*=)[^&]*/g, `$1${FILTERED}`));
  }
}

type Json = Record<string, any>;

/** Breadcrumb filter: no input/console crumbs, no bodies, scrubbed URLs. */
export function scrubBreadcrumb<T extends Json>(crumb: T): T | null {
  const category = String(crumb.category ?? "");
  if (category === "console" || category.startsWith("ui.")) return null;
  const next: Json = { ...crumb };
  if (typeof next.message === "string") next.message = scrubString(next.message);
  if (next.data && typeof next.data === "object") {
    const data: Json = {};
    for (const [key, value] of Object.entries(next.data as Json)) {
      if (/body|payload|headers|cookie|input|value/i.test(key)) continue;
      data[key] = typeof value === "string" && /(^|\.)(url|from|to|href)$/i.test(key) ? scrubUrl(value) : typeof value === "string" ? scrubString(value) : value;
    }
    next.data = data;
  }
  return next as T;
}

const EXTENSION_FRAME = /^(?:chrome|moz|safari|safari-web|ms-browser)-extension:|^webkit-masked-url:|^extensions?\//i;

/** True when any stack frame belongs to a browser extension. */
export function isExtensionError(event: Json): boolean {
  const values: Json[] = event.exception?.values ?? [];
  return values.some((value) => (value.stacktrace?.frames ?? []).some((frame: Json) => EXTENSION_FRAME.test(String(frame.filename ?? frame.abs_path ?? ""))));
}

/** Event filter: drops identity, cookies, headers, bodies, query tokens, form data. */
export function scrubEvent<T extends Json>(event: T): T | null {
  if (isExtensionError(event)) return null;
  const next: Json = { ...event };
  delete next.user;
  delete next.server_name;
  if (typeof next.message === "string") next.message = scrubString(next.message);
  if (typeof next.transaction === "string") next.transaction = scrubUrl(next.transaction);
  if (next.logentry?.message) next.logentry = { ...next.logentry, message: scrubString(String(next.logentry.message)) };
  if (next.exception?.values) {
    next.exception = {
      ...next.exception,
      values: next.exception.values.map((value: Json) => (typeof value.value === "string" ? { ...value, value: scrubString(value.value) } : value)),
    };
  }
  if (next.request) {
    const request: Json = { ...next.request };
    delete request.cookies;
    delete request.data;
    delete request.query_string;
    delete request.env;
    const userAgent = request.headers?.["User-Agent"] ?? request.headers?.["user-agent"];
    delete request.headers;
    if (userAgent) request.headers = { "User-Agent": userAgent };
    if (typeof request.url === "string") request.url = scrubUrl(request.url);
    next.request = request;
  }
  if (Array.isArray(next.breadcrumbs)) next.breadcrumbs = next.breadcrumbs.map((crumb: Json) => scrubBreadcrumb(crumb)).filter(Boolean);
  if (Array.isArray(next.spans)) {
    next.spans = next.spans.map((span: Json) => {
      const copy: Json = { ...span };
      if (typeof copy.description === "string") copy.description = /^[A-Z]+ /.test(copy.description) ? copy.description.replace(/ (\S+)$/, (_, u) => " " + scrubUrl(u)) : scrubString(copy.description);
      if (copy.data) {
        copy.data = Object.fromEntries(Object.entries(copy.data as Json)
          .filter(([key]) => !/body|header|cookie|query/i.test(key))
          .map(([key, value]) => [key, typeof value === "string" ? (/url|href/i.test(key) ? scrubUrl(value) : scrubString(value)) : value]));
      }
      return copy;
    });
  }
  if (next.contexts?.trace?.data) {
    const { ["url.query"]: _query, ["url.fragment"]: _fragment, ...rest } = next.contexts.trace.data;
    next.contexts = { ...next.contexts, trace: { ...next.contexts.trace, data: rest } };
  }
  return next as T;
}

/** Known noise: browser quirks, cancelled requests and extension-injected code. */
export const IGNORE_ERRORS: Array<string | RegExp> = [
  /ResizeObserver loop/i,
  /^AbortError/i,
  /\bAbortError\b/,
  /The (?:user aborted a request|operation was aborted)/i,
  /Failed to fetch$/i,
  /^Load failed$/i,
  /NetworkError when attempting to fetch resource/i,
  /^cancell?ed$/i,
  /Non-Error promise rejection captured/i,
  /vite:preloadError/i,
  /Failed to fetch dynamically imported module/i,
  /Importing a module script failed/i,
  /\b(?:chrome|moz|safari)-extension\b/i,
  /Can't find variable: (?:gmo|_AutofillCallbackHandler)/i,
];

export const DENY_URLS: Array<string | RegExp> = [
  /^(?:chrome|moz|safari|safari-web|ms-browser)-extension:\/\//i,
  /extensions\//i,
  /^webkit-masked-url:/i,
  /challenges\.cloudflare\.com/i,
  /cdn\.paddle\.com/i,
  /googletagmanager\.com|google-analytics\.com/i,
];

/** At most one accepted key per window (default one minute). */
export function createRateLimiter(windowMs = 60_000, now: () => number = Date.now) {
  const last = new Map<string, number>();
  return function allow(key: string): boolean {
    const t = now();
    const previous = last.get(key);
    if (previous !== undefined && t - previous < windowMs) return false;
    last.set(key, t);
    if (last.size > 50) for (const [k, v] of last) if (t - v >= windowMs) last.delete(k);
    return true;
  };
}

export type AuthFailureReason = "invalid_credentials" | "locked" | "mfa_failed" | "turnstile_failed" | "rate_limited";

/** Maps an API error to a coarse login-failure reason; other errors are not reported. */
export function authFailureReason(error: { code?: string; httpStatus?: number } | null | undefined): AuthFailureReason | null {
  const code = error?.code;
  if (code === "INVALID_CREDENTIALS") return "invalid_credentials";
  if (code === "CAPTCHA_FAILED") return "turnstile_failed";
  if (code === "MFA_INVALID" || code === "MFA_REPLAY" || code === "OTP_INVALID") return "mfa_failed";
  if (code === "MFA_TOO_MANY" || code === "TOO_MANY_ATTEMPTS" || code === "ACCOUNT_LOCKED" || code === "LOCKED") return "locked";
  if (code === "RATE_LIMITED" || error?.httpStatus === 429) return "rate_limited";
  return null;
}
