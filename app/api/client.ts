import { managedToolSessionBody, managedToolSessionPath, type DatabaseSessionTool } from "./database-tools";
import type { BillingCurrency } from "../data/currency";
import { parseComposeIssues, type ComposeIssueDto } from "../clientarea/deployments/new/compose-issues";
import type { LegalAcceptanceInput } from "../legal/consent";
import type { ErrorTrackingState, IssueStatus, TrackingEvent, TrackingIssue } from "../clientarea/services/error-tracking";
import type { AccessConnections, AccessProjectDetail, AccessRange, AccessSummary } from "../shared/access-map";
/**
 * Hosting API istemcisi.
 *
 * Uç noktalar `hosting-panel/API/src/index.js` içinde tanımlı.
 *
 * Oturum iki jetonla yürüyor:
 *   * Erişim jetonu — kısa ömürlü (15 dk), `Authorization: Bearer` başlığında
 *     gider, panelde yalnızca bellekte durur.
 *   * Refresh token — API'nin yazdığı HttpOnly çerezde; bu dosya ona hiç
 *     dokunmaz, yalnızca isteklere `credentials: "include"` diyerek
 *     tarayıcının göndermesini sağlar.
 *
 * Erişim jetonunun süresi dolduğunda istek 401 döner; aşağıdaki mekanizma
 * bunu yakalayıp sessizce tazeler ve isteği bir kez tekrarlar. Tazeleme
 * jetonu her kullanımda YENİLENDİĞİ için (sunucuda rotasyon var), aynı anda
 * iki tazeleme çağrısı yapılmamalı: ikincisi artık geçersiz olan jetonu
 * sunar ve sunucu bunu jeton hırsızlığı sanabilir. Bu yüzden tazeleme
 * "tek uçuş" ile korunuyor — eşzamanlı çağrılar aynı sözü paylaşır.
 *
 * Hata dallarında API'nin `code` alanına bakıyoruz — `status` metni
 * kullanıcıya gösterilmez, çeviriler koda göre seçilir.
 */

import { cachedRead, clearReadCache, readCacheTtl } from "./read-cache";
import { adminSecurity, type ReauthIntent } from "./admin-security";
import type { AdminMcpApproval } from "../shared/admin-types";
import { openReauthWindow, clearReauthWindow } from "./reauth-window";
import { applyAccountReauthGrant, type AccountReauthGrant } from "./account-reauth-grant";
import { publishDeploymentUpdates } from "./deployment-updates";
import type { ArchiveDay, ArchiveLine } from "../clientarea/deployments/log-archive";
import {
  adoptSession,
  forgetSession,
  getAccessToken,
  isTailnetSession,
  millisUntilRefresh,
} from "./session";
import { internalMode } from "../lib/internal-mode";
import {
  VeyraAskError,
  errorKindFromHttp,
  retryAfterSeconds,
  readVeyraStream,
  type VeyraEvent,
} from "./assistant-stream";

/**
 * API adresi.
 *
 * `VITE_API_URL` verilmişse o kullanılır (üretimde beklenen yol). Verilmemişse
 * adres, sayfanın açıldığı makineye göre türetilir — sabit "localhost" yazmak
 * paneli yalnızca aynı bilgisayarda çalışır hale getiriyordu: telefondan ya da
 * Tailscale üzerinden bakıldığında "localhost" o cihazın kendisi oluyor ve
 * bütün istekler boşa gidiyordu.
 */
const API_PORT = import.meta.env.VITE_API_PORT ?? "8000";

function resolveBaseUrl() {
  // Tailnet adresi (<makine>.<tailnet>.ts.net): sunucudaki özel vekil API'yi aynı kaynaktan `/api` altında verir.
  if (typeof window !== "undefined" && window.location.hostname.endsWith(".ts.net")) return `${window.location.origin}/api`;

  const configured = import.meta.env.VITE_API_URL;
  if (configured) return String(configured).replace(/\/+$/, "");

  // Sunucu tarafı render sırasında `location` yok.
  if (typeof window === "undefined") return `http://localhost:${API_PORT}/api`;

  return `${window.location.protocol}//${window.location.hostname}:${API_PORT}/api`;
}

const BASE_URL = resolveBaseUrl();

/** API köküne göre mutlak adres (sendBeacon gibi `request` dışı çağrılar için). */
export const apiUrl = (path: string) => `${BASE_URL}${path}`;

export type VisitorBehaviorReport = {
  days: number;
  generatedAt: string;
  totals: { pageViews: number; sessions: number; newSessions: number; returningSessions: number };
  funnel: { landing: number; register: number; signedUp: number };
  firstDeploys: number;
  topPages: Array<{ path: string; views: number; sessions: number; avg_duration_ms: number | null; avg_scroll_pct: number | null }>;
  topSources: Array<{ source: string; medium: string; sessions: number }>;
  topElements: Array<{ element: string; path: string; clicks: number; sessions: number }>;
  clickedBeforeSignup: Array<{ element: string; sessions: number }>;
  heatPaths: Array<{ path: string; clicks: number }>;
  heat: Array<{ x: number; y: number; n: number }>;
};

/** API'nin döndürdüğü kullanıcı gövdesi. */
export type ApiUser = {
  id: string;
  email: string;
  name: string | null;
  surname: string | null;
  phone?: string | null;
  role: string;
  status:
    "PENDING_VERIFICATION" | "ACTIVE" | "SUSPENDED" | "BANNED" | "DELETED";
  created_at?: string;
};

/** Yalnızca `/me` yanıtında dönen, şifresi çözülmüş kişisel alanlar. */
export type ApiProfile = ApiUser & {
  discount_percent?: number;
  address: string | null;
  has_address: boolean;
  city: string | null;
  country: string | null;
  zip: string | null;
  birthdate: string | null;
  has_birthdate: boolean;
  gender: string | null;
  has_gender: boolean;
  has_phone: boolean;
  /** TC kimlik numarası — veritabanında şifreli tutulur. */
  social_security_number: string | null;
  /** Kimlik belgesi mevcut mu; numaranın kendisi normal yanıtta dönmez. */
  has_identity_record: boolean;
  email_verified: boolean;
  phone_verified: boolean;
  build_failure_notifications: boolean;
};

export type ApiError = {
  /** HTTP durumu — ağ hatasında 0. */
  httpStatus: number;
  /** API'nin `code` alanı; arayüz mesajı buna göre seçilir. */
  code?: string;
  /** API'nin `status` metni ya da ağ hatası mesajı (günlük için). */
  message: string;
  /** Kalan OTP deneme hakkı. */
  attemptsLeft?: number;
  /** Yeniden gönderim ya da hız sınırı için beklenmesi gereken saniye. */
  retryAfterSeconds?: number;
  /** PASSWORD_TOO_SHORT'ta sunucunun dayattığı asgari uzunluk. */
  minLength?: number;
  issues?: ComposeIssueDto[];
  /** PUBLIC_SUBDOMAIN_TAKEN: sunucunun önerdiği boş alt alan adı. */
  suggestion?: string;
  /** DNS_RECORD_CONFLICT'ta çakışan kayıtlar (doğrulanmış biçimde). */
  conflicts?: DnsConflict[];
  supportToken?: string;
  /** ERROR_TRACKING_NOT_ELIGIBLE: uygunluk reddinin nedeni (free_plan | trial_ended). */
  reason?: string;
  /** PENDING_VERIFICATION girişinde sunucu taze kod yolladıysa teslimat bilgisi. */
  otpSentTo?: string;
  otpChannel?: "EMAIL" | "SMS";
  otpExpiresInSeconds?: number;
};

export type AccessToken = {
  id: string;
  name: string;
  tokenPrefix: string;
  scopes: string[];
  createdAt: string;
  expiresAt: string;
  lastUsedAt: string | null;
  /** Her dağıtımda onay iste (eski API'de alan yok). */
  requireDeployApproval?: boolean;
};

export type OAuthGrant = {
  id: string;
  clientName: string;
  scopes: string[];
  createdAt: string;
  lastUsedAt: string | null;
  expiresAt: string;
  requireDeployApproval?: boolean;
};

/** GET /oauth/authorize/preview yanıtı (sözleşme v2). */
export type OAuthPreview = {
  client: { name: string; host_of_redirect?: string; redirectHost?: string; logo?: string | null; verified?: boolean; verified_domain?: string };
  scopes?: string[];
  resourceName?: string;
};

export type AgentApproval = {
  id: string;
  status: string;
  createdAt?: string;
  expiresAt?: string;
  /** `create_project` için `projectName` hizmet adıdır; `repoUrl`/`branch` yalnız onu, `domain` set/remove_domain'i taşır. */
  action?: { kind?: string; projectName?: string; detail?: string; repoUrl?: string; branch?: string; domain?: string };
  /** İsteyen jeton: "pat" | "oauth" ve etiketi (PAT adı / bağlı uygulama adı). */
  tokenKind?: string;
  tokenLabel?: string;
  decidedAt?: string | null;
};

/** Derleme ön kontrol bulgusu: mesajı API TR/EN üretir; diğer diller İngilizceye düşer. */
export type BuildPreflightFinding = {
  code: string;
  severity: "block" | "fix" | "warn";
  message: { tr: string; en: string };
  fix?: { field: string; from: string | number; to: string | number };
  applied?: boolean;
};
export type BuildPreflight = { checkedAt: string; mode: string; blocked: boolean; source?: string; findings: BuildPreflightFinding[]; /** Ağır derleme sinyalleri; eski API'de yok, panel build-signals.ts ile doğrular. */ buildSignals?: unknown };

export class HostingApiError extends Error {
  httpStatus: number;
  code?: string;
  attemptsLeft?: number;
  retryAfterSeconds?: number;
  minLength?: number;
  conflicts?: DnsConflict[];
  supportToken?: string;
  /** ERROR_TRACKING_NOT_ELIGIBLE: uygunluk reddinin nedeni (free_plan | trial_ended). */
  reason?: string;
  otpSentTo?: string;
  otpChannel?: "EMAIL" | "SMS";
  otpExpiresInSeconds?: number;
  /** COMPOSE_INVALID: sunucunun reddettiği Compose kuralları (kod + servis + parametre). */
  issues?: ComposeIssueDto[];
  suggestion?: string;

  constructor({
    httpStatus,
    code,
    message,
    attemptsLeft,
    retryAfterSeconds,
    minLength,
    conflicts,
    issues,
    suggestion,
    supportToken,
    reason,
    otpSentTo,
    otpChannel,
    otpExpiresInSeconds,
  }: ApiError) {
    super(message);
    this.name = "HostingApiError";
    this.httpStatus = httpStatus;
    this.code = code;
    this.attemptsLeft = attemptsLeft;
    this.retryAfterSeconds = retryAfterSeconds;
    this.minLength = minLength;
    this.conflicts = conflicts;
    this.issues = issues;
    this.suggestion = suggestion;
    this.supportToken = supportToken;
    this.reason = reason;
    this.otpSentTo = otpSentTo;
    this.otpChannel = otpChannel;
    this.otpExpiresInSeconds = otpExpiresInSeconds;
  }
}

/** Gövdedeki `conflicts` dizisinden yalnızca şekli tutan girdileri alır. */
function parseDnsConflicts(value: unknown): DnsConflict[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const list: DnsConflict[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const { type, name, existing, wanted } = item as Record<string, unknown>;
    const wantedValue = wanted && typeof wanted === "object" ? (wanted as Record<string, unknown>).value : undefined;
    if (typeof type !== "string" || typeof name !== "string" || typeof wantedValue !== "string") continue;
    list.push({ type, name, existing: typeof existing === "string" ? existing : "", wanted: wanted as DnsRecord });
  }
  return list;
}

const numberOrUndefined = (value: unknown) =>
  typeof value === "number" ? value : undefined;

function idempotencyFingerprint(value: unknown) {
  const text = JSON.stringify(value);
  let hash = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(36);
}

function newIdempotencyKey() {
  return globalThis.crypto?.randomUUID?.() ??
    `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
}

async function requestIdempotent<T>(
  scope: string,
  input: unknown,
  path: string,
  options: RequestOptions,
): Promise<T> {
  const storageKey = `deployvera:idempotency:${scope}:${idempotencyFingerprint(input)}`;
  let key: string = newIdempotencyKey();
  try {
    key = sessionStorage.getItem(storageKey) || key;
    sessionStorage.setItem(storageKey, key);
  } catch {
    // Browser storage may be disabled; the request still carries a per-attempt key.
  }

  try {
    const result = await request<T>(path, { ...options, idempotencyKey: key });
    try { sessionStorage.removeItem(storageKey); } catch { /* storage is optional */ }
    return result;
  } catch (error) {
    const keepKey = error instanceof HostingApiError && (
      error.code === "IDEMPOTENCY_IN_PROGRESS" || error.httpStatus === 0 ||
      ([502, 503, 504].includes(error.httpStatus) && !error.code)
    );
    if (!keepKey) {
      try { sessionStorage.removeItem(storageKey); } catch { /* storage is optional */ }
    }
    throw error;
  }
}

type RequestOptions = {
  body?: unknown;
  rawBody?: BodyInit;
  headers?: Record<string, string>;
  method?: string;
  /** Erişim jetonu iliştirilsin ve 401'de tazeleme denensin mi. */
  auth?: boolean;
  /** İç kullanım: tazelemeden sonraki tekrar denemede sonsuz döngü olmasın. */
  retry?: boolean;
  /** Yönetim kilidi jetonu — yalnızca /admin uçlarında. */
  unlock?: boolean;
  /** Taze kimlik doğrulama jetonu — hassas veri okumaları ve yazımlarında. */
  reauth?: boolean;
  /** Veritabanı sırrı/oturumu için tek kullanımlık hesap onayı. */
  accountReauthToken?: string;
  /** Telemetry gibi veri listelerini değiştirmeyen yazma istekleri önbelleği bozmasın. */
  invalidateReadCache?: boolean;
  /** Server-side deduplication token for retry-safe POST requests. */
  idempotencyKey?: string;
  /** Internal bounded retry counter. */
  idempotencyRetry?: number;
};

export type DnsRecord = {
  type: "TXT" | "CNAME" | "A" | "AAAA";
  name: string;
  value: string;
  purpose: "OWNERSHIP" | "ROUTING";
  note?: "APEX_A_RECORD" | "WILDCARD";
};

/** `GET /dns/provider` ve `POST /dns/auto-setup` (CUSTOM_DOMAINS_DESIGN.md, Bölüm D). */
export type DnsMethod = "REGISTRAR_OWNED" | "CLOUDFLARE_TOKEN" | "DOMAIN_CONNECT" | "MANUAL";

export type DnsProviderInfo = {
  domain: string;
  zone: string;
  nameservers: string[];
  provider: { id: string; name: string; dashboardUrl: string | null } | null;
  methods: DnsMethod[];
};

export type DnsAutoSetupTarget =
  | { kind: "DEPLOYMENT"; deploymentId: string; domain: string; includeWww?: boolean }
  | { kind: "ACCOUNT_DOMAIN"; accountDomainId: string };

export type DnsAutoSetupBody = {
  target: DnsAutoSetupTarget;
  method: "CLOUDFLARE_TOKEN" | "REGISTRAR_OWNED";
  /** Yalnızca bu istek için; saklanmaz, günlüğe yazılmaz. */
  cloudflareToken?: string;
  replaceConflicts?: boolean;
};

/** `POST /dns/check`: salt okunur canlı izleme; her kayıt için `seen`. */
export type DnsCheckResult = {
  records: Array<DnsRecord & { seen: boolean }>;
  ready: boolean;
  checkedAt?: string;
};

export type DnsConflict = { type: string; name: string; existing: string; wanted: DnsRecord };

export type DnsAutoSetupResult = { applied: DnsRecord[]; skipped: DnsRecord[] };

export type DomainVerification = {
  alreadyVerified: boolean;
  domain: string;
  includeWww: boolean;
  hostnames: string[];
  /** Hesap alan adından devralınan sahiplikte `true`; TXT alanları `null` gelir. */
  ownershipInherited?: boolean;
  recordName?: string | null;
  recordType?: "TXT" | null;
  recordValue?: string | null;
  expiresInSeconds?: number | null;
  dnsTarget: string;
  records: DnsRecord[];
};

export type DomainConnection = {
  deploymentId: string;
  deploymentName: string;
  serviceId: string;
  hostname: string;
  includeWww: boolean;
  hostnames: string[];
  dnsTarget: string;
  deploymentStatus: string;
  registrationId: string | null;
};

export type DomainCandidate = {
  deploymentId: string;
  deploymentName: string;
  serviceId: string;
  dnsTarget: string | null;
  eligible: boolean;
  reason: null | "TRIAL" | "FREE_PLAN" | "PRIVATE" | "UNSUPPORTED" | "SERVICE_INACTIVE";
  customDomain: string | null;
  /** Varsayılan alt alan adı etiketi (hesap alan adları); eski API'de yoktur. */
  suggestedLabel?: string;
};

/** Yalnızca doğrulanmış hesap alan adları gelir. */
export type DomainConnectionAccountDomain = { id: string; domain: string; autoAssign: boolean; /** Taban alt alan adı; eski API'de yoktur. */ baseLabel?: string | null };

export type DomainConnectionsResponse = {
  connections: DomainConnection[];
  candidates: DomainCandidate[];
  accountDomains?: DomainConnectionAccountDomain[];
};

export type AccountDomainProject = { deploymentId: string; deploymentName: string; hostname: string };

export type AccountDomain = {
  id: string;
  domain: string;
  status: "PENDING" | "VERIFIED";
  /** Projeler `<etiket>.<baseLabel>.<domain>` yayınlanır; null/yok = doğrudan `<etiket>.<domain>`. */
  baseLabel?: string | null;
  /** Joker kaydın adı (`*.<baseLabel>.<domain>`); eski API'de yoktur. */
  wildcardName?: string;
  autoAssign: boolean;
  wildcardReady: boolean | null;
  wildcardCheckedAt: string | null;
  verifiedAt: string | null;
  registrationId: string | null;
  createdAt: string;
  records: DnsRecord[];
  projects: AccountDomainProject[];
};

export type AccountDomainsResponse = { edgeTarget: string; domains: AccountDomain[] };

export type DomainCheckResult = {
  hostname: string;
  checks: { hostname: string; pointsToTarget: boolean }[];
  checkedAt: string;
};

export type DomainRegistrarInfo = {
  available: boolean;
  currency?: string;
  taxRate?: number;
  tlds?: { tld: string; registerPrice: number | string; renewPrice: number | string }[];
};

export type DomainSearchPrice = { currency: string; register: number | string; renew: number | string; taxRate: number | string };
export type DomainSearchResult = {
  domain: string;
  tld: string;
  available: boolean;
  price: DomainSearchPrice | null;
  reason: null | "TAKEN" | "NOT_SOLD" | "PREMIUM" | "UNSUPPORTED";
};
export type DomainSearchResponse = { query: string; results: DomainSearchResult[] };

export type DomainRegistrationStatus = "PENDING_PAYMENT" | "REGISTERING" | "ACTIVE" | "FAILED" | "CANCELLED" | "EXPIRED";
export type DomainRegistration = {
  id: string;
  domain: string;
  status: DomainRegistrationStatus;
  years: number;
  currency: string;
  total: number | string;
  invoiceId: string | null;
  expiresAt: string | null;
  deploymentId: string | null;
  /** "Hesap alan adım olsun" siparişi (projeyle birlikte olamaz). */
  asAccountDomain?: boolean;
  makeDefault?: boolean;
  /** Kurulum tamamlanınca oluşan hesap alan adı satırı. */
  accountDomainId?: string | null;
  failureCode: string | null;
  createdAt: string;
};

export type DomainRegistrationInput = {
  domain: string;
  years: number;
  currency: BillingCurrency;
  deploymentId?: string | null;
  includeWww?: boolean;
  /** deploymentId ile birlikte gönderilmez (API 400 döner). */
  asAccountDomain?: boolean;
  /** Yalnız asAccountDomain ile; kullanıcının varsayılanı yoksa varsayılan yapılır. */
  makeDefault?: boolean;
  legalAcceptance: LegalAcceptanceInput;
};

export type AdminDomainPrice = {
  tld: string;
  currency: string;
  registerPrice: number | string;
  renewPrice: number | string;
  active: boolean;
  /** Yalnızca yöneticiye döner; sağlayıcı maliyeti. */
  registrarCost?: number | string | null;
  registrarCostCurrency?: string | null;
  updatedAt?: string | null;
};

export type AdminDomainRegistration = DomainRegistration & {
  userId?: string;
  userEmail?: string;
  attempts?: number;
  registrar?: string | null;
  registrarRef?: string | null;
};

export type { ReauthIntent };

export const syncAdminSecurityFromPeers = (waitMs = 180) => adminSecurity.syncFromPeers(waitMs);
export const setAdminUnlock = (token: string | null, expiresInSeconds = 0) => adminSecurity.setUnlock(token, expiresInSeconds);
/** VPN oturumunda sunucu kilit aramaz; panel de "kilitli" göstermez. */
export const hasAdminUnlock = () => isTailnetSession() || adminSecurity.hasUnlock();
export const subscribeAdminSecurity = (listener: Parameters<typeof adminSecurity.subscribe>[0]) => adminSecurity.subscribe(listener);
export const adminUnlockMillisRemaining = () => adminSecurity.unlockMillisRemaining();
/**
 * Reauth kilitten ayrı ve çok daha kısa ömürlüdür. Kalıcı depoya yazılmaz;
 * yalnız bellekte ve o anda açık aynı-origin sekmelerde yaşar.
 */
export const setAdminReauth = (token: string | null, expiresInSeconds = 0, intent?: ReauthIntent) =>
  adminSecurity.setReauth(token, expiresInSeconds, intent);
export const hasValidAdminReauth = (intent?: ReauthIntent) => isTailnetSession() || adminSecurity.hasValidReauth(intent);
export const clearAdminSecurity = () => adminSecurity.clear();

async function rawRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const {
    body,
    rawBody,
    method = body === undefined && rawBody === undefined ? "GET" : "POST",
    auth = false,
  } = options;
  const token = auth ? getAccessToken() : null;
  const unlock = options.unlock ? adminSecurity.headerUnlock() : null;
  const requestIntent = { method: method.toUpperCase(), path: path.split("?", 1)[0] };
  const reauth = options.reauth ? adminSecurity.reauthFor(requestIntent) : null;
  let response: Response;

  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      // Refresh token çerezinin gidip gelebilmesi için şart.
      credentials: "include",
      headers: {
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
        ...options.headers,
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(unlock ? { "X-Admin-Unlock": unlock.token } : {}),
        ...(reauth
          ? { "X-Admin-Reauth": reauth.token }
          : {}),
        ...(options.accountReauthToken
          ? { "X-Account-Reauth": options.accountReauthToken }
          : {}),
        ...(options.idempotencyKey ? { "Idempotency-Key": options.idempotencyKey } : {}),
      },
      body: rawBody ?? (body === undefined ? undefined : JSON.stringify(body)),
    });
  } catch (error) {
    if (reauth?.intent) adminSecurity.consumeReauth(reauth.token);
    // Ağ/CORS hatası: API kapalı ya da erişilemiyor.
    throw new HostingApiError({
      httpStatus: 0,
      code: "NETWORK",
      message: error instanceof Error ? error.message : "Network error",
    });
  }

  // Hedefe bağlı jeton sunucu tarafında ilk denemede tüketilir; yanıt başarılı
  // olmasa bile istemci tekrar kullanmaya çalışmamalı.
  if (reauth?.intent) adminSecurity.consumeReauth(reauth.token);

  let payload: Record<string, unknown> = {};
  try {
    payload = await response.json();
  } catch {
    // Gövdesi olmayan ya da JSON olmayan yanıt.
  }

  if (!response.ok) {
    // Yalnızca GÖNDERDİĞİMİZ jeton reddedildiyse temizle. Jeton hiç
    // gönderilmediyse (bu sekmede kilit yok) kardeş sekmelerin kilidine
    // dokunmak, "her yerde kilitlendi" hatasının kaynağıydı.
    if (payload.code === "ADMIN_UNLOCK_REQUIRED") adminSecurity.rejectUnlock(unlock?.token);
    // Sunucu onayı reddettiyse (süresi dolmuş/geçersiz) bellekteki jetonu
    // da düşürüyoruz — aksi halde bir sonraki tıklama ölü jetonla aynı
    // hatayı sessizce tekrarlar, kullanıcı hep "başarısız" görür.
    if (payload.code === "REAUTH_REQUIRED") adminSecurity.consumeReauth(reauth?.token);
    // Sunucu pencereyi kabul etmediyse (süre doldu, jeton yenilendi) şifre penceresi yeniden görünsün.
    if (payload.code === "ACCOUNT_REAUTH_REQUIRED" || payload.code === "SESSION_REVOKED") clearReauthWindow();

    throw new HostingApiError({
      httpStatus: response.status,
      // OAuth uçları RFC 6749 biçiminde ham `error`/`error_description` döndürür (küçük harf);
      // diğer uçlar `code` kullanır. İkisi de büyük harfli tek kod alanına indirgenir.
      code: typeof payload.code === "string"
        ? payload.code
        : typeof payload.error === "string" ? payload.error.toUpperCase() : undefined,
      message:
        typeof payload.status === "string"
          ? payload.status
          : typeof payload.error_description === "string"
            ? payload.error_description
            : `HTTP ${response.status}`,
      attemptsLeft: numberOrUndefined(payload.attemptsLeft),
      retryAfterSeconds: numberOrUndefined(payload.retryAfterSeconds),
      minLength: numberOrUndefined(payload.minLength),
      conflicts: payload.code === "DNS_RECORD_CONFLICT" ? parseDnsConflicts(payload.conflicts) : undefined,
      issues: payload.code === "COMPOSE_INVALID" ? parseComposeIssues(payload.issues) : undefined,
      suggestion: payload.code === "PUBLIC_SUBDOMAIN_TAKEN" && typeof payload.suggestion === "string" ? payload.suggestion : undefined,
      supportToken: typeof payload.supportToken === "string" ? payload.supportToken : undefined,
      reason: payload.code === "ERROR_TRACKING_NOT_ELIGIBLE" && typeof payload.reason === "string" ? payload.reason : undefined,
      otpSentTo: typeof payload.otpSentTo === "string" ? payload.otpSentTo : undefined,
      otpChannel: payload.otpChannel === "SMS" || payload.otpChannel === "EMAIL" ? payload.otpChannel : undefined,
      otpExpiresInSeconds: numberOrUndefined(payload.otpExpiresInSeconds),
    });
  }

  if (/^\/(?:admin\/)?(?:deployments|services\/[^/]+\/deployments)(?:\/|\?|$)/.test(path)) publishDeploymentUpdates(payload, path);
  return payload as T;
}

// ------------------------------------------------------------- tazeleme ---

export type SessionResponse = {
  status: string;
  token: string;
  expiresInSeconds: number;
  /** Sunucu "beni hatırla" tercihini geri bildiriyor; ipucu çerezinin ömrü buna bakar. */
  remembered?: boolean;
  user: ApiUser;
};

/** Oturum koptuğunda haber verilecek taraf (panel yerleşimi buraya abone olur). */
type SessionLostHandler = (reason: string) => void;
let sessionLostHandler: SessionLostHandler | null = null;

export function onSessionLost(handler: SessionLostHandler | null) {
  sessionLostHandler = handler;
}

/**
 * Aynı anda birden çok tazeleme çağrısı yapılmasını engelleyen "tek uçuş".
 * Sunucu her tazelemede jetonu değiştirdiği için ikinci eşzamanlı çağrı
 * geçersiz jeton sunar; sunucu bunu hırsızlık sayıp tüm oturumları düşürebilir.
 */
let refreshInFlight: Promise<boolean> | null = null;

const REFRESH_LOCK_NAME = "deployvera-refresh-token";
/** Başka bir sekme kilidi takılı tutarsa sonsuza dek beklemeyelim. */
const REFRESH_LOCK_TIMEOUT_MS = 15_000;

/**
 * Refresh token çerezi tüm sekmelerde ortaktır ve her tazelemede döner.
 * Tek-uçuş yalnızca bu sekmeyi korur; iki sekmenin aynı anda tazelemesi
 * sunucuda "yeniden kullanım" şüphesine (ya da yarış penceresine) düşer.
 * Web Locks ile tazelemeleri tarayıcı genelinde sıraya koyuyoruz: ikinci
 * sekme, birincinin yeni çerezini görerek istek atar. API yoksa ya da kilit
 * alınamazsa (zaman aşımı) eski davranışa dönülür — sunucu tarafında kısa
 * bir yarış payı zaten var.
 */
async function withRefreshLock<T>(task: () => Promise<T>): Promise<T> {
  const locks = typeof navigator === "undefined" ? undefined : navigator.locks;
  if (!locks?.request) return task();
  try {
    return await locks.request(
      REFRESH_LOCK_NAME,
      { signal: AbortSignal.timeout(REFRESH_LOCK_TIMEOUT_MS) },
      task,
    );
  } catch (error) {
    // Yalnızca kilit ALMA zaman aşımında yedek yola geç; görevin kendi hatası yukarı çıkar.
    if (error instanceof DOMException && (error.name === "AbortError" || error.name === "TimeoutError")) return task();
    throw error;
  }
}

async function performRefresh(): Promise<boolean> {
  try {
    const response = await withRefreshLock(() => rawRequest<SessionResponse>("/refresh-token", {
      method: "POST",
    }));
    adoptSession(
      response.user,
      response.token,
      response.expiresInSeconds,
      response.remembered ?? false,
    );
    return true;
  } catch (error) {
    const code = error instanceof HostingApiError ? error.code : undefined;

    // Ağ hatasında oturumu ATMIYORUZ: internet gitmiş olabilir, jeton hâlâ
    // geçerli. Yalnızca sunucu "bu jeton geçersiz" dediğinde çıkış yapılır.
    if (code === "NETWORK") return false;

    clearAdminSecurity();
    forgetSession();
    sessionLostHandler?.(code ?? "INVALID_REFRESH");
    return false;
  } finally {
    refreshInFlight = null;
  }
}

/** Geçerli erişim jetonu yoksa tazeler. Eşzamanlı çağrılar tek isteğe iner. */
export function ensureAccessToken(force = false): Promise<boolean> {
  if (!force && getAccessToken()) return Promise.resolve(true);
  refreshInFlight ??= performRefresh();
  return refreshInFlight;
}

async function requestUncached<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  if (options.auth && !getAccessToken()) {
    // Bellekteki jeton yok (sayfa yenilenmiş) ya da süresi dolmuş.
    await ensureAccessToken();
  }

  try {
    return await rawRequest<T>(path, options);
  } catch (error) {
    const retryCount = options.idempotencyRetry ?? 0;
    const retryable = error instanceof HostingApiError && (
      error.httpStatus === 0 || ([502, 503, 504].includes(error.httpStatus) && !error.code)
    );
    if (options.idempotencyKey && retryable && retryCount < 2) {
      await new Promise((resolve) => setTimeout(resolve, retryCount === 0 ? 300 : 900));
      return requestUncached<T>(path, { ...options, idempotencyRetry: retryCount + 1 });
    }

    const unauthorized =
      error instanceof HostingApiError &&
      error.httpStatus === 401 &&
      options.auth &&
      (!error.code || ["NO_SESSION", "SESSION_REVOKED"].includes(error.code));

    if (!unauthorized || options.retry) throw error;

    // Jeton sunucuya göre geçersiz — bir kez tazeleyip tekrar deniyoruz.
    const refreshed = await ensureAccessToken(true);
    if (!refreshed) throw error;

    return rawRequest<T>(path, { ...options, retry: true });
  }
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const method = (options.method ?? (options.body === undefined && options.rawBody === undefined ? "GET" : "POST")).toUpperCase();
  if (method !== "GET" && options.invalidateReadCache !== false) {
    clearReadCache();
    try { return await requestUncached<T>(path, options); }
    finally { clearReadCache(); }
  }
  const ttl = readCacheTtl(path, Boolean(options.auth));
  if (typeof window === "undefined" || !ttl) return requestUncached<T>(path, options);
  if (options.auth && !getAccessToken()) await ensureAccessToken();
  const token = options.auth ? getAccessToken() : null;
  if (options.auth && !token) return requestUncached<T>(path, options);
  return cachedRead(`${token ?? "public"}:${path}`, ttl, () => requestUncached<T>(path, options));
}

async function requestBlob(path: string, options: { unlock?: boolean; retry?: boolean } = {}): Promise<Blob> {
  if (!getAccessToken()) await ensureAccessToken();
  const unlock = options.unlock ? adminSecurity.headerUnlock() : null;
  const response = await fetch(`${BASE_URL}${path}`, {
    credentials: "include",
    headers: {
      ...(getAccessToken() ? { Authorization: `Bearer ${getAccessToken()}` } : {}),
      ...(unlock ? { "X-Admin-Unlock": unlock.token } : {}),
    },
  });
  if (response.status === 401 && !options.retry && await ensureAccessToken(true)) {
    return requestBlob(path, { ...options, retry: true });
  }
  if (!response.ok) {
    let payload: Record<string, unknown> = {};
    try { payload = await response.json(); } catch { /* empty/non-JSON error */ }
    throw new HostingApiError({
      httpStatus: response.status,
      code: typeof payload.code === "string" ? payload.code : undefined,
      message: typeof payload.status === "string" ? payload.status : `HTTP ${response.status}`,
    });
  }
  return response.blob();
}

async function privilegedBinary(
  path: string,
  options: { accountReauthToken: string; body?: Blob; confirmName?: string; retry?: boolean },
): Promise<Blob> {
  if (!getAccessToken()) await ensureAccessToken();
  const unlock = adminSecurity.headerUnlock();
  const response = await fetch(`${BASE_URL}${path}`, {
    method: options.body ? "POST" : "GET",
    credentials: "include",
    headers: {
      ...(getAccessToken() ? { Authorization: `Bearer ${getAccessToken()}` } : {}),
      ...(unlock ? { "X-Admin-Unlock": unlock.token } : {}),
      "X-Account-Reauth": options.accountReauthToken,
      ...(options.body ? { "Content-Type": "application/octet-stream" } : {}),
      ...(options.confirmName ? { "X-Confirm-Database": options.confirmName } : {}),
    },
    ...(options.body ? { body: options.body } : {}),
  });
  if (response.status === 401 && !options.retry && await ensureAccessToken(true)) {
    return privilegedBinary(path, { ...options, retry: true });
  }
  if (!response.ok) {
    let payload: Record<string, unknown> = {};
    try { payload = await response.json(); } catch { /* empty/non-JSON error */ }
    throw new HostingApiError({
      httpStatus: response.status,
      code: typeof payload.code === "string" ? payload.code : undefined,
      message: typeof payload.status === "string" ? payload.status : `HTTP ${response.status}`,
    });
  }
  return response.blob();
}

export type AskVeyraInput = {
  message: string;
  conversationId: string;
  locale: "tr" | "en" | "de" | "fr" | "zh";
};

/** İstek gövdesi yalnızca sözleşme alanlarını taşır; fazla alan sunucuda reddedilir. */
const askBody = ({ message, conversationId, locale }: AskVeyraInput) => JSON.stringify({ message, conversationId, locale });

async function postAsk(input: AskVeyraInput, signal: AbortSignal): Promise<Response> {
  try {
    return await fetch(`${BASE_URL}/assistant/ask`, {
      method: "POST",
      credentials: "include",
      signal,
      headers: {
        "Content-Type": "application/json",
        Accept: "text/event-stream",
        ...(getAccessToken() ? { Authorization: `Bearer ${getAccessToken()}` } : {}),
      },
      body: askBody(input),
    });
  } catch (error) {
    if (signal.aborted) throw error;
    throw new VeyraAskError("network");
  }
}

/** Hata yanıtının gövdesinden yalnızca kısa hata kodunu ve bekleme süresini okur; başka hiçbir şey saklanmaz. */
async function askErrorBody(response: Response): Promise<{ code?: string; wait?: unknown }> {
  try {
    const payload = (await response.json()) as Record<string, unknown>;
    const raw = typeof payload.error === "string" ? payload.error : typeof payload.code === "string" ? payload.code : undefined;
    return { code: raw && raw.length <= 64 ? raw : undefined, wait: payload.retryAfterSeconds };
  } catch {
    return {}; // gövde yok ya da JSON değil: durum kodu yeterli
  }
}

/**
 * Veyra'ya soru sorar ve SSE akışını okur. Tanınan olaylar sırayla `onEvent`e gelir.
 * Dönüş değeri akışın `done` ile kapanıp kapanmadığıdır. `signal` iptali AbortError olarak yayılır;
 * diğer tüm başarısızlıklar `VeyraAskError` (sınıflandırılmış) olarak fırlatılır.
 * İstek/yanıt metni hiçbir yerde saklanmaz ya da günlüğe yazılmaz.
 */
export async function askVeyra(
  input: AskVeyraInput,
  onEvent: (event: VeyraEvent) => void,
  signal: AbortSignal,
): Promise<{ completed: boolean }> {
  if (!getAccessToken()) await ensureAccessToken();
  let response = await postAsk(input, signal);
  if (response.status === 401 && (await ensureAccessToken(true))) response = await postAsk(input, signal);

  if (!response.ok) {
    const { code, wait } = await askErrorBody(response);
    throw new VeyraAskError(errorKindFromHttp(response.status, code), retryAfterSeconds(response.headers.get("Retry-After"), wait));
  }
  if (!response.body) throw new VeyraAskError("interrupted");
  try {
    return await readVeyraStream(response.body, onEvent);
  } catch (error) {
    if (signal.aborted || error instanceof VeyraAskError) throw error;
    // Akış ortasında bağlantı koptu ya da bozuk akış geldi.
    throw new VeyraAskError(error instanceof Error && error.name === "VeyraStreamError" ? "interrupted" : "network");
  }
}

/**
 * Erişim jetonunu süresi dolmadan tazeleyen zamanlayıcı.
 *
 * 401 yakalayıp tekrar denemek tek başına yeterli olurdu ama her seferinde
 * bir isteğin boşa gitmesi demek. Bu, açık duran sekmede jetonu vakti
 * gelmeden yeniler; dönüş, zamanlayıcıyı durduran fonksiyondur.
 */
export function startAutoRefresh(): () => void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let stopped = false;

  const schedule = () => {
    if (stopped) return;
    // Alt sınır önemli: jeton ömrü paydan kısa yapılandırılırsa (ya da zaten
    // dolmuşsa) `millisUntilRefresh()` 0 döner ve zamanlayıcı sunucuyu döngüye
    // sokardı. Böyle bir durumda 401 yakalayan yol zaten devrede.
    const delay = Math.max(millisUntilRefresh(), 15_000);
    timer = setTimeout(async () => {
      if (stopped) return;
      await ensureAccessToken(true);
      schedule();
    }, delay);
  };

  schedule();

  return () => {
    stopped = true;
    if (timer) clearTimeout(timer);
  };
}

// ------------------------------------------------------------ uç noktalar ---

export type RegisterInput = {
  legalAcceptance?: LegalAcceptanceInput;
  email: string;
  password: string;
  name?: string;
  surname?: string;
  phone?: string;
  /** Optional, explicit consent to receive promotional e-mails. */
  marketingConsent?: boolean;
  lang?: "tr" | "en" | "zh" | "de" | "fr";
  /** TC kimlik numarası; sunucuda şifrelenerek saklanır. */
  socialSecurityNumber?: string;
  /** First-touch campaign attribution; all fields are optional and bounded server-side. */
  source?: string;
  medium?: string;
  campaign?: string;
  content?: string;
  term?: string;
  landingPath?: string;
  referrerHost?: string;
  referralCode?: string;
  /** Cloudflare Turnstile token; omitted when no site key is configured. */
  turnstileToken?: string;
};

/** Kod gönderimiyle ilgili, register ve resend yanıtlarında ortak alanlar. */
export type OtpDelivery = {
  /** Maskelenmiş hedef: "yu****@site.com" ya da "********2233". */
  otpSentTo: string;
  otpChannel: "EMAIL" | "SMS";
  otpExpiresInSeconds: number;
  /** Yalnızca geliştirmede dolu — üretimde kod yalnızca SMS/e-posta ile gider. */
  otp?: string;
};

export type RegisterResponse = OtpDelivery & {
  status: string;
  user: ApiUser;
};

/** Giriş ve OTP doğrulama aynı gövdeyi döner: oturum başlamıştır. */
/**
 * Giriş yanıtı iki biçimden biri: ya oturum açıldı, ya ikinci faktör
 * bekleniyor. İkincisinde erişim jetonu YOK — 2FA'nın anlamı bu.
 */
export type MfaChallenge = {
  status: string;
  code: "MFA_REQUIRED";
  challengeToken: string;
  expiresInSeconds: number;
};

/**
 * Şifresinin süresi dolmuş ya da yönetici sıfırlamış kullanıcı: oturum
 * açılmıyor, önce yeni şifre isteniyor.
 */
export type PasswordChangeRequired = {
  status: string;
  code: "PASSWORD_CHANGE_REQUIRED";
  reason: "EXPIRED" | "ADMIN_RESET";
  changeToken: string;
  expiresInSeconds: number;
};

export type LoginResponse =
  SessionResponse | MfaChallenge | PasswordChangeRequired;

export const isMfaChallenge = (
  response: LoginResponse,
): response is MfaChallenge =>
  (response as MfaChallenge).code === "MFA_REQUIRED";

export const isPasswordChangeRequired = (
  response: LoginResponse,
): response is PasswordChangeRequired =>
  (response as PasswordChangeRequired).code === "PASSWORD_CHANGE_REQUIRED";

export type MfaState = {
  exists: boolean;
  enabled: boolean;
  recoveryLeft: number;
};
export type VerifyOtpResponse = SessionResponse;

export type PasswordPolicy = {
  expired: boolean;
  mustChange: boolean;
  daysLeft: number | null;
  hardDaysLeft?: number;
  enabled: boolean;
  maxAgeDays: number;
  hardMaxAgeDays: number;
  selectedDays?: number;
  permanent?: boolean;
  /** Rol bazlı asgari şifre uzunluğu; yönetici hesabında daha yüksek. */
  minLength: number;
};

export type ResendOtpResponse = OtpDelivery & { status: string };

export type MeResponse = {
  status: string;
  user: ApiProfile;
};

export type UpdateProfileInput = {
  name: string;
  surname: string;
  phone: string;
  address: string;
  city: string;
  country: string;
  zip: string;
  birthdate: string;
  gender: "" | "MALE" | "FEMALE" | "OTHER";
  socialSecurityNumber?: string;
};

/** Katalogdaki paket — ticari gerçekler API'den gelir, fiyat istemcide belirlenmez. */
export type ApiPlan = {
  id: string;
  category: string;
  kind: "CONTAINER" | "MANUAL";
  name: { tr: string; en: string; zh: string; de?: string; fr?: string };
  monthly_price: string;
  yearly_price: string;
  yearly_total?: string | null;
  currency: string;
  cpu_limit: string | null;
  memory_mb: number | null;
  disk_gb: number | null;
  app_quota: number;
  active: boolean;
  /** Dolu ve >0 ise bu paket doğrudan satın almadan önce N günlük ücretsiz denemeyle başlatılabilir. */
  trial_days: number | null;
  paddle_product_id?: string | null;
  paddle_monthly_price_id?: string | null;
  paddle_yearly_price_id?: string | null;
};

export type FounderOffer = {
  total: number;
  claimed: number;
  remaining: number;
  discount_percent: string;
};

export type ServiceStatus =
  | "PENDING"
  | "PROVISIONING"
  | "ACTIVE"
  | "SUSPENDED"
  | "CANCELLED"
  | "TERMINATED";

export type ApiService = {
  shared_access?: boolean;
  id: string;
  plan_id: string;
  label: string | null;
  status: ServiceStatus;
  billing_cycle: "MONTHLY" | "YEARLY";
  unit_price: string;
  discount_percent: string;
  currency: string;
  cpu_limit: string | null;
  memory_mb: number | null;
  disk_gb: number | null;
  app_quota: number;
  started_at: string | null;
  period_ends_at: string | null;
  /** Paddle aboneliği iptal edildi, dönem sonunda yenilenmeyecek (dönem sonuna kadar hizmet sürer). */
  cancel_scheduled_at?: string | null;
  created_at: string;
  plan_name: { tr: string; en: string; zh: string; de?: string; fr?: string };
  plan_category: string;
  payment_provider?: "MANUAL" | "IYZICO" | "PADDLE";
  paddle_subscription_id?: string | null;
  plan_kind: "CONTAINER" | "MANUAL";
  deployment_count?: number;
  /** Resource-pool transitions can temporarily block safe service moves. */
  resource_pool_state?: "DISABLED" | "READY" | "ATTACHING" | "ACTIVE" | "ERROR";
  disk_pool_state?: "DISABLED" | "ATTACHING" | "ACTIVE" | "ERROR";
  /** true ise henüz ödenmemiş 14 günlük deneme; ödeme alınınca kalıcı olarak false'a düşer. */
  is_trial: boolean;
};

/**
 * Operatör tarafından kaydedilmiş, paylaşımlı Adminer üzerinden yönetilen
 * bir veritabanı bağlantısı. host/port/kullanıcı adı BİLEREK bu tipte yok
 * — sunucu bu alanları müşteriye hiç göndermiyor (bkz. host-api
 * lib/database-connections.js listConnectionsForUser).
 */
export type ApiDatabaseConnection = {
  id: string;
  service_id: string | null;
  deployment_id: string | null;
  label: string | null;
  engine: "pgsql" | "mysql";
  database_name: string;
  created_at: string;
};

/** DeployVera tarafından aynı proje ağına kurulan yönetilen veritabanı. */
export type InternalEndpoint = { host: string; port: number; address: string; scope: "SERVICE" };

export type ApiManagedDatabase = {
  internal_endpoint?: InternalEndpoint | null;
  id: string;
  service_id: string;
  name: string;
  engine: "POSTGRESQL" | "MONGODB" | "MYSQL" | "REDIS";
  database_name: string;
  status: "PROVISIONING" | "RUNNING" | "STOPPED" | "FAILED";
  created_at: string;
  updated_at: string;
  service_label?: string | null;
  service_status?: ApiService["status"];
};

/** GET /managed-databases/:id/backups. Redis'te `supported:false`; eski API yalnız schedules/executions döner. */
export type ApiDatabaseBackup = {
  id: string;
  status: string;
  createdAt: string | null;
  sizeBytes: number | null;
  /** Sunucudaki son 7 yedekten biri. Eski API bilgi vermez: tanımsız = bilinmiyor. */
  onServer?: boolean;
  /** Dış depoda kopyası var. Tanımsız = bilinmiyor. */
  offsite?: boolean;
  offsiteFailed?: boolean;
  restorable: boolean;
};
export type ApiDatabaseBackupState = "ok" | "pending" | "stale" | "failing" | "not_configured";
export type ApiDatabaseBackups = {
  engine?: string;
  supported?: boolean;
  reason?: string;
  policy?: { frequency: "daily"; onServerCount: number; offsite: { enabled: boolean; retentionDays: number }; retentionDays: number };
  state?: ApiDatabaseBackupState;
  lastSuccessAt?: string | null;
  lastSuccessSizeBytes?: number | null;
  lastFailureAt?: string | null;
  backups?: ApiDatabaseBackup[];
  schedules: { id: string; enabled: boolean; frequency: string | null; retentionCount: number | null }[];
  executions: { id: string; status: string; sizeBytes: number | null; createdAt: string | null }[];
  fetchedAt: string;
};

export type ApiInvoiceStatus = "UNPAID" | "PAID" | "CANCELLED" | "REFUNDED";

/** Fatura satırı. Tutarlar NUMERIC olduğundan API'de metin döner. */
export type ApiInvoiceLine = {
  id: string;
  description: string;
  quantity: number;
  unit_price: string;
  total: string;
  sort_order: number;
};

export type ApiPayment = {
  id: string;
  amount: string;
  currency: string;
  method: string;
  provider: string | null;
  status: string;
  paid_at: string;
};

export type ApiInvoice = {
  billing_kind?: "INITIAL" | "RENEWAL";
  id: string;
  number: string;
  status: ApiInvoiceStatus;
  currency: string;
  subtotal: string;
  tax_rate: string;
  tax_amount: string;
  total: string;
  period_start: string | null;
  period_end: string | null;
  issued_at: string;
  due_at: string;
  paid_at: string | null;
  service_id: string | null;
  service_label: string | null;
  /** İlk fatura satırının açıklaması — listede "kalemler" sütunu. */
  description?: string | null;
  external_number: string | null;
};

export type ApiInvoiceDetail = ApiInvoice & {
  lines: ApiInvoiceLine[];
  payments: ApiPayment[];
};

/**
 * `POST /invoices/:id/pay` sonucu iki biçimden biri: ₺0 fatura anında
 * kapanıp güncel faturayı döner; diğerleri Iyzico'nun barındırdığı ödeme
 * sayfasının adresini döner — kart bilgisi hiç bize gelmiyor.
 */
export type ApiPayInvoiceResult =
  | { invoice: ApiInvoiceDetail; paymentPageUrl?: undefined }
  | { paymentPageUrl: string; invoice?: undefined };

export type TicketStatus = "WAITING_SUPPORT" | "WAITING_CUSTOMER" | "CLOSED";
export type TicketDepartment = "TECHNICAL" | "SALES" | "BILLING";
export type TicketPriority = "LOW" | "NORMAL" | "HIGH";

export type ApiTicketMessage = {
  id: string;
  ticket_id: string;
  sender_id: string;
  sender_role: "CUSTOMER" | "SUPPORT";
  author_name: string;
  body: string;
  created_at: string;
  attachments?: ApiTicketAttachment[];
};

export type ApiTicketAttachment = {
  id: string;
  ticket_id: string;
  message_id: string;
  filename: string;
  mime_type: "image/jpeg" | "image/png" | "image/webp" | "application/pdf" | "text/plain" | "text/csv";
  size_bytes: number;
  sha256: string;
  created_at: string;
};

export type ApiTicket = {
  id: string;
  number: string;
  user_id: string;
  department: TicketDepartment;
  priority: TicketPriority;
  subject: string;
  status: TicketStatus;
  created_at: string;
  updated_at: string;
  closed_at?: string | null;
  service_id?: string | null;
  service_label?: string | null;
  deployment_id?: string | null;
  deployment_name?: string | null;
  message_count?: string;
  messages?: ApiTicketMessage[];
  user_email?: string;
  user_name?: string | null;
  /** db/179: `MCP` = yapay zekâ geri bildirimi (etiket `mcp-feedback`). */
  source?: "CUSTOMER" | "MCP";
  labels?: string[];
  feedback_kind?: "bug" | "friction" | "suggestion" | "docs_gap" | "feature_request" | "praise" | null;
  feedback_severity?: "low" | "medium" | "high" | null;
  feedback_tool?: string | null;
  feedback_error_code?: string | null;
  feedback_client?: string | null;
  /** Yalnız yönetici uçları döner (db/258); müşteri uçları asla. */
  customer_last_seen_at?: string | null;
};

/** Sipariş yanıtı: hizmet + kesilen fatura + ücretsiz mi (yönetici). */
export type OrderResponse = {
  status: string;
  service: ApiService;
  invoice: { id: string; number: string; total: string; paid: boolean };
  complimentary: boolean;
};

export type DeploymentStatus =
  "QUEUED" | "BUILDING" | "STARTING" | "LIVE" | "FAILED" | "STOPPED";

export type ApiDeployment = {
  resource_move_source_service_id?: string | null;
  resource_move_job_uuid?: string | null;
  resource_move_rolling_back?: boolean;
  exposure?: "PUBLIC" | "PRIVATE";
  internal_endpoint?: InternalEndpoint | null;
  id: string;
  service_id: string;
  name: string;
  repo_url: string | null;
  source_provider?: "PUBLIC" | "GITHUB" | "GITLAB" | "GITEA" | "CONNECTOR" | "ZIP";
  /** API'nin doğruladığı, commit listesinden yeniden dağıtılabilen kaynak. */
  commit_deploy_supported?: boolean;
  coolify_resource_kind?: "APPLICATION" | "SERVICE";
  /** Internal: yönetici tarafından mevcut bir kaynağa bağlanan kayıt; kullanıcı silemez, kota tüketmez. */
  adopted?: boolean;
  /** API: konteyner çalışma alanı aracısı (terminal/dosyalar) kurulu mu. Eski API'de yok = kurulu varsay. */
  workspace_broker_configured?: boolean;
  branch: string;
  build_pack: string | null;
  port: number;
  domain: string | null;
  custom_domain: string | null;
  /** Özel alan adıyla birlikte www adresi de yayında mı (API: custom_domain_www). */
  custom_domain_www?: boolean;
  /** Internal: yöneticinin dış ağa açtığı tam ana bilgisayar adı (örn. erp.app.example.com); yoksa yalnız şirket içi. */
  public_domain?: string | null;
  public_exposed_at?: string | null;
  status: DeploymentStatus;
  auto_deploy: boolean;
  /** commitMessage/startedAt: host-api#391; older rows have neither. */
  latest_build?: { id: string; status: string; commit: string | null; commitMessage?: string | null; createdAt: string | null; startedAt?: string | null; finishedAt: string | null } | null;
  last_deployed_at: string | null;
  last_error: string | null;
  /** Kötüye kullanım karantinası (API db/167); varsa dağıtım kuyrukta beklemiyor. */
  quarantined_at?: string | null;
  /** Elle durduruldu (API db/242): push'lar derlenmez, Başlat bekleyen commit'i yayınlar. */
  stopped_by_user_at?: string | null;
  pending_commit?: string | null;
  pending_commit_at?: string | null;
  created_at: string;
  /**
   * Bağlı hizmetin durumu/deneme bayrağı. Askıdaki (ödeme gecikmesi ya da
   * deneme süresi bitimi) bir hizmette başlat/yeniden dağıt sunucuda zaten
   * reddediliyor — bu alanlar panelin düğmeleri isteği hiç göndermeden
   * kapatıp "ödeme gerekiyor" uyarısını önceden gösterebilmesi için var.
   */
  service_status: "PENDING" | "PROVISIONING" | "ACTIVE" | "SUSPENDED" | "CANCELLED" | "TERMINATED";
  service_is_trial: boolean;
  plan_id?: string | null;
  service_payment_overdue?: boolean;
  /** Yalnız adminin kendi, ödeme cron'unca askıya alınmış ücretli hizmeti. */
  user_is_admin?: boolean;
};

export type AdminSourceMigration = {
  id: string;
  deployment_id: string;
  candidate_app_uuid: string;
  source_repo_url: string;
  source_branch: string;
  temporary_domain?: string | null;
  status: "BUILDING" | "READY" | "CUTTING_OVER" | "COMPLETED" | "FAILED" | "CANCELLED";
  last_error?: string | null;
};

/** Coolify'daki bir derleme kaydı. */
export type ApiBuild = {
  failureDiagnosis?: { code: "database_credentials" | "dns" | "database_unreachable" | "database_schema" | "port" | "disk" | "permissions" | "missing_module" | "source_transfer" | "native_dependency" | "missing_start" | "node_version" | "memory" | "source_access" | "dependencies" | "configuration" | "publish_directory" | "compile" | "startup_error" | "unknown"; confidence: "detected" | "possible" } | null;
  startupWarning?: "missing_start" | "development_start" | null;
  id: string;
  status: string;
  commit: string | null;
  commitMessage: string | null;
  startedAt: string | null;
  finishedAt: string | null;
  /** Bitmiş derlemede saniye; sürerken null — geçen süreyi panel sayar. */
  durationSeconds: number | null;
  trigger: "PUSH" | "MANUAL" | "API";
  forceRebuild: boolean;
  /** Server-derived phase timeline; absent on older API versions. */
  phases?: ApiBuildPhases | null;
  log?: string;
};

export type ApiBuildPhaseId = "queued" | "source" | "build" | "image" | "start" | "health" | "switch" | "live";
export type ApiBuildPhaseState = "pending" | "running" | "done" | "skipped" | "failed" | "cancelled";
export type ApiBuildPhases = {
  /** Phase in progress (or where it stopped); null when the log format was not recognised. */
  current: ApiBuildPhaseId | null;
  state: "running" | "done" | "failed" | "cancelled";
  /** Log not recognised: show a generic "in progress" instead of a guessed phase. */
  generic: boolean;
  /** Commit unchanged and image present: the build step was skipped. */
  reused: boolean;
  /** Layer cache mostly hit; null when unknown. */
  cached: boolean | null;
  phases: Array<{ id: ApiBuildPhaseId; state: ApiBuildPhaseState; startedAt: string | null; seconds: number | null }>;
};

/** Sunucuda imajı hâlâ tutulan ve yeniden yayına alınabilen commit. */
export type ApiRollbackOption = {
  commit: string;
  shortCommit: string;
  createdAt: string | null;
  isCurrent: boolean;
};

/** Bağlı Git sağlayıcısından gelen doğrulanmış repository commit'i. */
/**
 * `sourceError`, karşılaştırmanın neden yapılamadığını söyler. null: kaynak için
 * karşılaştırma sunulmuyor (hata değil).
 */
export type ApiCommitSourceError =
  | "GIT_RECONNECT_REQUIRED"
  | "GIT_ACCESS_FORBIDDEN"
  | "GIT_RATE_LIMITED"
  | "GIT_CONNECTION_UNAVAILABLE";
export type ApiCommitStatus = {
  state: "current" | "behind" | "ahead" | "different" | "unknown";
  latest: string | null;
  deployed: string | null;
  sourceError?: ApiCommitSourceError | null;
};

export type ApiRepositoryCommit = {
  sha: string;
  shortSha: string;
  message: string;
  authorName: string | null;
  authoredAt: string | null;
  url: string | null;
};

export type ApiEnvVar = {
  is_buildtime?: boolean;
  uuid: string;
  key: string;
  value: string | null;
  /** Kayıtlı ama sunucu değeri hiç döndürmez (kendi motorumuzdaki projeler). */
  value_hidden?: boolean;
};

export type SecurityNoticeState = "INVESTIGATING" | "CONTAINED" | "RESOLVED";
export type SecurityAdvisory = { cve: string; component: string; fixedVersion: string };
export type DeploymentSecurityNotice = {
  deploymentId: string;
  deploymentName: string;
  state: SecurityNoticeState;
  detectedAt: string;
  updatedAt: string;
  advisory?: SecurityAdvisory | null;
};

export type ResourceUsagePoint = { at: string | null; cpuPercent: number | null; memoryMb: number | null };
export type CustomerResourceReport = {
 range:string;intervalMinutes:number;latestAt:string|null;stale:boolean;cpuCount:number|null;
 services:Array<{id:string;label:string|null;cpuLimit:number|null;memoryLimitMb:number|null;status:string}>;
 resources:Array<{id:string;serviceId:string;name:string;kind:string;status:string;current:ResourceUsagePoint;timeline:ResourceUsagePoint[];averageCpuPercent:number|null;averageMemoryMb:number|null;peakCpuPercent:number|null;peakMemoryMb:number|null}>;
};
export type ResourceUsageReport = {
  range: string; intervalMinutes: number; latestAt: string | null; stale: boolean; systemName: string; cpuCount: number | null;
  host: ResourceUsagePoint & { totalMemoryMb: number | null; swapUsedMb: number | null; load: Array<number | null> };
  hostTimeline: ResourceUsagePoint[];
  customers: Array<{ id: string; email: string; resourceCount: number; currentCpuPercent: number | null; currentMemoryMb: number | null; averageCpuPercent: number | null; averageMemoryMb: number | null; peakMemoryMb: number | null; timeline: ResourceUsagePoint[] }>;
  resources: Array<{resource_id: string; resource_kind: string; user_id: string; user_email: string; service_id: string; service_label: string | null; name: string; status: string; memory_limit_mb: number | null; cpu_limit: string | null; is_trial: boolean; is_complimentary: boolean; current: ResourceUsagePoint; averageCpuPercent: number | null; averageMemoryMb: number | null; peakCpuPercent: number | null; peakMemoryMb: number | null; samples: number; timeline: ResourceUsagePoint[]}>;
  unmapped: Array<{ name: string; label?: string; cpuPercent: number; memoryMb: number }>;
};

export type DeploymentBuildSettings = {
  buildPack: string; port: number; isStatic: boolean; publishDirectory?: string; composeFile?: string;
  baseDirectory?: string; dockerfileLocation?: string;
  nodeVersion: string; phpVersion: string; pythonVersion: string;
  installCommand: string; buildCommand: string; startCommand: string;
  dependencyPatch?: boolean;
};


export type DeploymentStorage={available:boolean;defaultMountPath:string;mountPath:string|null;needsRedeploy:boolean};
export type PublicPortProtocol = "TCP" | "UDP" | "TCP_UDP";
export type PublicPortSlot = {publicPort:number;targetPort:number;protocol:PublicPortProtocol;host:string|null;address:string|null};

/** ZIP yükleme sınırları; `enabled` false ise (ya da eski API'de alan yoksa) panel ZIP seçeneğini göstermez. */
export type ZipUploadCapabilities = {
  enabled: boolean;
  maxUploadBytes?: number;
  maxExpandedBytes?: number;
  maxFiles?: number;
  ttlHours?: number;
};

export type DeploymentCapabilities = {
  compose: { enabled: boolean; maxBytes: number; maxServices: number };
  zipUpload?: ZipUploadCapabilities;
};

export type NewDeploymentInput = {
  previewAuth?: {enabled:true;username:string;password:string};
  envVars?: Array<{ key: string; value: string }>;
  exposure?: "PUBLIC" | "PRIVATE";
  repoUrl: string;
  source?: "public" | "github" | "gitlab" | "gitea" | "zip";
  autoDeploy?: boolean;
  branch?: string;
  name?: string;
  buildPack?: string;
  nodeVersion?: "auto" | "20" | "22";
  phpVersion?: "auto" | "8.2" | "8.3" | "8.4";
  pythonVersion?: "auto" | "3.10" | "3.11" | "3.12" | "3.13";
  installCommand?: string;
  buildCommand?: string;
  startCommand?: string;
  port?: number;
  isStatic?: boolean;
  publishDirectory?: string;
  baseDirectory?: string;
  dockerfileLocation?: string;
  /** Yalnız buildPack "dockercompose": depo kökündeki dosya adı ve alan adına bağlanacak servis. */
  composeFile?: string;
  composeService?: string;
  /** Hesap alan adı alt alanı: yok = varsayılan etiket, `{label}` = özel, `null` = alt alan adı istemiyorum. `domain` = kullanıcının doğrulanmış hesap alan adlarından biri (yoksa varsayılan). */
  accountSubdomain?: { label?: string; domain?: string } | null;
};

export type RepositoryStartupInspection = {
  manifestFound: boolean;
  packageName: string | null;
  startScript: string | null;
  suggestedStartCommand: string | null;
  warning: "manifest_missing" | "missing_start" | "development_only" | "development_start" | "unavailable" | null;
  /** Added by the API separately; absent on older API versions. */
  detection?: RepositoryDetection | null;
};

/** Repository root detection (additive API contract; every field may be missing or malformed on older APIs). */
export type RepositoryDetection = {
  rootFiles?: string[];
  dockerfile?: boolean;
  dockerCompose?: boolean;
  packageJson?: boolean;
  composer?: boolean;
  python?: boolean;
  staticIndex?: boolean;
  staticSite?: boolean;
  recommended?: "dockerfile" | "nixpacks" | "static" | null;
  composeIgnored?: boolean;
  publishDirectoryHint?: string | null;
  versionHints?: {
    node?: "20" | "22" | null;
    python?: "3.10" | "3.11" | "3.12" | "3.13" | null;
    php?: "8.2" | "8.3" | "8.4" | null;
  } | null;
  portHint?: number | null;
  /** Where `portHint` came from; absent on older APIs. */
  portSource?: "dockerfile" | "env" | "package" | "framework" | null;
  /** Env file the port was read from (only with `portSource: "env"`). */
  portFile?: string | null;
  /** Environment variable NAMES found in the repository's env example file; values are never sent. */
  envNames?: string[];
  envFile?: string | null;
  /** Heavy build signals (codes only); validated by build-signals.ts. */
  buildSignals?: unknown;
};

export type GitHubStatus = {
  configured: boolean;
  connected: boolean;
  login: string | null;
  installUrl: string | null;
};

export type GitHubRepository = {
  id: number;
  installationId: number;
  fullName: string;
  htmlUrl: string;
  private: boolean;
  defaultBranch: string;
  owner: string;
};

export type GitLabStatus = {
  configured: boolean;
  connected: boolean;
  username: string | null;
  origin: string | null;
};

export type GitLabRepository = {
  id: number;
  fullName: string;
  htmlUrl: string;
  sshUrl: string;
  private: boolean;
  defaultBranch: string;
};

export type GiteaStatus = {
  configured: boolean;
  connectorAllowed: boolean;
  personalTokenAvailable: boolean;
  supportsGranularScopes: boolean;
  legacyOAuthAvailable?: boolean;
  autoDeployAvailable: boolean;
  connected: boolean;
  needsReconnect?: boolean;
  username: string | null;
  origin: string | null;
};

export type GiteaRepository = {
  id: number;
  fullName: string;
  htmlUrl: string;
  sshUrl: string;
  private: boolean;
  defaultBranch: string;
  permissions: { read: boolean; write: boolean; admin: boolean };
};

export const PRODUCT_JOURNEY_STEPS = [
  "landing", "pricing", "registration", "registration_submit",
  "email_verification", "sign_in", "dashboard", "profile", "order",
  "plan_selection", "service_creation", "invoice", "payment",
  "source_connection", "repository_selection", "deployment_setup",
  "deployment_creation", "build_start", "first_live_deploy", "return_visit",
  "upgrade_prompt", "limit_warning", "checkout", "cancellation", "friction",
] as const;

export type ProductJourneyStep = (typeof PRODUCT_JOURNEY_STEPS)[number];
export type ProductJourneyState = "entered" | "attempted" | "completed" | "failed" | "left";
export type RegistrationFeedbackReason = "price" | "unclear" | "trust" | "missing_feature" | "technical" | "not_ready" | "other";
export type ProductJourneyEvent = {
  consent: true;
  policyVersion: "measurement-2026-12-08";
  id: string;
  sessionId: string;
  step: ProductJourneyStep;
  state: ProductJourneyState;
  durationMs?: number;
};
export type ProductJourneyReport = {
  days: number;
  generatedAt: string;
  attribution: {
    registrations: number;
    verified: number;
    channels: Array<{
      source: string;
      medium: string;
      campaign: string;
      registrations: number;
      verified: number;
      connected_github: number;
      created_project: number;
      first_live_deploy: number;
    }>;
  };
  exitFeedback: {
    total: number;
    reasons: Array<{ reason: RegistrationFeedbackReason; count: number }>;
  };
  steps: Array<{
    index: number;
    step: ProductJourneyStep;
    entered: number;
    attempted: number;
    completed: number;
    failed: number;
    completionRate: number;
    medianDurationMs: number | null;
  }>;
  stuckUsers: Array<{
    userId: string;
    email: string;
    name: string | null;
    step: ProductJourneyStep;
    state: ProductJourneyState;
    lastEventAt: string;
    minutesSinceLastEvent: number;
  }>;
};

/** Sayılar bigint, tutarlar NUMERIC — ikisi de API'de metin döner. */
export type AdminCounts = {
  users: string;
  active_users: string;
  pending_users: string;
  suspended_users: string;
  new_users_30d: string;
  services: string;
  active_services: string;
  pending_services: string;
  deployments: string;
  live_deployments: string;
  building_deployments: string;
  failed_deployments: string;
  invoices: string;
  unpaid_invoices: string;
  overdue_invoices: string;
  revenue_month: string;
  revenue_total: string;
  outstanding: string;
  revenue_month_usd: string;
  revenue_total_usd: string;
  outstanding_usd: string;
  revenue_month_eur?: string;
  revenue_total_eur?: string;
  outstanding_eur?: string;
  stale_pending_users: string;
  pilot_claimed: string;
  pilot_remaining: string;
  sandbox_paid_invoices?: string;
  sandbox_revenue_try?: string;
  sandbox_revenue_usd?: string;
  sandbox_revenue_eur?: string;
};

export type AdminOverviewFx = {
  usdToTry: number;
  eurToTry: number;
  eurToUsd: number;
  source: string | null;
  updatedAt: string | null;
  monthTotalTry: number;
  monthTotalUsd: number;
  allTimeTotalTry: number;
  allTimeTotalUsd: number;
};

export type DesignPartnerPilotStatus = {
  total: number;
  claimed: number;
  remaining: number;
};

export type DesignPartnerPilot = {
  id: string;
  user_id: string;
  user_email: string;
  github_login: string | null;
  service_id: string;
  project_name: string;
  repo_url: string;
  stack: string | null;
  target_launch_date: string | null;
  starts_at: string;
  ends_at: string;
  service_status: string;
  created_at: string;
};

export type AdminService = {
  id: string;
  user_id: string;
  user_email: string;
  user_name: string | null;
  plan_id: string;
  plan_name: { tr: string; en: string; zh: string; de?: string; fr?: string } | null;
  plan_kind: string | null;
  label: string | null;
  status: ServiceStatus;
  billing_cycle: "MONTHLY" | "YEARLY";
  unit_price: string;
  currency: string;
  started_at: string | null;
  period_ends_at: string | null;
  /** Paddle aboneliği iptal edildi, dönem sonunda yenilenmeyecek (dönem sonuna kadar hizmet sürer). */
  cancel_scheduled_at?: string | null;
  created_at: string;
  deployment_count: string;
  is_sandbox?: boolean;
  /** Yönetici hediyesi mi (süre bitince ücretli aboneliğe geçer). */
  is_complimentary_grant?: boolean;
  /** Hediye geri alındıysa ne zaman (ücretsiz dönem en geç 30 gün sonra biter). */
  complimentary_revoked_at?: string | null;
};

export type AdminDeployment = {
  id: string;
  service_id: string;
  user_id: string;
  user_email: string;
  name: string;
  repo_url: string | null;
  branch: string;
  port: number;
  domain: string | null;
  custom_domain?: string | null;
  status: DeploymentStatus;
  auto_deploy: boolean;
  /** commitMessage/startedAt: host-api#391; older rows have neither. */
  latest_build?: { id: string; status: string; commit: string | null; commitMessage?: string | null; createdAt: string | null; startedAt?: string | null; finishedAt: string | null } | null;
  last_deployed_at: string | null;
  last_error: string | null;
  /** Kötüye kullanım karantinası (API db/167); varsa dağıtım kuyrukta beklemiyor. */
  quarantined_at?: string | null;
  created_at: string;
  plan_id: string;
  service_label: string | null;
  source_provider?: string | null;
};

export type AdminDatabase = {
  id: string;
  user_id: string;
  user_email: string;
  name: string;
  engine: string;
  source: "MANAGED" | "DEPLOYMENT" | "CONNECTION";
  service_id: string | null;
  service_label: string | null;
  service_status: string | null;
  deployment_id: string | null;
  deployment_name: string | null;
  status: string;
  created_at: string;
};

export type AdminDeploymentContext = {
  userId: string;
  deployment: AdminDeployment;
  service: AdminService | null;
  tickets: AdminCustomerTicket[];
};

export type AdminInvoice = {
  id: string;
  number: string;
  user_id: string;
  user_email: string;
  status: ApiInvoiceStatus;
  currency: string;
  subtotal: string;
  tax_rate: string;
  tax_amount: string;
  total: string;
  issued_at: string;
  due_at: string;
  paid_at: string | null;
  service_id: string | null;
  description: string | null;
  is_sandbox?: boolean;
};

export type AdminRevenueMonth = {
  month: string;
  currency: string;
  /** Brüt tahsilat: müşterinin ödediği tutar (KDV dahil). */
  paid_total: string;
  invoice_count: string;
  /** İçindeki KDV. Eski API göndermez. */
  tax_total?: string;
  /** Paddle komisyonu: Paddle kaydı olan faturalarda gerçek tutar, olmayanlarda tahmin (%5 + 50 sent; yalnız USD/EUR). Eski API göndermez. */
  fee_estimate?: string;
  /** Komisyonu Paddle'dan gelen fatura sayısı (invoice_count'a eşitse tamamı gerçek). */
  fee_actual_count?: string;
  /** Paddle'ın ödeme para birimi ve gerçek net kazancı (yalnız tüm faturalar Paddle kaydına bağlıysa dolu). */
  payout_currency?: string | null;
  payout_earnings?: string | null;
  /** Onaylanmış kısmi iadeler (paid_total'dan zaten düşülmüştür). Eski API göndermez. */
  refund_total?: string;
};

/** Yönetim ekranındaki paket satırı — pasif (yayından kaldırılmış) olanlar dahil. */
export type AdminPlan = {
  id: string;
  category: string;
  kind: "CONTAINER" | "MANUAL";
  name: { tr: string; en: string; zh: string; de?: string; fr?: string };
  monthly_price: string;
  yearly_price: string;
  monthly_price_eur?: string | null;
  yearly_price_eur?: string | null;
  monthly_price_usd: string | null;
  yearly_price_usd: string | null;
  currency: string;
  cpu_limit: string | null;
  memory_mb: number | null;
  disk_gb: number | null;
  app_quota: number;
  sort_order: number;
  active: boolean;
};

export type InternalAccountStatus = "ACTIVE" | "EXPIRED" | "DISABLED";
export type InternalAccount = {
  id: string;
  username: string;
  email: string | null;
  name: string;
  role: "user" | "admin";
  /** true: geçici şifre henüz değiştirilmedi (ilk girişte yeni şifre belirlenecek). */
  passwordPending: boolean;
  /** null: süresiz. */
  expiresAt: string | null;
  status: InternalAccountStatus;
  createdAt: string;
  lastLoginAt: string | null;
  projectCount: number;
};

export type AdoptKind = "APPLICATION" | "SERVICE";
export type AdoptableResource = {
  uuid: string;
  name: string;
  kind: AdoptKind;
  type: string | null;
  status: string;
  server: string | null;
  fqdn: string | null;
  project: string | null;
  environment: string | null;
};
export type PublicApp = {
  id: string;
  name: string;
  owner: { id: string; email: string };
  internalUrl: string | null;
  publicUrl: string | null;
  publicDomain: string;
  exposedAt: string | null;
  exposedBy: { id: string; email: string | null } | null;
  status: string;
};
export type AdoptedResource = {
  id: string;
  userId: string;
  userEmail: string;
  userName: string | null;
  name: string;
  status: string;
  domain: string | null;
  kind: AdoptKind;
  coolifyUuid: string;
  createdAt: string | null;
};

export type Pm2Action = "restart" | "reload" | "stop" | "start";
export type Pm2Kind = "pm2" | "winsvc";
export type Pm2Host = { id: string; name: string; kinds: Pm2Kind[]; reachable: boolean };
/** Windows servisi: cpu/bellek/çalışma süresi yoktur. */
export type WinService = {
  kind: "winsvc";
  name: string;
  displayName: string;
  status: string;
  startType: string;
};
export type Pm2Process = {
  kind?: "pm2";
  name: string;
  pmId: number;
  status: string;
  cpu: number;
  memoryBytes: number;
  uptimeMs: number;
  restarts: number;
  mode: string;
  instances: number;
};
export type Pm2Item = (Pm2Process | WinService) & { owner?: Pm2Owner | null };
/** Internal: bir pm2 süreci / Windows servisinin atanmış sahibi. */
export type Pm2Owner = { id: string; name: string | null; email: string | null };
/** Kullanıcıya atanmış öğe (canlı durumla). Makineye ulaşılamıyorsa status "unknown" olur. */
export type HostServiceItem = {
  kind: Pm2Kind;
  name: string;
  status: string;
  displayName?: string | null;
  cpu?: number | null;
  memoryBytes?: number | null;
  uptimeMs?: number | null;
  restarts?: number | null;
};
export type HostServiceHost = { id: string; name: string; reachable: boolean; items: HostServiceItem[] };


export type AdminLoginEvent = {
  id: string;
  user_id: string | null;
  email: string;
  success: boolean;
  reason: string | null;
  ip: string | null;
  user_agent: string | null;
  created_at: string;
};

export type AdminEmailsResponse = {
  summary: {
    by_kind: { kind: string; status: "SENT" | "FAILED" | "SKIPPED_SUPPRESSED" | "QUEUED"; last_24h: number; last_7d: number }[];
    totals: { last_24h: Record<string, number>; last_7d: Record<string, number> };
  };
  failed: {
    id: string;
    kind: string;
    recipientHash: string;
    recipientDomain: string;
    errorCode: string | null;
    attempts: number;
    createdAt: string;
    lastAttemptAt: string;
    nextRetryAt: string | null;
    retryable: boolean;
  }[];
  hasMore: boolean;
  lastHour: { total: number; failed: number; spike: boolean };
};

export type AdminPayment = {
  id: string;
  invoice_id: string;
  amount: string;
  currency: string;
  method: string;
  provider: string | null;
  provider_ref: string | null;
  status: string;
  paid_at: string;
};

export type AdminPaymentAttempt = {
  id: string;
  invoice_id: string;
  provider: string;
  amount: string;
  currency: string;
  status: string;
  error_message: string | null;
  created_at: string;
  completed_at: string | null;
};

export type AdminCustomerTicket = {
  id: string;
  subject: string;
  department: string;
  priority: string;
  status: string;
  service_id: string | null;
  deployment_id: string | null;
  created_at: string;
  updated_at: string;
};

export type AdminUserDetail = {
  id: string;
  email: string;
  name: string | null;
  surname: string | null;
  role: string;
  status: string;
  email_verified: boolean;
  phone_verified: boolean;
  created_at: string;
  last_login_at?: string | null;
  last_active_at?: string | null;
  phone: string | null;
  address: string | null;
  city: string | null;
  country: string | null;
  zip: string | null;
  birthdate: string | null;
  gender: string | null;
  social_security_number: string | null;
  updated_at: string;
};

export type AdminCustomerAudienceDetail = {
  signup_ip: string | null;
  last_seen_ip: string | null;
  last_seen_at: string | null;
  country_code: string | null;
  country_name: string | null;
  region: string | null;
  city: string | null;
  isp: string | null;
  signup_user_agent: string | null;
  preferred_language?: string | null;
  source: string | null;
  medium: string | null;
  campaign: string | null;
  landing_path: string | null;
  referrer_host: string | null;
  ip_history?: Array<{
    ip: string;
    country_code: string | null;
    country_name: string | null;
    region: string | null;
    city: string | null;
    isp: string | null;
    first_seen_at: string;
    last_seen_at: string;
    seen_count: number;
    sources?: string[];
    last_user_agent?: string | null;
    shared_accounts?: Array<{
      user_id: string;
      email: string;
      status: string;
    }>;
  }>;
  login_geo?: Record<string, {
    country_code: string | null;
    country_name: string | null;
    city: string | null;
    isp: string | null;
  }>;
};

export type AdminProjectTrafficItem = {
  deployment_id: string;
  project_name: string;
  coolify_app_uuid: string;
  domain: string | null;
  custom_domain: string | null;
  status: string;
  user_id: string;
  user_email: string;
  total_requests: number;
  unique_ips: number;
  status_2xx: number;
  status_3xx: number;
  status_4xx: number;
  status_5xx: number;
  avg_duration_ms: number;
  last_request_at: string | null;
  top_countries: Array<{
    country_code: string;
    country_name: string;
    requests: number;
    unique_ips: number;
  }>;
  top_visitors: Array<{
    ip: string;
    country_code: string;
    country_name: string;
    city: string;
    isp: string | null;
    requests: number;
    status_2xx: number;
    status_4xx: number;
    status_5xx: number;
    first_seen_at: string | null;
    last_seen_at: string | null;
    last_method: string | null;
  }>;
};

export type AdminCityDrilldown = {
  days: number;
  countryCode: string;
  city: string;
  registrations: number;
  recentRegistrations: number;
  activeServices: number;
  requests: number;
  firstRegisteredAt: string | null;
  lastRegisteredAt: string | null;
  plans: { free: number; paid: number };
  dailyRegistrations: Array<{ day: string; count: number }>;
  /** En fazla 20 kişi; e-posta API'de maskelenir (j***@gmail.com). */
  people: Array<{
    userId: string;
    displayName: string;
    registeredAt: string;
    planId: string | null;
    isPaid: boolean;
    liveProjects: number;
    maskedEmail: string;
  }>;
};

export type AdminAudienceReport = {
  days: number;
  summary: {
    totalUsers: number;
    verifiedUsers: number;
    recentUsers: number;
    activeServices: number;
    uniqueCountries: number;
    unknownCountryUsers?: number;
    uniqueCities: number;
    uniqueIpsWindow: number;
    requestsWindow: number;
  };
  byCountry: Array<{
    country_code: string;
    country_name: string;
    users: number;
    verified: number;
    recent_users: number;
    active_services: number;
    requests: number;
  }>;
  byLanguage?: Array<{
    language: string;
    users: number;
    verified: number;
    active_services: number;
  }>;
  byCity: Array<{
    country_code: string;
    country_name: string;
    region: string | null;
    city: string;
    users: number;
    active_services: number;
    requests: number;
  }>;
  bySource: Array<{
    source: string;
    medium: string;
    campaign: string;
    referrer_host: string;
    users: number;
    verified: number;
    recent_users: number;
    active_services: number;
  }>;
  recentRegistrations: Array<{
    id: string;
    email: string;
    name: string | null;
    surname: string | null;
    status: string;
    email_verified: boolean;
    created_at: string;
    service_count: number;
    active_services: number;
    ip: string | null;
    country_code: string;
    country_name: string;
    region: string | null;
    city: string;
    isp: string | null;
    preferred_language?: string | null;
    source: string;
    medium: string;
    campaign: string;
    landing_path: string | null;
    referrer_host: string | null;
  }>;
  recentRequests: Array<{
    id: number;
    created_at: string;
    method: string;
    path: string;
    status_code: number | null;
    ip: string;
    country_code: string;
    country_name: string;
    city: string;
    isp: string | null;
    referrer_host: string | null;
    user_agent: string | null;
    user_email: string | null;
    user_id: string | null;
  }>;
  projectTraffic?: AdminProjectTrafficItem[];
  visitorDemand?: {
    summary: {
      totalVisitorIps: number;
      unregisteredVisitorIps: number;
      registeredVisitorIps: number;
      unregisteredRequests: number;
      conversionRatePct: number;
    };
    byCountryDemand: Array<{
      country_code: string;
      country_name: string;
      total_visitor_ips: number;
      unregistered_ips: number;
      registered_ips: number;
      registered_users: number;
      unregistered_requests: number;
      conversion_pct: number;
    }>;
    topPages: Array<{
      path: string;
      /** db/206: yalnız panelin gerçek sayfaları listelenir; eski API'de alan yoktur. */
      page_group?: string;
      visitor_ips: number;
      unregistered_ips: number;
      total_views: number;
    }>;
    pageGroups?: Array<{ page_group: string; pages: number; visitor_ips: number; unregistered_ips: number }>;
    otherPages?: { paths: number; visitor_ips: number; unregistered_ips: number };
    unregisteredVisitors: Array<{
      ip: string;
      country_code: string;
      country_name: string;
      city: string;
      isp: string | null;
      preferred_language: string | null;
      source: string;
      medium: string;
      campaign: string | null;
      referrer_host: string | null;
      landing_path: string;
      visited_paths: string[];
      /** Gerçek sayfa olmayan (404/bot) adres sayısı; eski API'de yoktur. */
      other_path_count?: number;
      page_views: number;
      api_requests: number;
      first_seen_at: string;
      last_seen_at: string;
      last_user_agent: string | null;
    }>;
  };
};

export type AdminUserIp = {
  ip: string;
  first_seen_at: string;
  last_seen_at: string;
  seen_count: number;
  sources: string[] | null;
  last_source: string | null;
  last_user_agent: string | null;
  country_code: string | null;
  country_name: string | null;
  city: string | null;
  isp: string | null;
  other_accounts: number;
};
export type AdminUserIpHistory = { status: string; retentionDays: number; ips: AdminUserIp[] };
export type AdminIpAccount = {
  user_id: string;
  email: string;
  status: string;
  first_seen_at: string;
  last_seen_at: string;
  seen_count: number;
  last_source: string | null;
  user_ip_count: number;
};
export type AdminIpLookup = { status: string; ip: string; accounts: AdminIpAccount[] };

export type AdminCustomerWorkspace = {
  user: AdminUserDetail;
  audience?: AdminCustomerAudienceDetail | null;
  services: AdminService[];
  deployments: AdminDeployment[];
  invoices: AdminInvoice[];
  payments: AdminPayment[];
  payment_attempts: AdminPaymentAttempt[];
  logins: AdminLoginEvent[];
  tickets: AdminCustomerTicket[];
};

export type PlanUpdateInput = {
  monthlyPrice: number;
  yearlyPrice: number;
  monthlyPriceEur?: number | null;
  yearlyPriceEur?: number | null;
  monthlyPriceUsd: number;
  yearlyPriceUsd: number;
  active: boolean;
  cpuLimit?: number | null;
  memoryMb?: number | null;
  diskGb?: number | null;
  appQuota?: number | null;
};

export type AdminUser = {
  id: string;
  email: string;
  name: string | null;
  surname: string | null;
  role: string;
  status: string;
  email_verified: boolean;
  phone_verified: boolean;
  created_at: string;
  last_login_at?: string | null;
  last_active_at?: string | null;
  service_count: string;
  github_login: string | null;
  signup_ip?: string | null;
  country_code?: string | null;
  country_name?: string | null;
  city?: string | null;
  isp?: string | null;
  source?: string | null;
  medium?: string | null;
  campaign?: string | null;
  referrer_host?: string | null;
  last_seen_ip?: string | null;
};

export type ActivityEntry = {
  id: string;
  actor_id: string | null;
  actor_email: string;
  actor_role: string;
  source: "USER" | "LOGIN" | "ADMIN";
  action: string;
  target_type: string | null;
  target_id: string | null;
  detail: unknown;
  success: boolean;
  ip: string | null;
  user_agent: string | null;
  created_at: string;
};

export type DeviceSession = {
  id: string;
  user_agent: string | null;
  ip: string | null;
  remembered: boolean;
  created_at: string;
  expires_at: string;
};

export type LoginEvent = {
  id: string;
  success: boolean;
  reason: string | null;
  ip: string | null;
  user_agent: string | null;
  created_at: string;
};

const intent = (method: string, path: string): ReauthIntent => ({ method, path });

export type NewsletterKind = "MARKETING" | "NOTICE";
export type NewsletterCampaign = { id: string; kind: NewsletterKind; status: "DRAFT" | "SENDING" | "SENT" | "CANCELLED"; running: boolean; subjects: Record<string, string>; created_at: string; started_at: string | null; finished_at: string | null; sent: number; failed: number };

export const adminActionIntent = {
  newsletterTest: (id: string) => intent("POST", `/admin/newsletter/campaigns/${encodeURIComponent(id)}/test`),
  newsletterCancel: (id: string) => intent("POST", `/admin/newsletter/campaigns/${encodeURIComponent(id)}/cancel`),
  newsletterDelete: (id: string) => intent("DELETE", `/admin/newsletter/campaigns/${encodeURIComponent(id)}`),
  newsletterSend: (id: string) => intent("POST", `/admin/newsletter/campaigns/${encodeURIComponent(id)}/send`),
  managedDatabaseSession: (id: string) => intent("POST", `/admin/managed-databases/${encodeURIComponent(id)}/session`),
  userStatus: (id: string) => intent("POST", `/admin/users/${id}/status`),
  userPasswordReset: (id: string) => intent("POST", `/admin/users/${id}/reset-password`),
  complimentaryService: (id: string) => intent("POST", `/admin/users/${id}/complimentary-service`),
  designPartnerPilot: (id: string) => intent("POST", `/admin/users/${id}/design-partner-pilot`),
  identityDisclosure: (id: string) => intent("POST", `/admin/users/${id}/identity-disclosure`),
  deploymentContact: (id: string) => intent("POST", `/admin/deployments/${encodeURIComponent(id)}/contact`),
  deploymentAction: (id: string, action: "deploy" | "start" | "stop" | "restart") =>
    intent("POST", `/admin/deployments/${id}/${action}`),
  deploymentSecurityNotice: (id: string) =>
    intent("PATCH", `/admin/deployments/${encodeURIComponent(id)}/security-notice`),
  deploymentBuildSettings: (id: string) =>
    intent("PATCH", `/admin/deployments/${encodeURIComponent(id)}/build-settings`),
  customerDeploymentCreate: (userId: string) => intent("POST", `/admin/users/${userId}/deployments`),
  deploymentPublicAccess: (id: string) => intent("POST", `/admin/deployments/${encodeURIComponent(id)}/public`),
  deploymentSourceUpdate: (id: string) => intent("PATCH", `/admin/deployments/${id}/source`),
  deploymentSourceMigrationStart: (id: string) => intent("POST", `/admin/deployments/${id}/source-migrations`),
  deploymentSourceMigrationCutover: (id: string) => intent("POST", `/admin/deployments/${id}/source-migration/cutover`),
  planUpdate: (id: string) => intent("POST", `/admin/plans/${id}`),
  serviceStatus: (id: string) => intent("POST", `/admin/services/${id}/status`),
  revokeComplimentary: (id: string) => intent("POST", `/admin/services/${id}/revoke-complimentary`),
  invoiceCancel: (id: string) => intent("POST", `/admin/invoices/${id}/cancel`),
  invoiceApproveTransfer: (id: string) => intent("POST", `/admin/invoices/${id}/approve-transfer`),
  invoiceMarkUnpaid: (id: string) => intent("POST", `/admin/invoices/${id}/mark-unpaid`),
  invoiceRefund: (id: string) => intent("POST", `/admin/invoices/${id}/refund`),
  ticketReply: (id: string) => intent("POST", `/admin/tickets/${id}/replies`),
  mcpApprovalApprove: (id: string) => intent("POST", `/admin/mcp-approvals/${encodeURIComponent(id)}/approve`),
  mcpApprovalDeny: (id: string) => intent("POST", `/admin/mcp-approvals/${encodeURIComponent(id)}/deny`),
  ticketStatus: (id: string) => intent("POST", `/admin/tickets/${id}/status`),
  billingCron: () => intent("POST", "/admin/cron/run"),
  mobileDevicePairing: () => intent("POST", "/admin/mobile-devices/pairing"),
  domainPrice: (tld: string) => intent("PUT", `/admin/domain-prices/${encodeURIComponent(tld)}`),
  domainRetry: (id: string) => intent("POST", `/admin/domain-registrations/${encodeURIComponent(id)}/retry`),
  internalAccountCreate: () => intent("POST", "/admin/internal-accounts"),
  internalAccountUpdate: (id: string) => intent("PATCH", `/admin/internal-accounts/${encodeURIComponent(id)}`),
  internalAccountReset: (id: string) => intent("POST", `/admin/internal-accounts/${encodeURIComponent(id)}/reset-password`),
  pm2Action: (name: string, action: string) => intent("POST", `/admin/pm2/processes/${encodeURIComponent(name)}/${action}`),
};

export type ApiAssistantToken = {
  id: string;
  name: string;
  /** Yalnız 10 karakterlik görüntüleme öneki; sır değildir. */
  prefix: string;
  createdAt: string | null;
  expiresAt: string;
  lastUsedAt: string | null;
  revokedAt: string | null;
  allowLogs: boolean;
  deploymentIds: string[];
};

export type CreateAssistantTokenInput = {
  name: string;
  deploymentIds: string[];
  expiresInDays: number;
  allowLogs: boolean;
};

export type { DatabaseSessionTool, ManagedTool } from "./database-tools";

export const databaseReauthIntent = {
  assistantTokenCreate: () => intent("POST", "/assistant-tokens"),
  assistantTokenRevoke: (id: string) => intent("DELETE", `/assistant-tokens/${id}`),
  accessTokenCreate: () => intent("POST", "/me/access-tokens"),
  oauthApprove: () => intent("POST", "/oauth/authorize/approve"),
  approvalApprove: (id: string) => intent("POST", `/approvals/${encodeURIComponent(id)}/approve`),
  profileIdentityUpdate: () => intent("PATCH", "/me"),
  githubDisconnect: () => intent("DELETE", "/github"),
  gitlabDisconnect: () => intent("DELETE", "/gitlab"),
  giteaDisconnect: () => intent("DELETE", "/gitea"),
  serviceCancel: (id: string) => intent("POST", `/services/${id}/cancel`),
  serviceDelete: (id: string) => intent("DELETE", `/services/${id}`),
  deploymentDelete: (id: string) => intent("DELETE", `/deployments/${id}`),
  deploymentLogs: (id: string) => intent("GET", `/deployments/${id}/logs`),
  workspace: (id: string) => intent("POST", `/deployments/${id}/workspace`),
  mfaSetup: () => intent("POST", "/mfa/setup"),
  envList: (id: string) => intent("GET", `/deployments/${id}/envs`),
  envCreate: (id: string) => intent("POST", `/deployments/${id}/envs`),
  envBulk: (id: string) => intent("POST", `/deployments/${id}/envs/bulk`),
  envRemove: (id: string, envUuid: string) =>
    intent("DELETE", `/deployments/${id}/envs/${envUuid}`),
  externalSession: (id: string) => intent("POST", `/database-connections/${id}/session`),
  managedLogs: (id: string) => intent("GET", `/managed-databases/${id}/logs`),
  managedConnection: (id: string) => intent("GET", `/managed-databases/${id}/connection`),
  managedSession: (id: string) => intent("POST", managedToolSessionPath(id, "adminer")),
  managedCompass: (id: string) => intent("POST", `/managed-databases/${id}/compass`),
  managedMongoSession: (id: string) => intent("POST", managedToolSessionPath(id, "mongo")),
  managedRedisSession: (id: string) => intent("POST", managedToolSessionPath(id, "redis")),
  managedExplorer: (id: string) => intent("GET", `/managed-databases/${id}/explorer`),
  managedDump: (id: string) => intent("GET", `/managed-databases/${id}/dump`),
  managedRestore: (id: string) => intent("POST", `/managed-databases/${id}/restore`),
  managedBackupRestore: (id: string, backupId: string) => intent("POST", `/managed-databases/${id}/backups/${encodeURIComponent(backupId)}/restore`),
};

export type PaddleFounderOffer = {
  active: boolean;
  discountId: string | null;
  discountPercent: number;
  total: number;
  claimed: number;
  remaining: number;
};

export type UpgradeOffer = {
  active: boolean;
  percent: number;
  scope: "all_renewals";
  endsAt: string | null;
};

export type PaddleClientConfig = {
  enabled: boolean;
  upgradeOffer?: UpgradeOffer | null;
  environment: "live" | "sandbox" | null;
  clientToken: string | null;
  founderOffer?: PaddleFounderOffer | null;
  plans: Array<{
    planId: string;
    name: { tr: string; en: string; zh?: string; de?: string; fr?: string };
    productId: string | null;
    monthlyPriceId: string | null;
    yearlyPriceId: string | null;
    cpuLimit: string | null;
    memoryMb: number | null;
    diskGb: number | null;
    appQuota: number;
  }>;
};

export type PaddleCheckoutSession = {
  environment: "live" | "sandbox";
  clientToken: string;
  priceId: string;
  planId: string;
  billingCycle: "MONTHLY" | "YEARLY";
  discountId?: string | null;
  discountCode?: string | null;
  customerId: string | null;
  customerEmail: string | null;
  successUrl: string;
  customData: Record<string, string>;
};

/** Proje paylaşımı rolleri: Görüntüleyen, Geliştirici, Yönetici. */
export type ShareRole = "VIEWER" | "DEVELOPER" | "MANAGER";
export type DeploymentAccess = { role: ShareRole | "OWNER"; view: boolean; deploy: boolean; manage: boolean; share: boolean; delete: boolean };
export type DeploymentShare = { userId: string; email: string; name: string | null; role: ShareRole; createdAt: string; updatedAt: string };
export type SharedDeployment = { id: string; name: string; status: DeploymentStatus; domain: string | null; role: ShareRole; ownerEmail: string; sharedAt: string };
export const api = {
  workspaceAuthorize: (id: string, accountReauthToken: string) => request<{token:string;expiresInSeconds:number}>(`/deployments/${id}/workspace`,{method:"POST",auth:true,unlock:true,accountReauthToken,invalidateReadCache:false,body:{action:"authorize"}}),
  workspaceAction: <T = Record<string,unknown>>(id:string,workspaceToken:string,action:string,payload:Record<string,unknown>={})=>request<T>(`/deployments/${id}/workspace`,{method:"POST",auth:true,unlock:true,invalidateReadCache:false,body:{...payload,action,workspaceToken}}),
  health: () => request<{ status: string; timestamp: string }>("/health"),

  measurementConsent:()=>request<{choice:"accepted"|"necessary"|"rejected"|null;policyVersion:string|null}>("/measurement/consent",{auth:true}),
  saveMeasurementConsent:(choice:"accepted"|"necessary"|"rejected")=>request("/measurement/consent",{method:"PUT",auth:true,body:{choice}}),
  sendRegistrationFeedback:(id:string,reason:RegistrationFeedbackReason)=>request("/measurement/registration-feedback",{method:"POST",body:{id,reason},invalidateReadCache:false}),
  recordPageVisit:(payload:{path:string;referrerHost?:string|null;source?:string|null;medium?:string|null;campaign?:string|null;lang?:string|null})=>request("/measurement/visit",{method:"POST",body:payload,invalidateReadCache:false}),
  recordJourneyEvent: (event: ProductJourneyEvent, authenticated: boolean) =>
    request<Record<string, never>>(
      authenticated ? "/measurement/journey/authenticated" : "/measurement/journey",
      { body: event, auth: authenticated, invalidateReadCache: false },
    ),

  contact: (input: {
    name: string;
    email: string;
    subject: string;
    message: string;
    website?: string;
    lang: string;
  }) => request<{ status: string }>("/contact", { body: input }),

  newsletter: (input: { email: string; lang: string; website?: string; turnstileToken?: string }) =>
    request<{ status: string }>("/newsletter", { body: input }),

  designPartnerPilot: () =>
    request<{ pilot: DesignPartnerPilotStatus }>("/design-partner-pilot"),

  claimDesignPartnerPilot: (input: {
    projectName: string;
    repoUrl: string;
    stack?: string;
    targetLaunchDate?: string;
  }) => request<{ pilot: DesignPartnerPilot; service: AdminService }>("/design-partner-pilot/claim", { body: input }),

  register: (input: RegisterInput) =>
    request<RegisterResponse>("/register", {
      body: { ...input, theme: currentMailTheme() },
    }),

  /** `remember` sunucuda refresh çerezinin kalıcı mı olacağını belirler. */
  login: (email: string, password: string, remember: boolean) =>
    request<LoginResponse>("/login", {
      body: { email, password, remember, lang: currentMailLanguage(), theme: currentMailTheme() },
    }),

  /** Girişin ikinci adımı: kod doğruysa oturum burada açılıyor. */
  loginMfa: (challengeToken: string, code: string, remember: boolean) =>
    request<SessionResponse | PasswordChangeRequired>("/login/mfa", {
      body: { challengeToken, code, remember, lang: currentMailLanguage(), theme: currentMailTheme() },
    }),

  /** Zorunlu şifre değişikliği; başarılıysa oturum burada açılıyor. */
  loginChangePassword: (
    changeToken: string,
    password: string,
    remember: boolean,
  ) =>
    request<SessionResponse>("/login/change-password", {
      body: { changeToken, password, remember, lang: currentMailLanguage(), theme: currentMailTheme() },
    }),

  passwordPolicy: () =>
    request<PasswordPolicy>("/password-policy", { auth: true }),

  setPasswordPolicy: (enabled: boolean, days?: number) =>
    request<{ status: string }>("/password-policy", {
      body: { enabled, days },
      auth: true,
    }),

  changePassword: (currentPassword: string, password: string) =>
    request<{ status: string }>("/change-password", {
      body: { currentPassword, password },
      auth: true,
    }),

  adminResetPassword: (id: string, mode: "link" | "temp") =>
    request<{ status: string; tempPassword?: string }>(
      `/admin/users/${id}/reset-password`,
      {
        body: { mode },
        auth: true,
        unlock: true,
        reauth: true,
      },
    ),

  mfaState: () => request<MfaState>("/mfa", { auth: true }),

  mfaSetup: (accountReauthToken: string) =>
    request<{ secret: string; uri: string }>("/mfa/setup", {
      method: "POST",
      auth: true,
      accountReauthToken,
    }),

  mfaEnable: (code: string) =>
    request<{ recoveryCodes: string[] }>("/mfa/enable", {
      body: { code },
      auth: true,
    }),

  mfaDisable: (code: string) =>
    request<{ status: string }>("/mfa/disable", { body: { code }, auth: true }),

  verifyOtp: (email: string, otp: string) =>
    request<VerifyOtpResponse>("/verify-otp", { body: { email, otp } }),

  resendOtp: (email: string, turnstileToken?: string) =>
    request<ResendOtpResponse>("/resend-otp", {
      body: { email, theme: currentMailTheme(), ...(turnstileToken ? { turnstileToken } : {}) },
    }),

  // Refresh token HttpOnly çerezden gider; erişim tokenını da ekleyerek
  // sunucunun onu anında kara listeye alabilmesini sağlarız.
  logout: () => {
    clearReauthWindow();
    return request<{ status: string }>("/logout", { method: "POST", auth: true });
  },

  /** Yanıt her zaman aynı: adres kayıtlı olsun olmasın "gönderildi". */
  forgotPassword: (email: string) =>
    request<{ status: string }>("/forgot-password", {
      body: { email, theme: currentMailTheme() },
    }),

  resetPassword: (token: string, password: string) =>
    request<{ status: string }>("/reset-password", {
      body: { token, password },
    }),

  me: () => request<MeResponse>("/me", { auth: true }),

  updateProfile: (input: Partial<UpdateProfileInput>, accountReauthToken?: string) =>
    request<MeResponse>("/me", {
      method: "PATCH",
      body: input,
      auth: true,
      accountReauthToken,
    }),

  updateBuildFailureNotifications: (enabled: boolean) =>
    request<MeResponse>("/me", {
      method: "PATCH",
      body: { buildFailureNotifications: enabled },
      auth: true,
    }),

  sessions: () =>
    request<{ sessions: DeviceSession[] }>("/sessions", { auth: true }),

  loginEvents: () =>
    request<{ events: LoginEvent[] }>("/login-events", { auth: true }),

  revokeSession: (id: string) =>
    request<{ status: string }>(`/sessions/${id}`, {
      method: "DELETE",
      auth: true,
    }),

  // --- yapay zekâ ajanı erişim anahtarları (404: özellik kapalı) ---

  accessTokens: async (): Promise<{ tokens: AccessToken[]; mfaRequired?: boolean } | null> => {
    try {
      return await request<{ tokens: AccessToken[]; mfaRequired?: boolean }>("/me/access-tokens", { auth: true });
    } catch (error) {
      if (error instanceof HostingApiError && error.httpStatus === 404) return null;
      throw error;
    }
  },

  createAccessToken: (input: { name: string; scopes: string[]; expiresInDays: number; requireDeployApproval?: boolean }, accountReauthToken: string) =>
    request<{ token: string; accessToken: AccessToken }>("/me/access-tokens", {
      method: "POST",
      body: input,
      auth: true,
      accountReauthToken,
    }),

  revokeAccessToken: (id: string) =>
    request<void>(`/me/access-tokens/${encodeURIComponent(id)}`, { method: "DELETE", auth: true }),

  // --- ajan OAuth girişi ve riskli işlem onayı (404: özellik kapalı) ---

  oauthGrants: async (): Promise<{ grants: OAuthGrant[] } | null> => {
    try {
      return await request<{ grants: OAuthGrant[] }>("/me/oauth-grants", { auth: true });
    } catch (error) {
      if (error instanceof HostingApiError && error.httpStatus === 404) return null;
      throw error;
    }
  },
  revokeOAuthGrant: (id: string) =>
    request<void>(`/me/oauth-grants/${encodeURIComponent(id)}`, { method: "DELETE", auth: true }),
  oauthPreview: (query: string) =>
    request<OAuthPreview>(`/oauth/authorize/preview?${query}`, { auth: true }),
  oauthApprove: (body: Record<string, unknown>, accountReauthToken: string) =>
    request<{ redirectTo: string }>("/oauth/authorize/approve", { method: "POST", auth: true, body, accountReauthToken }),
  oauthDeny: (body: Record<string, unknown>) =>
    request<{ redirectTo: string }>("/oauth/authorize/deny", { method: "POST", auth: true, body }),
  approval: async (id: string): Promise<AgentApproval> =>
    (await request<{ approval: AgentApproval }>(`/approvals/${encodeURIComponent(id)}`, { auth: true })).approval,
  approveApproval: (id: string, accountReauthToken: string) =>
    request<{ status?: string }>(`/approvals/${encodeURIComponent(id)}/approve`, { method: "POST", auth: true, body: {}, accountReauthToken }),
  denyApproval: (id: string) =>
    request<{ status?: string }>(`/approvals/${encodeURIComponent(id)}/deny`, { method: "POST", auth: true, body: {} }),
  pendingApprovals: async (): Promise<{ approvals: AgentApproval[] } | null> => {
    try {
      return await request<{ approvals: AgentApproval[] }>("/me/approvals?status=pending", { auth: true });
    } catch (error) {
      if (error instanceof HostingApiError && error.httpStatus === 404) return null;
      throw error;
    }
  },

  // --- katalog ve hizmetler ---

  plans: async (options: { category?: string; includeUnavailable?: boolean; currency?: BillingCurrency } = {}) => {
    const query = new URLSearchParams();
    if (options.category) query.set("category", options.category);
    if (options.includeUnavailable) query.set("includeUnavailable", "true");
    if (options.currency) query.set("currency", options.currency);
    const suffix = query.size ? `?${query}` : "";
    const result = await request<{ plans: ApiPlan[]; founderOffer: FounderOffer }>(`/plans${suffix}`);
    if (options.currency !== "USD" || result.plans.length) return result;

    // USD fiyatları tanımlanana kadar İngilizce vitrini boş bırakma.
    // Dönen planların currency alanı TRY olduğundan arayüz fiyatı ₺ olarak gösterir.
    query.set("currency", "TRY");
    return request<{ plans: ApiPlan[]; founderOffer: FounderOffer }>(`/plans?${query}`);
  },

  services: () =>
    request<{ services: ApiService[] }>("/services", { auth: true }),

  service: (id: string) =>
    request<{ service: ApiService; deployments: ApiDeployment[] }>(
      `/services/${id}`,
      {
        auth: true,
      },
    ),

  /** Sipariş: yalnızca hangi paket istendiği gider, tutarı sunucu belirler. */
  order: (input: {
    legalAcceptance?: LegalAcceptanceInput;
    currency?: BillingCurrency; planId: string;
    billingCycle?: "MONTHLY" | "YEARLY";
    label?: string;
  }) =>
    request<OrderResponse>("/services", {
      body: { ...input, theme: currentMailTheme() },
      auth: true,
      unlock: true,
    }),

  createInternalProject: (input: { planId: string; label: string }) =>
    request<{ status: string; service: ApiService }>("/services/internal-project", {
      body: input,
      auth: true,
    }),

  /** Hesap bu paket için (ya da kanonik e-postasıyla) daha önce deneme kullandı mı. */
  activateFreePlan: (acceptance: LegalAcceptanceInput) => request<{ status: string; service: ApiService }>("/services/free", { body:{legalAcceptance:acceptance}, auth: true }),

  trialStatus: () =>
    request<{ claimed: boolean }>("/services/trial", { auth: true }),

  /**
   * 14 günlük ücretsiz deneme başlatır. Kimlik/adres istemez — yalnızca
   * oturum açık ve daha önce deneme kullanılmamış olmalı (bkz. host-api
   * lib/trial.js). Ödeme yalnızca deneme bitince, normal fatura akışıyla
   * istenir.
   */
  startTrial: (input: { planId: string; label?: string }) =>
    request<{ status: string; service: ApiService }>("/services/trial", {
      body: input,
      auth: true,
      unlock: true,
    }),

  /** Hizmete müşterinin verdiği ad (label). Boş string adı kaldırır. */
  renameService: (id: string, label: string) =>
    request<{ service: ApiService }>(`/services/${id}`, {
      method: "PATCH",
      body: { label },
      auth: true,
      unlock: true,
    }),

  /** İptalden önce sunulan "kal" teklifi; yalnız uygun hizmette available: true döner. */
  serviceRetentionOffer: (id: string) =>
    request<{ available: boolean; percent?: number; intervals?: number }>(`/services/${id}/retention-offer`, { auth: true }),
  acceptRetentionOffer: (id: string) =>
    request<{ applied: boolean; percent: number; intervals: number }>(`/services/${id}/retention-offer/accept`, { method: "POST", body: {}, auth: true }),

  /** Hata takibi (Sentry uyumlu). Yalnızca servis kimliği gönderilir. */
  errorTracking: (serviceId: string) =>
    request<ErrorTrackingState>(`/services/${serviceId}/error-tracking`, { auth: true }),
  enableErrorTracking: (serviceId: string) =>
    request<ErrorTrackingState>(`/services/${serviceId}/error-tracking`, { method: "POST", body: {}, auth: true }),
  grantErrorTrackingAccess: (serviceId: string) =>
    request<{ email: string; alreadyMember: boolean; url: string }>(`/services/${serviceId}/error-tracking/access`, { method: "POST", body: {}, auth: true }),
  disableErrorTracking: (serviceId: string) =>
    request<unknown>(`/services/${serviceId}/error-tracking`, { method: "DELETE", auth: true }),
  errorTrackingIssues: (serviceId: string, query: { status: IssueStatus; cursor?: string | null; limit?: number }) => {
    const params = new URLSearchParams({ status: query.status });
    if (query.cursor) params.set("cursor", query.cursor);
    if (query.limit) params.set("limit", String(query.limit));
    return request<{ issues: TrackingIssue[]; nextCursor: string | null }>(`/services/${serviceId}/error-tracking/issues?${params}`, { auth: true });
  },
  errorTrackingIssue: (serviceId: string, issueId: string) =>
    request<{ issue: TrackingIssue; latestEvent: TrackingEvent | null }>(`/services/${serviceId}/error-tracking/issues/${encodeURIComponent(issueId)}`, { auth: true }),
  setErrorTrackingIssueStatus: (serviceId: string, issueId: string, status: IssueStatus) =>
    request<{ issue: TrackingIssue }>(`/services/${serviceId}/error-tracking/issues/${encodeURIComponent(issueId)}`, { method: "PUT", body: { status }, auth: true }),

  cancelService: (id: string, accountReauthToken?: string) =>
    request<{ service: ApiService; status?: string; cancelScheduledAt?: string }>(`/services/${id}/cancel`, {
      method: "POST",
      auth: true,
      unlock: true,
      accountReauthToken,
    }),

  deleteServiceResources: (id: string, accountReauthToken?: string) =>
    request<{ service: ApiService }>(`/services/${id}`, {
      method: "DELETE",
      body: { confirmation: "DELETE" },
      auth: true,
      unlock: true,
      accountReauthToken,
    }),

  /** Bir hizmete bağlı, operatör tarafından kaydedilmiş veritabanları. */
  databaseConnections: (serviceId: string) =>
    request<{ connections: ApiDatabaseConnection[] }>(
      `/services/${serviceId}/database-connections`,
      { auth: true },
    ),

  databaseConnectionsAll: () =>
    request<{ connections: ApiDatabaseConnection[] }>("/database-connections", {
      auth: true,
    }),

  /**
   * Paylaşımlı Adminer'a tek kullanımlık giriş bileti ister. Sunucu adresi/
   * kullanıcı adı/şifre BU YANITTA ASLA yer almaz — yalnızca açılacak `url`.
   */
  accountReauth: async (password: string, code: string, intent: ReauthIntent) => {
    const grant = applyAccountReauthGrant(
      await request<AccountReauthGrant>("/account/reauth", {
        // Admin hesabında aynı şifre + TOTP yönetim kilidini de açar; sunucu
        // rolü kendisi doğrular, müşteri hesabında alan yok sayılır.
        body: { password, code: code || undefined, ...intent, unlockAdmin: true },
        auth: true,
      }),
      adminSecurity.setUnlock,
    );
    openReauthWindow(grant.window);
    return grant;
  },

  openDatabaseSession: (connectionId: string, accountReauthToken: string) =>
    request<{ url: string; expiresInSeconds: number }>(
      `/database-connections/${connectionId}/session`,
      { method: "POST", auth: true, unlock: true, accountReauthToken },
    ),

  managedDatabases: (serviceId: string) =>
    request<{
      databases: ApiManagedDatabase[];
      quota: { used: number; limit: number };
    }>(`/services/${serviceId}/managed-databases`, { auth: true }),

  managedDatabasesAll: () =>
    request<{
      databases: ApiManagedDatabase[];
      quotaPerService: number;
    }>("/managed-databases", { auth: true }),

  createManagedDatabase: (
    serviceId: string,
    input: { name: string; engine: "POSTGRESQL" | "MONGODB" | "MYSQL" | "REDIS" },
  ) =>
    request<{ database: ApiManagedDatabase }>(
      `/services/${serviceId}/managed-databases`,
      { body: input, auth: true, unlock: true },
    ),

  managedDatabaseLogs: (databaseId: string, accountReauthToken: string) =>
    request<{ logs: string; lines: number; fetchedAt: string }>(
      `/managed-databases/${encodeURIComponent(databaseId)}/logs`,
      { auth: true, unlock: true, accountReauthToken },
    ),
  managedDatabaseBackups: (databaseId: string) =>
    request<ApiDatabaseBackups>(
      `/managed-databases/${encodeURIComponent(databaseId)}/backups`,
      { auth: true, unlock: true },
    ),
  /** Politikayı uygular (idempotent): yedek kapatılamaz, yalnız eksikse kurulur. */
  enableManagedDatabaseBackup: (databaseId: string) =>
    request<{ backup: { id: string | null } }>(
      `/managed-databases/${encodeURIComponent(databaseId)}/backups`,
      { auth: true, unlock: true, body: {} },
    ),
  /** Elle "şimdi yedekle": 202, tamamlanması beklenmez. Saatte en fazla 3. */
  runManagedDatabaseBackup: (databaseId: string) =>
    request<{ backup: { started: boolean; scheduleId: string | null } }>(
      `/managed-databases/${encodeURIComponent(databaseId)}/backups/run`,
      { auth: true, unlock: true, body: {} },
    ),
  /** Zamanlanmış herhangi bir yedekten geri yükler (yeniden kimlik doğrulama + veritabanı adı onayı). 202 + restoreId. */
  restoreManagedDatabaseFromBackup: (databaseId: string, backupId: string, accountReauthToken: string, confirmName: string, skipSnapshot: boolean) =>
    request<{ restore: { restoreId: string; source: "server" | "s3"; snapshotId: string | null } }>(
      `/managed-databases/${encodeURIComponent(databaseId)}/backups/${encodeURIComponent(backupId)}/restore`,
      { method: "POST", auth: true, unlock: true, accountReauthToken, headers: { "X-Confirm-Database": confirmName }, body: { skipSnapshot } },
    ),
  managedDatabaseRestoreStatus: (databaseId: string, restoreId: string) =>
    request<{ restore: { restoreId: string; state: "running" | "success" | "failed"; finishedAt: string | null } }>(
      `/managed-databases/${encodeURIComponent(databaseId)}/restores/${encodeURIComponent(restoreId)}`,
      { auth: true, unlock: true },
    ),
  requestManagedDatabaseRestore: (databaseId: string, backupId: string, note: string) =>
    request<{ status: string }>(
      `/managed-databases/${encodeURIComponent(databaseId)}/restore-request`,
      { auth: true, unlock: true, body: { backupId, note } },
    ),
  /** Anlık PostgreSQL yedeği (pg_dump -Fc) indirir; en çok 256 MB. */
  downloadManagedDatabaseDump: (databaseId: string, accountReauthToken: string) =>
    privilegedBinary(`/managed-databases/${encodeURIComponent(databaseId)}/dump`, { accountReauthToken }) as Promise<Blob>,
  /** Dosyayı tek işlemde geri yükler (mevcut verinin üzerine yazar). */
  restoreManagedDatabase: (databaseId: string, accountReauthToken: string, file: Blob, confirmName: string) =>
    privilegedBinary(`/managed-databases/${encodeURIComponent(databaseId)}/restore`, { accountReauthToken, body: file, confirmName }) as Promise<Blob>,
  managedDatabaseConnection: (databaseId: string, accountReauthToken: string) =>
    request<{ uri: string; variable: string }>(
      `/managed-databases/${databaseId}/connection`,
      { auth: true, unlock: true, accountReauthToken },
    ),

  /** PostgreSQL/MySQL tarayıcı aracı; phpMyAdmin yalnız MySQL için. Yanıtta yalnız URL döner. */
  openManagedDatabaseSession: (databaseId: string, accountReauthToken: string, tool: DatabaseSessionTool = "adminer") =>
    request<{ url: string; expiresInSeconds: number }>(
      managedToolSessionPath(databaseId, tool),
      { method: "POST", auth: true, unlock: true, accountReauthToken, body: managedToolSessionBody(tool) },
    ),
  openManagedRedisSession: (databaseId: string, accountReauthToken: string) =>
    request<{ url: string; expiresInSeconds: number }>(
      managedToolSessionPath(databaseId, "redis"),
      { method: "POST", auth: true, unlock: true, accountReauthToken },
    ),
  compassStatus: (id: string) => request<{ active: boolean; expiresAt: string | null }>(`/managed-databases/${id}/compass`, { auth: true, unlock: true }),
  openCompass: (id: string, accountReauthToken: string) => request<{ uri: string; expiresAt: string; ip: string }>(`/managed-databases/${id}/compass`, { method: "POST", auth: true, unlock: true, accountReauthToken }),
  closeCompass: (id: string) => request<{ closed: boolean }>(`/managed-databases/${id}/compass`, { method: "DELETE", auth: true, unlock: true }),

  openManagedMongoSession: (databaseId: string, accountReauthToken: string) =>
    request<{ url: string; expiresInSeconds: number }>(
      `/managed-databases/${databaseId}/mongo-session`,
      { method: "POST", auth: true, unlock: true, accountReauthToken },
    ),

  browseManagedMongoDatabase: (databaseId: string, accountReauthToken: string, collection?: string) =>
    request<{ collections: string[]; collection: string | null; documents: string[]; limit: number }>(
      `/managed-databases/${databaseId}/explorer${collection ? `?collection=${encodeURIComponent(collection)}` : ""}`,
      { auth: true, unlock: true, accountReauthToken },
    ),

  controlManagedDatabase: (
    databaseId: string,
    action: "start" | "stop" | "restart",
  ) =>
    request<{ database: ApiManagedDatabase }>(
      `/managed-databases/${databaseId}/${action}`,
      { method: "POST", auth: true, unlock: true },
    ),

  deleteManagedDatabase: (databaseId: string) =>
    request<{ status: string }>(`/managed-databases/${databaseId}`, {
      method: "DELETE",
      body: { confirmation: "DELETE" },
      auth: true,
      unlock: true,
    }),

  // --- faturalar ---

  invoices: () =>
    request<{ invoices: ApiInvoice[] }>("/invoices", { auth: true }),

  invoice: (id: string) =>
    request<{ invoice: ApiInvoiceDetail }>(`/invoices/${id}`, { auth: true }),

  /** "Şimdi öde": ₺0 fatura anında kapanır, diğerleri Iyzico'ya yönlendirir. */
  payInvoice: (id: string, agreementsAccepted = false) =>
    requestIdempotent<ApiPayInvoiceResult>(`invoice-payment:${id}`, { invoiceId: id, agreementsAccepted }, `/invoices/${id}/pay`, {
      method: "POST",
      body: { theme: currentMailTheme(), agreementsAccepted },
      auth: true,
      unlock: true,
    }),

  paddleConfig: () =>
    request<PaddleClientConfig>("/payments/paddle/config"),

  paddleCheckout: (input: {
    planId?: string;
    billingCycle?: "MONTHLY" | "YEARLY";
    invoiceId?: string;
    agreementsAccepted: boolean;
    label?: string;
    adminTestFree?: boolean;
    discountCode?: string;
  }) =>
    request<{ checkout: PaddleCheckoutSession }>("/payments/paddle/checkout", {
      method: "POST",
      body: input,
      auth: true,
      unlock: true,
    }),

  paddlePortal: () =>
    request<{ url: string }>("/payments/paddle/portal", {
      method: "POST",
      body: {},
      auth: true,
    }),

  suspendedTicket: (input: { supportToken: string; subject: string; message: string }) =>
    request<{ status: string; ticket: { id: string; subject: string } }>("/auth/suspended-ticket", {
      method: "POST",
      body: input,
      invalidateReadCache: false,
    }),

  // --- destek talepleri ---

  tickets: () => request<{ tickets: ApiTicket[] }>("/tickets", { auth: true }),

  ticket: (id: string) =>
    request<{ ticket: ApiTicket }>(`/tickets/${id}`, { auth: true }),

  createTicket: (input: {
    department: TicketDepartment;
    priority: TicketPriority;
    subject: string;
    message: string;
    serviceId?: string;
    deploymentId?: string;
  }) => request<{ ticket: ApiTicket }>("/tickets", { body: input, auth: true }),

  replyTicket: (id: string, message: string) =>
    request<{ ticket: ApiTicket }>(`/tickets/${id}/replies`, {
      body: { message },
      auth: true,
    }),

  uploadTicketAttachment: (ticketId: string, messageId: string, file: File) =>
    request<{ attachment: ApiTicketAttachment }>(
      `/tickets/${ticketId}/messages/${messageId}/attachments`,
      {
        method: "POST",
        rawBody: file,
        headers: {
          "Content-Type": "application/octet-stream",
          "X-Upload-Filename": encodeURIComponent(file.name),
        },
        auth: true,
      },
    ),

  downloadTicketAttachment: (ticketId: string, attachmentId: string) =>
    requestBlob(`/tickets/${ticketId}/attachments/${attachmentId}`),

  // --- dağıtımlar ---

  githubStatus: () =>
    request<{ github: GitHubStatus }>("/github/status", { auth: true }),

  githubConnect: () =>
    request<{ url: string }>("/github/connect", { method: "POST", auth: true, unlock: true }),

  githubRepositories: () =>
    request<{ repositories: GitHubRepository[] }>("/github/repositories", {
      auth: true,
      unlock: true,
    }),

  /** Veyra sohbet balonu bayrağı (host-api `VEYRA_ENABLED`); yalnızca `enabled === true` balonu açar. */
  assistantStatus: () =>
    request<{ enabled?: unknown }>("/assistant/status", { auth: true }),

  assistantTokens: () =>
    request<{ assistantTokens: ApiAssistantToken[] }>("/assistant-tokens", { auth: true }),

  /** Düz metin jeton yalnız bu yanıtta döner; çağıran onu yalnız bileşen durumunda tutmalıdır. */
  createAssistantToken: (input: CreateAssistantTokenInput, accountReauthToken: string) =>
    request<{ status: string; token: string; assistantToken: ApiAssistantToken }>("/assistant-tokens", {
      method: "POST", body: input, auth: true, accountReauthToken,
    }),

  revokeAssistantToken: (id: string, accountReauthToken: string) =>
    request<{ status: string }>(`/assistant-tokens/${encodeURIComponent(id)}`, {
      method: "DELETE", auth: true, accountReauthToken,
    }),

  githubDisconnect: (accountReauthToken?: string) =>
    request<{ status: string }>("/github", {
      method: "DELETE", auth: true, unlock: true, accountReauthToken,
    }),

  gitlabStatus: () =>
    request<{ gitlab: GitLabStatus }>("/gitlab/status", { auth: true }),

  gitlabConnect: () =>
    request<{ url: string }>("/gitlab/connect", { method: "POST", auth: true, unlock: true }),

  gitlabRepositories: () =>
    request<{ repositories: GitLabRepository[] }>("/gitlab/repositories", {
      auth: true,
      unlock: true,
    }),

  gitlabDisconnect: (accountReauthToken?: string) =>
    request<{ status: string }>("/gitlab", {
      method: "DELETE", auth: true, unlock: true, accountReauthToken,
    }),

  giteaStatus: () =>
    request<{ gitea: GiteaStatus }>("/gitea/status", { auth: true }),

  giteaConnect: (allowLegacyAccess = false) =>
    request<{ url: string }>("/gitea/connect", { method: "POST", body: { allowLegacyAccess }, auth: true }),

  giteaConnectWithToken: (token: string) =>
    request<{ gitea: { username: string } }>("/gitea/token", { method: "POST", body: { token }, auth: true }),

  giteaRepositories: (category: "account" | "public" = "account", search = "") =>
    request<{ repositories: GiteaRepository[] }>(`/gitea/repositories?${new URLSearchParams({ category, q: search })}`, { auth: true }),

  giteaDisconnect: (accountReauthToken?: string) =>
    request<{ status: string }>("/gitea", {
      method: "DELETE", auth: true, accountReauthToken,
    }),

  /**
   * `sync` verildiğinde sunucu, hareket halindeki kayıtları önce Coolify'dan
   * tazeler. Yoklama bunu kullanıyor; yoksa liste kendi veritabanını okur
   * ve durum hiç ilerlemez.
   */
  deployments: (sync = false) =>
    request<{ deployments: ApiDeployment[] }>(
      `/deployments${sync ? "?sync=1" : ""}`,
      {
        auth: true,
      },
    ),

  deployment: (id: string) =>
    request<{ deployment: ApiDeployment }>(`/deployments/${id}`, {
      auth: true,
      unlock: true,
    }),

  /** Panel yalnız bayrak açıkken Compose seçeneğini gösterir; hata durumunda kapalı sayılır. */
  deploymentCapabilities: () => request<DeploymentCapabilities>("/deployments/capabilities"),

  createDeployment: (serviceId: string, input: NewDeploymentInput) =>
    requestIdempotent<{ deployment: ApiDeployment; buildStarted?: boolean; buildStartError?: string }>(
      `deployment-create:${serviceId}`,
      { serviceId, body: input },
      `/services/${serviceId}/deployments`,
      {
        body: input,
        auth: true,
        unlock: true,
      },
    ),

  inspectDeploymentRepository: (input: { repoUrl: string; source: NewDeploymentInput["source"]; branch?: string }) =>
    request<{ inspection: RepositoryStartupInspection }>("/deployments/inspect-repository", {
      method: "POST", body: input, auth: true,
    }),

  newDeploymentRepositoryBranches: (input: { repoUrl: string; source: NewDeploymentInput["source"] }) =>
    request<{ branches: string[] }>("/deployments/repository-branches", {
      method: "POST", body: input, auth: true,
    }),

  updateDeployment: (id: string, input: { name: string; repoUrl: string; branch: string }) =>
    request<{ deployment: ApiDeployment }>(`/deployments/${id}`, {
      method: "PATCH",
      body: input,
      auth: true,
      unlock: true,
    }),

  securityNotices: () => request<{ notices: DeploymentSecurityNotice[] }>("/security-notices", { auth: true }),
  resourceUsage: (range="24h") => request<{report:CustomerResourceReport}>(`/resource-usage?range=${encodeURIComponent(range)}`,{auth:true}),
  adminResourceUsage: (range: string) => request<{report:ResourceUsageReport}>(`/admin/resource-usage?range=${encodeURIComponent(range)}`, { auth:true, unlock:true }),

  deploymentBuildSettings: (id: string) => request<{ settings: DeploymentBuildSettings }>(`/deployments/${id}/build-settings`, { auth: true, unlock: true }),
  setDependencyPatch: (id: string, enabled: boolean) => request<{ dependencyPatch: boolean }>(`/deployments/${id}/dependency-patch`, { method: "PUT", body: { enabled }, auth: true, unlock: true }),
  updateDeploymentBuildSettings: (id: string, settings: DeploymentBuildSettings) => request<{ settings: DeploymentBuildSettings }>(`/deployments/${id}/build-settings`, { method: "PATCH", body: settings, auth: true, unlock: true }),

  buildResourceUsage:(id:string,buildId:string)=>request<{buildUsage:{scope:'BUILD_HELPER_ONLY';buildId:string;status:string;sampledAt:string|null;current:{at:string;cpuVcpu:number|null;memoryMb:number}|null;peakMemoryMb:number|null;peakCpuVcpu:number|null}}>(`/deployments/${id}/builds/${buildId}/resource-usage`,{auth:true,unlock:true}),
  deploymentPreviewAuth:(id:string)=>request<{previewAuth:{supported:boolean;reason:string|null;configured:boolean;username:string;liveProtected:boolean|null}}>(`/deployments/${id}/preview-auth`,{auth:true,unlock:true}),
  setDeploymentPreviewAuth:(id:string,input:{enabled:boolean;username?:string;password?:string},accountReauthToken:string)=>request<{previewAuth:{configured:boolean;applying:boolean}}>(`/deployments/${id}/preview-auth`,{method:"PATCH",body:input,auth:true,unlock:true,accountReauthToken}),

  // Genel IP'de ayrılmış TCP/UDP port yuvası: konteyner gerçek istemci IP'sini header'sız görür.
  deploymentPublicPort:(id:string)=>request<{publicPort:PublicPortSlot|null;available?:boolean}>(`/deployments/${id}/public-port`,{auth:true,unlock:true}),
  assignDeploymentPublicPort:(id:string,input:{targetPort:number;protocol:PublicPortProtocol})=>request<{publicPort:PublicPortSlot}>(`/deployments/${id}/public-port`,{method:"PUT",body:input,auth:true,unlock:true}),
  releaseDeploymentPublicPort:(id:string)=>request<{released:boolean}>(`/deployments/${id}/public-port`,{method:"DELETE",auth:true,unlock:true}),

  // Kalıcı depolama: tek bir named volume; değişiklik bir sonraki dağıtımda uygulanır.
  deploymentStorage:(id:string)=>request<{storage:DeploymentStorage}>(`/deployments/${id}/storage`,{auth:true,unlock:true}),
  setDeploymentStorage:(id:string,mountPath:string)=>request<{storage:DeploymentStorage}>(`/deployments/${id}/storage`,{method:"PUT",body:{mountPath},auth:true,unlock:true}),
  removeDeploymentStorage:(id:string)=>request<{storage:DeploymentStorage}>(`/deployments/${id}/storage`,{method:"DELETE",body:{confirm:true},auth:true,unlock:true}),

  setDeploymentExposure: (id: string, exposure: "PUBLIC" | "PRIVATE") =>
    request<{ deployment: ApiDeployment }>(`/deployments/${id}/exposure`, {
      method: "PATCH", body: { exposure }, auth: true, unlock: true,
    }),

  moveDeployment: (id: string, serviceId: string) =>
    request<{ deployment: ApiDeployment }>(`/deployments/${id}/service`, {
      method: "PATCH",
      body: { serviceId },
      auth: true,
      unlock: true,
    }),

  /** Yeniden derle ve yayına al. */
  redeploy: (id: string, force = false) =>
    request<{ deployment: ApiDeployment }>(`/deployments/${id}/deploy`, {
      body: { force },
      auth: true,
      unlock: true,
    }),

  runtimeDiagnosis: (id:string) => request<{diagnosis:ApiBuild["failureDiagnosis"]}>(`/deployments/${id}/runtime-diagnosis`, {auth:true,unlock:true}),
  /** Son derleme ön kontrolü (API build-preflight-gate.js); hiç çalışmadıysa null. */
  deploymentPreflight: (id:string) => request<{preflight:BuildPreflight|null}>(`/deployments/${id}/preflight`, {auth:true,unlock:true}),

  setAutoDeploy: (id: string, enabled: boolean) =>
    request<{ deployment: ApiDeployment }>(`/deployments/${id}/auto-deploy`, {
      method: "PATCH",
      body: { enabled },
      auth: true,
      unlock: true,
    }),

  setCustomDomain: (id: string, domain: string, includeWww?: boolean) =>
    request<{ deployment: ApiDeployment }>(`/deployments/${id}/domain`, {
      method: "PATCH",
      body: includeWww === undefined ? { domain } : { domain, includeWww },
      auth: true,
      unlock: true,
    }),

  prepareCustomDomain: (id: string, domain: string, includeWww?: boolean) =>
    request<{ status?: string; verification: DomainVerification }>(`/deployments/${id}/domain/verification`, {
      body: includeWww === undefined ? { domain } : { domain, includeWww },
      auth: true,
      unlock: true,
    }),

  // --- Alan adları (docs/CUSTOM_DOMAINS_DESIGN.md) ---

  domainConnections: () =>
    request<DomainConnectionsResponse>("/domains/connections", { auth: true, unlock: true }),

  checkDomainConnection: (deploymentId: string) =>
    request<DomainCheckResult>(`/domains/connections/${encodeURIComponent(deploymentId)}/check`, {
      method: "POST",
      auth: true,
      unlock: true,
    }),

  domainRegistrar: () =>
    request<DomainRegistrarInfo>("/domains/registrar", { auth: true, unlock: true }),

  searchDomains: (query: string, currency: BillingCurrency) =>
    request<DomainSearchResponse>(
      `/domains/search?q=${encodeURIComponent(query)}&currency=${encodeURIComponent(currency)}`,
      { auth: true, unlock: true },
    ),

  domainRegistrations: () =>
    request<{ registrations: DomainRegistration[] }>("/domains/registrations", { auth: true, unlock: true }),

  /** Alan adı siparişi: tutarı sunucu belirler; aynı girdi aynı Idempotency-Key ile tekrar edilir. */
  createDomainRegistration: (input: DomainRegistrationInput) =>
    requestIdempotent<{ registration: DomainRegistration; invoiceId: string }>(
      "domain-registration",
      input,
      "/domains/registrations",
      { body: input, auth: true, unlock: true },
    ),

  // --- DNS sağlayıcı tespiti ve otomatik kurulum (CUSTOM_DOMAINS_DESIGN.md, Bölüm D) ---

  dnsProvider: (domain: string) =>
    request<DnsProviderInfo>(`/dns/provider?domain=${encodeURIComponent(domain)}`, { auth: true, unlock: true }),

  dnsAutoSetup: (body: DnsAutoSetupBody) =>
    request<DnsAutoSetupResult>("/dns/auto-setup", { method: "POST", body, auth: true, unlock: true }),

  dnsCheck: (target: DnsAutoSetupTarget) =>
    request<Partial<DnsCheckResult>>("/dns/check", { method: "POST", body: { target }, auth: true, unlock: true }).then(
      (result): DnsCheckResult => ({
        records: Array.isArray(result.records) ? result.records : [],
        ready: result.ready === true,
        checkedAt: typeof result.checkedAt === "string" ? result.checkedAt : undefined,
      }),
    ),

  domainConnectStart: (target: DnsAutoSetupTarget) =>
    request<{ url: string }>("/dns/domain-connect/start", { method: "POST", body: { target }, auth: true, unlock: true }),

  // --- Hesap alan adları (CUSTOM_DOMAINS_DESIGN.md, Bölüm C) ---

  accountDomains: () =>
    request<Partial<AccountDomainsResponse>>("/account-domains", { auth: true, unlock: true }).then(
      (result): AccountDomainsResponse => ({ edgeTarget: result.edgeTarget ?? "", domains: result.domains ?? [] }),
    ),

  createAccountDomain: (domain: string, baseLabel?: string | null) =>
    request<{ domain: AccountDomain }>("/account-domains", {
      method: "POST",
      body: baseLabel ? { domain, baseLabel } : { domain },
      auth: true,
      unlock: true,
    }),

  verifyAccountDomain: (id: string) =>
    request<{ domain: AccountDomain }>(`/account-domains/${encodeURIComponent(id)}/verify`, {
      method: "POST",
      auth: true,
      unlock: true,
    }),

  setAccountDomainAutoAssign: (id: string, autoAssign: boolean) =>
    request<{ domain: AccountDomain }>(`/account-domains/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: { autoAssign },
      auth: true,
      unlock: true,
    }),

  /** Taban alt alan adını değiştirir (null = doğrudan alan adı); mevcut projeler taşınmaz. */
  setAccountDomainBaseLabel: (id: string, baseLabel: string | null) =>
    request<{ domain: AccountDomain }>(`/account-domains/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: { baseLabel },
      auth: true,
      unlock: true,
    }),

  removeAccountDomain: (id: string) =>
    request<unknown>(`/account-domains/${encodeURIComponent(id)}`, {
      method: "DELETE",
      auth: true,
      unlock: true,
    }),

  assignAccountSubdomain: (id: string, deploymentId: string, label?: string) =>
    request<{ deployment: ApiDeployment; hostname: string }>(`/account-domains/${encodeURIComponent(id)}/assign`, {
      method: "POST",
      body: label ? { deploymentId, label } : { deploymentId },
      auth: true,
      unlock: true,
    }),

  adminDomainPrices: async () => {
    // Sözleşme yalnızca PUT gövdesini tanımlar; satırlar hem camelCase hem snake_case gelebilir.
    // API registrar maliyetini ayrı `costs` dizisinde ({ tld, register: { currency, amount } }) döndürür.
    const response = await request<{
      prices?: Record<string, unknown>[];
      costs?: { tld: string; register?: { currency: string; amount: number } | null }[] | null;
    }>("/admin/domain-prices", { auth: true, unlock: true });
    const costByTld = new Map((response.costs ?? []).map((cost) => [cost.tld, cost.register ?? null]));
    const prices: AdminDomainPrice[] = (response.prices ?? []).map((row) => ({
      tld: String(row.tld ?? ""),
      currency: String(row.currency ?? "TRY"),
      registerPrice: (row.registerPrice ?? row.register_price ?? 0) as number | string,
      renewPrice: (row.renewPrice ?? row.renew_price ?? 0) as number | string,
      active: row.active === true,
      registrarCost: costByTld.get(String(row.tld ?? ""))?.amount ?? null,
      registrarCostCurrency: costByTld.get(String(row.tld ?? ""))?.currency ?? null,
      updatedAt: (row.updatedAt ?? row.updated_at ?? null) as string | null,
    }));
    return { prices };
  },

  setAdminDomainPrice: (tld: string, input: { currency: BillingCurrency; registerPrice: number; renewPrice: number; active: boolean }) =>
    request<{ price?: AdminDomainPrice }>(`/admin/domain-prices/${encodeURIComponent(tld)}`, {
      method: "PUT",
      body: input,
      auth: true,
      unlock: true,
      reauth: true,
    }),

  adminDomainRegistrations: () =>
    request<{ registrations: AdminDomainRegistration[] }>("/admin/domain-registrations", { auth: true, unlock: true }),

  retryAdminDomainRegistration: (id: string) =>
    request<{ registration?: AdminDomainRegistration }>(`/admin/domain-registrations/${encodeURIComponent(id)}/retry`, {
      method: "POST",
      auth: true,
      unlock: true,
      reauth: true,
    }),

  removeCustomDomain: (id: string) =>
    request<{ deployment: ApiDeployment }>(`/deployments/${id}/domain`, {
      method: "DELETE",
      auth: true,
      unlock: true,
    }),

  deploymentAction: (id: string, action: "start" | "stop" | "restart") =>
    request<{ deployment: ApiDeployment }>(`/deployments/${id}/${action}`, {
      method: "POST",
      auth: true,
      unlock: true,
    }),

  /** Coolify'daki gerçek durumu okuyup kaydı tazeler — yoklama için. */
  syncDeployment: (id: string) =>
    request<{ deployment: ApiDeployment }>(`/deployments/${id}/sync`, {
      method: "POST",
      auth: true,
      unlock: true,
    }),

  deploymentLogArchive: (id: string, accountReauthToken: string, before?: string) =>
    request<{ before: string | null; days: ArchiveDay[] }>(
      `/deployments/${id}/log-archive${before ? `?before=${encodeURIComponent(before)}` : ""}`,
      { auth: true, unlock: true, accountReauthToken },
    ),

  deploymentLogArchiveDay: (id: string, day: string, accountReauthToken: string, cursor?: string) =>
    request<{ day: string; cursor: string | null; lines: ArchiveLine[] }>(
      `/deployments/${id}/log-archive/${day}${cursor ? `?cursor=${encodeURIComponent(cursor)}` : ""}`,
      { auth: true, unlock: true, accountReauthToken },
    ),

  deploymentLogs: (id: string, lines = 200, accountReauthToken?: string) =>
    request<{ logs: { logs?: string } | string }>(
      `/deployments/${id}/logs?lines=${lines}`,
      {
        auth: true,
        unlock: true,
        accountReauthToken,
      },
    ),

  /** Proje paylaşımı (API migration 208): isteği yapanın bu projedeki rolü ve yetenekleri. */
  deploymentAccess: (id: string) =>
    request<DeploymentAccess>(`/deployments/${id}/access`, { auth: true, unlock: true }),
  /** Benimle paylaşılan projeler. */
  sharedDeployments: () =>
    request<{ deployments: SharedDeployment[] }>("/shared-deployments", { auth: true }),
  deploymentShares: (id: string) =>
    request<{ shares: DeploymentShare[] }>(`/deployments/${id}/shares`, { auth: true, unlock: true }),
  setDeploymentShare: (id: string, email: string, role: ShareRole) =>
    request<{ status: string }>(`/deployments/${id}/shares`, { method: "PUT", auth: true, unlock: true, body: { email, role } }),
  removeDeploymentShare: (id: string, userId: string) =>
    request<{ status: string }>(`/deployments/${id}/shares/${encodeURIComponent(userId)}`, { method: "DELETE", auth: true, unlock: true }),
  leaveDeploymentShare: (id: string) =>
    request<{ status: string }>(`/deployments/${id}/shares/me`, { method: "DELETE", auth: true, unlock: true }),

  removeDeployment: (id: string, accountReauthToken?: string) =>
    request<{ status: string }>(`/deployments/${id}`, {
      method: "DELETE",
      auth: true,
      unlock: true,
      accountReauthToken,
    }),

  // --- yönetim ---
  //
  // Yetkisiz kullanıcı bu uçlardan 404 alıyor; panel de aynı şekilde
  // davranıp sayfayı yokmuş gibi gösteriyor.

  /** Kilit istemez: panel "kod gir" ekranını gösterebilmek için sorar. */
  adminSession: async () => {
    const session = await request<{ mfaEnabled: boolean; mfaSetupRequired: boolean; internalMode: boolean; unlocked: boolean; brandName?: string; pm2Enabled?: boolean; unlock?: { token: string; expiresInSeconds: number } }>("/admin/session", {
      auth: true,
      unlock: true,
    });
    // Tailnet oturumu: sunucu kilidi kendisi açık sayar; panelin kilit sayacı bu süreyi benimser.
    if (session.unlock) setAdminUnlock(session.unlock.token, session.unlock.expiresInSeconds);
    return session;
  },

  adminUnlock: (credential: string, internalMode = false) =>
    request<{ token: string; expiresInSeconds: number }>("/admin/unlock", {
      body: internalMode ? { password: credential } : { code: credential },
      auth: true,
    }),

  adminLock: () =>
    request<{ status: string }>("/admin/lock", { method: "POST", auth: true }),

  adminMobileDevicePairing: () =>
    request<{ pairing: { code: string; expiresAt: string } }>("/admin/mobile-devices/pairing", {
      method: "POST",
      auth: true,
      unlock: true,
      reauth: true,
    }),

  adminNewsletterAudience: (kind: NewsletterKind) =>
    request<{ total: number; rows: { language: string; source: string; count: number }[] }>(`/admin/newsletter/audience?kind=${kind}`, { auth: true, unlock: true }),
  adminNewsletterCampaigns: () =>
    request<{ campaigns: NewsletterCampaign[] }>("/admin/newsletter/campaigns", { auth: true, unlock: true }),
  adminTranslateNewsletter: (input: { sourceLang: string; subject: string; body: string; targets?: string[] }) =>
    request<{ translations: Record<string, { subject: string; body: string }> }>("/admin/newsletter/translate", { method: "POST", body: input, auth: true, unlock: true }),
  adminCreateNewsletterCampaign: (input: { kind: NewsletterKind; subjects: Record<string, string>; bodies: Record<string, string> }) =>
    request<{ campaign: { id: string } }>("/admin/newsletter/campaigns", { method: "POST", body: input, auth: true, unlock: true }),
  adminTestNewsletterCampaign: (id: string, language: string) =>
    request<{ status: string; language: string }>(`/admin/newsletter/campaigns/${encodeURIComponent(id)}/test`, { method: "POST", body: { language }, auth: true, unlock: true, reauth: true }),
  adminSendNewsletterCampaign: (id: string) =>
    request<{ status: string; recipients: number }>(`/admin/newsletter/campaigns/${encodeURIComponent(id)}/send`, { method: "POST", body: {}, auth: true, unlock: true, reauth: true }),
  adminCancelNewsletterCampaign: (id: string) =>
    request<{ status: string }>(`/admin/newsletter/campaigns/${encodeURIComponent(id)}/cancel`, { method: "POST", body: {}, auth: true, unlock: true, reauth: true }),
  adminDeleteNewsletterCampaign: (id: string) =>
    request<{ status: string }>(`/admin/newsletter/campaigns/${encodeURIComponent(id)}`, { method: "DELETE", auth: true, unlock: true, reauth: true }),
  confirmNewsletter: (email: string, token: string) =>
    request<{ status: string }>("/newsletter/confirm", { method: "POST", body: { email, token } }),
  unsubscribeNewsletter: (email: string, token: string) =>
    request<{ status: string }>("/newsletter/unsubscribe", { method: "POST", body: { email, token } }),

  referrals: () =>
    request<{
      referralCode: string;
      inviteUrl: string | null;
      discountPercent: number;
      referredByUsed: boolean;
      totalInvited: number;
      rewardedCount: number;
      recentReferrals: Array<{ id: string; emailMasked: string; status: string; discountPercent: number; createdAt: string }>;
    }>("/referrals", { auth: true }),

  feedbackStatus: () =>
    request<{
      eligible: boolean;
      hasLiveDeployment?: boolean;
      firstDeploymentId?: string | null;
      firstDeploymentName?: string | null;
      dismissed?: boolean;
      review: { rating: number; comment: string; allowPublic: boolean; createdAt: string } | null;
    }>("/feedback", { auth: true }),

  submitFeedback: (input: { rating: number; comment: string; deploymentId?: string | null; allowPublic?: boolean }) =>
    request<{ review: { id: string; rating: number; comment: string; allowPublic: boolean } }>("/feedback", {
      method: "POST",
      body: input,
      auth: true,
    }),

  /** Harman -> eski görünüm geçişinde isteğe bağlı neden/not (API: POST /ui-feedback). */
  sendUiFeedback: (input: { kind: "harman_to_classic"; reasons: string[]; note: string }) =>
    request<void>("/ui-feedback", { method: "POST", body: input, auth: true, invalidateReadCache: false }),

  dismissFeedback: () =>
    request<{ dismissed: boolean }>("/feedback/dismiss", { method: "POST", auth: true }),

  adminFeedback: () =>
    request<{
      reviews: Array<{
        id: string;
        user_id: string;
        user_email: string;
        user_name: string | null;
        deployment_name: string | null;
        rating: number;
        comment: string;
        allow_public: boolean;
        created_at: string;
      }>;
      uiFeedback?: Array<{ id: string; user_email: string; kind: string; reasons: string[]; note: string; created_at: string }>;
    }>("/admin/feedback", { auth: true, unlock: true }),

  adminOverview: () =>
    request<{ counts: AdminCounts; fx?: AdminOverviewFx | null }>("/admin/overview", {
      auth: true,
      unlock: true,
    }),

  adminVisitorBehavior: (days: 7 | 14 | 30 | 90, path?: string | null, device?: string | null) => {
    const query = new URLSearchParams({ days: String(days) });
    if (path) query.set("path", path);
    if (device) query.set("device", device);
    return request<{ enabled: boolean; report: VisitorBehaviorReport; measurement?: import("../shared/admin-types").MeasurementStatus | null; generatedAt?: string; refreshing?: boolean }>(`/admin/visitor-behavior?${query}`, { auth: true, unlock: true });
  },

  adminProductJourney: (days: 7 | 14 | 30 | 90) =>
    request<{ report: ProductJourneyReport; generatedAt?: string; refreshing?: boolean }>(`/admin/product-journey?days=${days}`, {
      auth: true,
      unlock: true,
    }),

  adminGrowth: (days: 7 | 14 | 30 | 90) =>
    request<{ report: import("../shared/admin-types").GrowthReport; generatedAt?: string; refreshing?: boolean }>(`/admin/analytics/growth?days=${days}`, {
      auth: true,
      unlock: true,
    }),

  adminAudience: (days: 7 | 14 | 30 | 90) =>
    request<{ report: AdminAudienceReport; generatedAt?: string; refreshing?: boolean }>(`/admin/analytics/audience?days=${days}`, {
      auth: true,
      unlock: true,
    }),

  adminAudienceCity: (country: string, city: string, days = 30) =>
    request<{ report: AdminCityDrilldown }>(
      `/admin/analytics/audience/city?${new URLSearchParams({ country, city, days: String(days) }).toString()}`,
      { auth: true, unlock: true },
    ),

  adminDeploymentTraffic: (id: string, days = 30) =>
    request<{ traffic: AdminProjectTrafficItem; days: number }>(`/admin/deployments/${encodeURIComponent(id)}/traffic?days=${days}`, {
      auth: true,
      unlock: true,
    }),

  adminUsers: (search?: string, scope: "VERIFIED" | "PENDING" | "ALL" = "VERIFIED", limit?: number) => {
    const query = new URLSearchParams({ scope });
    if (limit) query.set("limit", String(limit));
    if (search) query.set("q", search);
    return (
    request<{ users: AdminUser[] }>(
      `/admin/users?${query.toString()}`,
      { auth: true, unlock: true },
    ));
  },

  adminDesignPartnerPilots: () =>
    request<{ pilot: DesignPartnerPilotStatus; customers: DesignPartnerPilot[] }>(
      "/admin/design-partner-pilots",
      { auth: true, unlock: true },
    ),

  adminGrantDesignPartnerPilot: (
    userId: string,
    input: { projectName: string; repoUrl: string; stack?: string; targetLaunchDate?: string },
  ) => request<{
    service: AdminService;
    pilot: DesignPartnerPilot;
    total: number;
    claimed: number;
    remaining: number;
  }>(`/admin/users/${userId}/design-partner-pilot`, {
    body: input,
    auth: true,
    unlock: true,
    reauth: true,
  }),

  /** Security/audit: every IP a user has used. Each call is written to the admin audit log. */
  adminUserIpHistory: (id: string) =>
    request<AdminUserIpHistory>(`/admin/users/${id}/ip-history`, { auth: true, unlock: true }),

  /** Accounts that used an exact IP (multi-account / proxy detection). Audited. */
  adminIpLookup: (ip: string) =>
    request<AdminIpLookup>(`/admin/ip-lookup?ip=${encodeURIComponent(ip)}`, { auth: true, unlock: true }),

  adminUserWorkspace: (id: string) =>
    request<AdminCustomerWorkspace>(`/admin/users/${id}/workspace`, {
      auth: true,
      unlock: true,
    }),

  adminCreateCustomerDeployment: (userId: string, serviceId: string, input: NewDeploymentInput) =>
    request<{ deployment: ApiDeployment }>(`/admin/users/${userId}/deployments`, {
      body: { ...input, serviceId },
      auth: true,
      unlock: true,
      reauth: true,
    }),

  adminUpdateDeploymentSource: (
    id: string,
    input: Pick<NewDeploymentInput, "name" | "repoUrl" | "branch">,
  ) => request<{ deployment: ApiDeployment }>(`/admin/deployments/${id}/source`, {
    method: "PATCH",
    body: input,
    auth: true,
    unlock: true,
    reauth: true,
  }),

  adminStartDeploymentSourceMigration: (id: string, input: Pick<NewDeploymentInput, "repoUrl" | "branch">) =>
    request<{ migration: AdminSourceMigration }>(`/admin/deployments/${id}/source-migrations`, {
      body: input,
      auth: true,
      unlock: true,
      reauth: true,
    }),

  adminDeploymentSourceMigration: (id: string) =>
    request<{ migration: AdminSourceMigration | null }>(`/admin/deployments/${id}/source-migration`, {
      auth: true,
      unlock: true,
    }),

  adminCompleteDeploymentSourceMigration: (id: string) =>
    request<{ deployment: ApiDeployment }>(`/admin/deployments/${id}/source-migration/cutover`, {
      body: {},
      auth: true,
      unlock: true,
      reauth: true,
    }),

  adminSetUserStatus: (id: string, status: string) =>
    request<{ status: string }>(`/admin/users/${id}/status`, {
      body: { status },
      auth: true,
      unlock: true,
      reauth: true,
    }),

  adminGrantComplimentaryService: (
    userId: string,
    input: { planId: string; label?: string; duration: "MONTH" | "YEAR" | "LIFETIME" | "MONTHS" | "YEARS"; amount?: number },
  ) =>
    request<{ service: AdminService }>(`/admin/users/${userId}/complimentary-service`, {
      body: input,
      auth: true,
      unlock: true,
      reauth: true,
    }),

  adminAudit: ({ includeOwn = false, offset = 0, source = "ALL", result = "ALL", search = "", limit = 100 } = {}) =>
    request<{ entries: ActivityEntry[]; hasMore: boolean }>(`/admin/audit?${new URLSearchParams({limit:String(limit),offset:String(offset),includeOwn:includeOwn?"1":"0",source,result,search})}`, {
      auth: true,
      unlock: true,
    }),

  adminServices: (status?: string) =>
    request<{ services: AdminService[] }>(
      `/admin/services${status ? `?status=${encodeURIComponent(status)}` : ""}`,
      { auth: true, unlock: true },
    ),

  adminPlatformDatabaseLogs: () => request<{ logs: string; lines: number; fetchedAt: string }>(
    "/admin/platform-database/logs", { auth: true, unlock: true },
  ),
  adminManagedDatabaseLogs: (databaseId: string) =>
    request<{ logs: string; lines: number; fetchedAt: string }>(
      `/admin/managed-databases/${encodeURIComponent(databaseId)}/logs`,
      { auth: true, unlock: true },
    ),
  /** Müşterinin yönetilen veritabanını tarayıcı aracında açar; yalnız kısa ömürlü bilet içeren URL döner. */
  adminManagedDatabaseSession: (databaseId: string) =>
    request<{ status: string; url: string; expiresInSeconds: number }>(
      `/admin/managed-databases/${encodeURIComponent(databaseId)}/session`,
      { method: "POST", body: {}, auth: true, unlock: true, reauth: true },
    ),
  adminDatabases: () =>
    request<{ databases: AdminDatabase[]; total: number; engines: Record<string, number>; platformLogsAvailable: boolean }>(
      "/admin/databases", { auth: true, unlock: true },
    ),

  /** `liveOnly` yalnızca yayında olan dağıtımları getirir; `status` + `limit` süzmeyi sunucuda yapar (özet kartları). */
  adminDeployments: (liveOnly = false, { status, limit }: { status?: string; limit?: number } = {}) => {
    const q = new URLSearchParams();
    if (liveOnly) q.set("live", "1");
    if (status) q.set("status", status);
    if (limit) q.set("limit", String(limit));
    return request<{ deployments: AdminDeployment[] }>(
      `/admin/deployments${q.size ? `?${q}` : ""}`,
      { auth: true, unlock: true },
    );
  },

  adminVeyraStatus: () => request<import("../shared/admin-types").VeyraAdminStatus>("/admin/veyra", { auth: true, unlock: true }),
  // Salt okunur Veyra: açık yönetici kilidi yeter, ayrıca şifre+TOTP istenmez (API ile aynı kural).
  adminVeyraOpen: () => request<{ url: string; expiresAt: string }>("/admin/veyra/open", { method: "POST", body: {}, auth: true, unlock: true }),

  adminDeploymentLogs: (id: string, lines = 300) =>
    request<{ logs: { logs?: string } | string }>(`/admin/deployments/${id}/logs?lines=${lines}`, {
      auth: true,
      unlock: true,
    }),

  adminDeployment: (id: string) =>
    request<AdminDeploymentContext>(`/admin/deployments/${encodeURIComponent(id)}`, {
      auth: true,
      unlock: true,
    }),

  adminDeploymentContact: (id: string, subject: string, message: string) =>
    request<{ delivered: true }>(`/admin/deployments/${encodeURIComponent(id)}/contact`, {
      method: "POST",
      body: { subject, message },
      auth: true,
      unlock: true,
      reauth: true,
    }),

  adminDeploymentBuilds: (id: string, page = 0) =>
    request<{ builds: ApiBuild[] }>(`/admin/deployments/${encodeURIComponent(id)}/builds?skip=${page * 10}&take=10`, {
      auth: true,
      unlock: true,
    }),

  adminDeploymentBuild: (id: string, buildId: string) =>
    request<{ build: ApiBuild }>(
      `/admin/deployments/${encodeURIComponent(id)}/builds/${encodeURIComponent(buildId)}`,
      { auth: true, unlock: true },
    ),

  adminDeploymentSecurityNotice: (id: string) =>
    request<{ state: SecurityNoticeState | null; advisory?: SecurityAdvisory | null }>(
      `/admin/deployments/${encodeURIComponent(id)}/security-notice`, { auth: true, unlock: true },
    ),
  updateAdminDeploymentSecurityNotice: (id: string, state: SecurityNoticeState, advisory: SecurityAdvisory | null) =>
    request<{ state: SecurityNoticeState }>(
      `/admin/deployments/${encodeURIComponent(id)}/security-notice`,
      { method: "PATCH", body: { state, advisory }, auth: true, unlock: true, reauth: true },
    ),

  adminDeploymentBuildSettings: (id: string) =>
    request<{ settings: DeploymentBuildSettings }>(
      `/admin/deployments/${encodeURIComponent(id)}/build-settings`,
      { auth: true, unlock: true },
    ),

  updateAdminDeploymentBuildSettings: (id: string, settings: DeploymentBuildSettings, redeploy: boolean) =>
    request<{ settings: DeploymentBuildSettings; deployment?: AdminDeployment }>(
      `/admin/deployments/${encodeURIComponent(id)}/build-settings`,
      { method: "PATCH", body: { ...settings, redeploy }, auth: true, unlock: true, reauth: true },
    ),

  adminDeploymentAction: (id: string, action: "deploy" | "start" | "stop" | "restart") =>
    request<{ deployment: AdminDeployment }>(`/admin/deployments/${id}/${action}`, {
      method: "POST",
      auth: true,
      unlock: true,
      reauth: true,
    }),

  adminInvoices: (status?: string) =>
    request<{ invoices: AdminInvoice[] }>(
      `/admin/invoices${status ? `?status=${encodeURIComponent(status)}` : ""}`,
      { auth: true, unlock: true },
    ),

  adminTickets: (status?: TicketStatus) =>
    request<{ tickets: ApiTicket[] }>(
      `/admin/tickets${status ? `?status=${encodeURIComponent(status)}` : ""}`,
      { auth: true, unlock: true },
    ),

  adminTicket: (id: string) =>
    request<{ ticket: ApiTicket }>(`/admin/tickets/${id}`, {
      auth: true,
      unlock: true,
    }),

  downloadAdminTicketAttachment: (ticketId: string, attachmentId: string) =>
    requestBlob(`/admin/tickets/${ticketId}/attachments/${attachmentId}`, { unlock: true }),

  adminMcpApproval: (id: string) =>
    request<{ approval: AdminMcpApproval }>(`/admin/mcp-approvals/${encodeURIComponent(id)}`, { auth: true, unlock: true }),

  adminMcpApprovalDecide: (id: string, decision: "approve" | "deny") =>
    request<{ status: string; decision: string }>(`/admin/mcp-approvals/${encodeURIComponent(id)}/${decision}`, {
      method: "POST",
      body: {},
      auth: true,
      unlock: true,
      reauth: true,
    }),

  adminReplyTicket: (id: string, message: string) =>
    request<{ ticket: ApiTicket }>(`/admin/tickets/${id}/replies`, {
      body: { message, theme: currentMailTheme() },
      auth: true,
      unlock: true,
    }),

  adminSetTicketStatus: (id: string, status: TicketStatus) =>
    request<{ ticket: ApiTicket }>(`/admin/tickets/${id}/status`, {
      body: { status },
      auth: true,
      unlock: true,
    }),

  adminRevenue: (months = 12) =>
    request<{ months: AdminRevenueMonth[] }>(
      `/admin/revenue?months=${months}`,
      {
        auth: true,
        unlock: true,
      },
    ),

  adminPlans: () =>
    request<{ plans: AdminPlan[] }>("/admin/plans", {
      auth: true,
      unlock: true,
    }),

  adminUpdatePlan: (id: string, input: PlanUpdateInput) =>
    request<{ plan: AdminPlan }>(`/admin/plans/${id}`, {
      body: input,
      auth: true,
      unlock: true,
      reauth: true,
    }),

  /** Askıya alma, kapama ya da yeniden açma; askıda/kapalıda çalışan dağıtımlar en iyi çaba ile durdurulur. */
  adminSetServiceStatus: (id: string, status: ServiceStatus) =>
    request<{ service: AdminService }>(`/admin/services/${id}/status`, {
      body: { status },
      auth: true,
      unlock: true,
      reauth: true,
    }),

  adminRevokeComplimentary: (id: string) =>
    request<{ service: AdminService; customerNotified: boolean }>(`/admin/services/${id}/revoke-complimentary`, {
      body: {},
      auth: true,
      unlock: true,
      reauth: true,
    }),

  /** Yalnızca UNPAID bir faturada geçerli. */
  adminCancelInvoice: (id: string) =>
    request<{ invoice: AdminInvoice }>(`/admin/invoices/${id}/cancel`, {
      method: "POST",
      auth: true,
      unlock: true,
      reauth: true,
    }),

  /** Yönetici banka hareketini doğruladıktan sonra kullanılır. */
  adminApproveTransfer: (id: string, reference: string, transferDescription: string) =>
    request<{ invoice: AdminInvoice }>(`/admin/invoices/${id}/approve-transfer`, {
      body: { reference, transferDescription },
      auth: true,
      unlock: true,
      reauth: true,
    }),

  /** Yalnızca PAID bir faturada geçerli; ödeme kaydını da REFUNDED yapar. */
  adminMarkInvoiceUnpaid: (id: string, reason: string) =>
    request<{ invoice: AdminInvoice }>(`/admin/invoices/${id}/mark-unpaid`, {
      method: "POST", body: { reason }, auth: true, unlock: true, reauth: true,
    }),
  /** Paddle ile ödenen faturada iade Paddle'dan açılır: status "Refund requested" döner, fatura onaylanınca kapanır. */
  adminRefundInvoice: (id: string) =>
    request<{ status?: string; invoice: AdminInvoice }>(`/admin/invoices/${id}/refund`, {
      method: "POST",
      auth: true,
      unlock: true,
      reauth: true,
    }),

  /** Hassas işlemler öncesi tazelenmiş kanıt: şifre + TOTP birlikte. */
  adminReauth: (password: string, code: string | undefined, intent?: ReauthIntent) =>
    request<{ token: string; expiresInSeconds: number; view?: { token: string; expiresInSeconds: number } }>("/admin/reauth", {
      body: { password, ...(!internalMode && code ? { code } : {}), ...(intent ?? {}) },
      auth: true,
      unlock: true,
    }),

  /** Zamanlanmış çalışmayı beklemeden faturalama döngüsünü elle tetikler. */
  adminRunBillingCron: () =>
    request<{
      summary: {
        renewed: number;
        reminded: number;
        suspended: number;
        ms: number;
      };
    }>("/admin/cron/run", {
      method: "POST",
      auth: true,
      unlock: true,
      reauth: true,
    }),

  // --- Internal Workspace: geçici hesaplar ve PM2 (yalnız Internal kurulumunda çağrılır) ---

  adminInternalAccounts: () =>
    request<{ accounts: InternalAccount[] }>("/admin/internal-accounts", { auth: true, unlock: true }),
  adminCreateInternalAccount: (input: { username: string; name: string; role: "user" | "admin"; email?: string; durationDays?: number; expiresAt?: string }) =>
    request<{ account: InternalAccount; temporaryPassword: string }>("/admin/internal-accounts", { method: "POST", body: input, auth: true, unlock: true, reauth: true }),
  adminUpdateInternalAccount: (id: string, patch: { extendDays: number } | { expiresAt: string | null } | { disabled: boolean } | { role: "user" | "admin" }) =>
    request<{ account: InternalAccount }>(`/admin/internal-accounts/${encodeURIComponent(id)}`, { method: "PATCH", body: patch, auth: true, unlock: true, reauth: true }),
  adminResetInternalAccountPassword: (id: string) =>
    request<{ temporaryPassword: string }>(`/admin/internal-accounts/${encodeURIComponent(id)}/reset-password`, { method: "POST", body: {}, auth: true, unlock: true, reauth: true }),
  /** Internal: uygulamayı dış ağa açar/kapatır (yalnız yönetici; işlem kanıtı gerekir). */
  adminSetPublicAccess: (id: string, input: { enabled: boolean; subdomain?: string }) =>
    request<{ status: string; publicUrl: string | null; deployment: ApiDeployment }>(`/admin/deployments/${encodeURIComponent(id)}/public`, {
      method: "POST", body: input, auth: true, unlock: true, reauth: true,
    }),
  adminPublicApps: () =>
    request<{ apps: PublicApp[] }>("/admin/public-apps", { auth: true, unlock: true }),
  adminAdoptable: () =>
    request<{ adoptable: AdoptableResource[]; adopted: AdoptedResource[] }>("/admin/adoptable", { auth: true, unlock: true }),
  adminAdopt: (input: { coolify_uuid: string; kind: AdoptKind; user_id: string; name?: string }) =>
    request<{ deployment: { id: string; name: string } }>("/admin/adopt", { method: "POST", body: input, auth: true, unlock: true }),
  adminDetachAdopted: (deploymentId: string) =>
    request<{ status: string; id: string }>(`/admin/adopt/${encodeURIComponent(deploymentId)}`, { method: "DELETE", auth: true, unlock: true }),
  adminAccessSummary: (range: AccessRange) =>
    request<AccessSummary>(`/admin/access/summary?range=${range}`, { auth: true, unlock: true }),
  adminAccessProject: (deploymentId: string, range: AccessRange) =>
    request<AccessProjectDetail>(`/admin/access/project/${encodeURIComponent(deploymentId)}?range=${range}`, { auth: true, unlock: true }),
  adminAccessConnections: (range: AccessRange) =>
    request<AccessConnections>(`/admin/access/connections?range=${range}`, { auth: true, unlock: true }),
  adminPm2Hosts: () =>
    request<{ hosts: Pm2Host[] }>("/admin/pm2/hosts", { auth: true, unlock: true }),
  adminPm2Processes: (host: string) =>
    request<{ host: string; processes: Pm2Item[] }>(`/admin/pm2/processes?host=${encodeURIComponent(host)}`, { auth: true, unlock: true }),
  adminPm2Action: (host: string, kind: Pm2Kind, name: string, action: Pm2Action) =>
    request<{ ok: true }>(`/admin/pm2/processes/${encodeURIComponent(name)}/${action}`, { method: "POST", body: { host, kind }, auth: true, unlock: true, reauth: true }),
  adminPm2SetOwner: (host: string, kind: Pm2Kind, name: string, userId: string | null) =>
    request<{ host: string; kind: Pm2Kind; name: string; owner: { id: string } | null }>("/admin/pm2/owner", { method: "PUT", body: { host, kind, name, user_id: userId }, auth: true, unlock: true }),
  adminPm2BulkOwner: (host: string, kind: Pm2Kind, userId: string) =>
    request<{ host: string; kind: Pm2Kind; count: number }>("/admin/pm2/owner/bulk", { method: "POST", body: { host, kind, user_id: userId }, auth: true, unlock: true }),
  myHostServices: () =>
    request<{ hosts: HostServiceHost[] }>("/my/host-services", { auth: true }),
  myHostServiceAction: (host: string, kind: Pm2Kind, name: string, action: Pm2Action) =>
    request<{ ok: true }>("/my/host-services/action", { method: "POST", body: { host, kind, name, action }, auth: true }),
  myHostServiceLogs: (host: string, kind: Pm2Kind, name: string, lines = 200) =>
    request<{ out: string[]; err: string[] }>(`/my/host-services/logs?host=${encodeURIComponent(host)}&kind=${kind}&name=${encodeURIComponent(name)}&lines=${lines}`, { auth: true }),
  adminPm2Logs: (host: string, kind: Pm2Kind, name: string, lines = 200) =>
    request<{ out: string[]; err: string[] }>(`/admin/pm2/processes/${encodeURIComponent(name)}/logs?host=${encodeURIComponent(host)}&kind=${kind}&lines=${lines}`, { auth: true, unlock: true }),

  /** Kullanıcıların giriş denemeleri — başarılı ve başarısız, IP'siyle. */
  adminLogins: (successOnly = false) =>
    request<{ logins: AdminLoginEvent[] }>(
      `/admin/logins${successOnly ? "?success=1" : ""}`,
      { auth: true, unlock: true },
    ),

  /** Giden e-posta kayıt defteri: tür/durum sayıları + başarısız gönderimler (adres yok). */
  adminEmails: () => request<AdminEmailsResponse>("/admin/emails?limit=100", { auth: true, unlock: true }),

  /** Kötüye kullanım sinyalleri (host-api db/173): liste, etiket, çözüm, allowlist. */
  adminActiveCustomers: (days: number, includePaid = false) =>
    request<import("../shared/admin-types").ActiveCustomersResponse>(
      `/admin/active-customers?days=${days}&limit=50${includePaid ? "&includePaid=1" : ""}`,
      { auth: true, unlock: true },
    ),
  adminAbuseSignals: (status: "OPEN" | "RELEASED" | "DISMISSED" = "OPEN") =>
    request<{ status: string; signals: import("../shared/admin-types").AbuseSignal[] }>(
      `/admin/abuse-signals?status=${status}&limit=200`, { auth: true, unlock: true }),

  adminClassifyAbuseSignal: (id: string, classification: string) =>
    request<{ status: string }>(`/admin/abuse-signals/${encodeURIComponent(id)}/classify`,
      { method: "POST", body: { classification }, auth: true, unlock: true }),

  adminResolveAbuseSignal: (id: string, action: "RELEASE" | "DISMISS", allowlist: boolean) =>
    request<{ status: string }>(`/admin/abuse-signals/${encodeURIComponent(id)}/resolve`,
      { method: "POST", body: { action, allowlist }, auth: true, unlock: true }),

  adminAbuseAllowlist: () =>
    request<{ status: string; allowlist: import("../shared/admin-types").AbuseAllowlistEntry[] }>(
      "/admin/abuse-signals/allowlist", { auth: true, unlock: true }),

  adminRemoveAbuseAllowlist: (id: string) =>
    request<{ status: string }>(`/admin/abuse-signals/allowlist/${encodeURIComponent(id)}`,
      { method: "DELETE", auth: true, unlock: true }),

  adminRetryEmail: (id: string) =>
    request<{ outcome: "SENT" | "FAILED" | "SKIPPED_SUPPRESSED" | "NOT_APPLICABLE" }>(
      `/admin/emails/${encodeURIComponent(id)}/retry`,
      { method: "POST", body: {}, auth: true, unlock: true },
    ),

  // --- ortam değişkenleri ---

  cancelBuild: (id: string, buildId: string) =>
    request<{ deployment: ApiDeployment }>(`/deployments/${id}/builds/${buildId}/cancel`, {
      method: "POST", auth: true, unlock: true,
    }),

  builds: (id: string, page = 0) =>
    request<{ builds: ApiBuild[] }>(`/deployments/${id}/builds?skip=${page * 10}&take=10`, {
      auth: true,
      unlock: true,
    }),

  build: (id: string, buildId: string, accountReauthToken?: string) =>
    request<{ build: ApiBuild }>(`/deployments/${id}/builds/${encodeURIComponent(buildId)}`, {
      auth: true,
      unlock: true,
      accountReauthToken,
    }),

  rollbackOptions: (id: string) =>
    request<{ options: ApiRollbackOption[] }>(`/deployments/${id}/rollback-options`, {
      auth: true,
      unlock: true,
    }),

  rollbackBuild: (id: string, buildId: string) =>
    request<{ deployment: ApiDeployment }>(
      `/deployments/${id}/builds/${encodeURIComponent(buildId)}/rollback`,
      { method: "POST", auth: true, unlock: true },
    ),

  deploymentSecurity: (id: string) =>
    request<{ status: "ok"; security: ApiDeploymentSecurity }>(`/deployments/${id}/security`, { auth: true, unlock: true }),

  deploymentCommitStatus: (id: string, refresh = false) => request<ApiCommitStatus>(`/deployments/${id}/commit-status${refresh ? "?refresh=1" : ""}`, {auth:true, unlock:true}),

  repositoryCommits: (id: string) =>
    request<{ commits: ApiRepositoryCommit[] }>(`/deployments/${id}/repository-commits`, {
      auth: true,
      unlock: true,
    }),

  repositoryBranches: (id: string) =>
    request<{ branches: string[] }>(`/deployments/${id}/repository-branches`, {
      auth: true,
      unlock: true,
    }),

  deployRepositoryCommit: (id: string, sha: string) =>
    request<{ deployment: ApiDeployment }>(
      `/deployments/${id}/repository-commits/${encodeURIComponent(sha)}/deploy`,
      { method: "POST", auth: true, unlock: true },
    ),

  envs: (id: string, accountReauthToken: string) =>
    request<{ envs: ApiEnvVar[] }>(`/deployments/${id}/envs`, {
      auth: true,
      unlock: true,
      accountReauthToken,
    }),

  /** `.env` yüklemesi: tek istekte çok değişken. */
  setEnvBulk: (id: string, vars: Array<{ key: string; value: string; buildTime?: boolean }>, accountReauthToken: string) =>
    request<{ saved: number; skipped: Array<{ key: string; reason: string }>; envs: ApiEnvVar[]; applyMode?: "REBUILD" | "RESTART" }>(
      `/deployments/${id}/envs/bulk`,
      { body: { vars }, auth: true, unlock: true, accountReauthToken },
    ),

  setEnv: (id: string, key: string, value: string, accountReauthToken: string, buildTime?: boolean) =>
    request<{ status: string; envs: ApiEnvVar[]; applyMode?: "REBUILD" | "RESTART" }>(`/deployments/${id}/envs`, {
      body: { key, value, buildTime },
      auth: true,
      unlock: true,
      accountReauthToken,
    }),

  applyRuntimeEnv: (id:string) => request<{deployment:ApiDeployment}>(`/deployments/${id}/envs/apply`,{body:{},auth:true,unlock:true}),

  removeEnv: (id: string, envUuid: string, accountReauthToken: string) =>
    request<{ status: string; envs: ApiEnvVar[] }>(`/deployments/${id}/envs/${envUuid}`, {
      method: "DELETE",
      auth: true,
      unlock: true,
      accountReauthToken,
    }),
};

/**
 * E-postaların hangi temada gönderileceği.
 *
 * Panelde seçilen tema okunuyor; "system" seçiliyse tarayıcıya soruluyor.
 * Bilinemezse `undefined` dönüyor ve sunucu `auto` şablonu kullanıyor
 * (açık tema temelli, koyu tema `prefers-color-scheme` ile).
 */
export function currentMailTheme(): "light" | "dark" | undefined {
  if (typeof document === "undefined") return undefined;

  const raw = document.cookie.match(/(?:^|; )deployvera_theme=([^;]*)/)?.[1];
  if (raw === "light" || raw === "dark") return raw;

  // "system" ya da hiç seçilmemiş: tarayıcının o anki tercihi.
  if (typeof window !== "undefined" && window.matchMedia) {
    return window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  }

  return undefined;
}

export function currentMailLanguage(): "tr" | "en" | "zh" | "de" | "fr" {
  if (typeof document === "undefined") return "tr";
  const raw = document.cookie.match(/(?:^|; )deployvera_lang=([^;]*)/)?.[1];
  const value = raw ? decodeURIComponent(raw) : "";
  return value === "en" || value === "zh" || value === "de" || value === "fr" ? value : "tr";
}

export type ApiSecuritySeverity = "CRITICAL" | "HIGH" | "MEDIUM" | "LOW" | "UNKNOWN";
export type ApiSecurityCounts = { critical?: number; high?: number; medium?: number; low?: number; unknown?: number };
export type ApiSecurityFinding = { pkg: string; installed: string; fixed: string; cve: string; severity: ApiSecuritySeverity | string };
export type ApiDeploymentSecurity = {
  latest: {
    image_tag?: string; commit?: string | null; scanned_at: string; scanner?: string; scanner_version?: string;
    counts: ApiSecurityCounts; fixable_count?: number; top_findings?: ApiSecurityFinding[];
    /** Nixpacks derleme tabanı: bulgu/sayı yok, yalnız "platform düzenli güncellenir" notu için. */
    platform_layer?: { managed: boolean; note?: string } | null;
  } | null;
  history?: Array<{ commit?: string | null; scanned_at: string; counts: ApiSecurityCounts }>;
};
