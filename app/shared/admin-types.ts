/** API istemcisinin yönetim uçlarında kullandığı yanıt türleri; app/admin olmadan da derlensin diye burada. */

export type McpApprovalAction = "redeploy_deployment" | "restart_deployment" | "cancel_build" | "reply_ticket" | "send_upgrade_offer" | "send_error_tracking_announcement";

export type AdminMcpApproval = {
  id: string;
  action: string;
  targetId: string;
  payload: { message?: string; build_id?: string; user_ids?: string[]; code?: string; display?: unknown };
  summary: string;
  status: string;
  createdAt?: string;
  expiresAt?: string;
  decidedAt?: string | null;
};

export type GrowthBand = "good" | "mid" | "weak" | "insufficient" | null;

export type FunnelKey = "realVisitors" | "signups" | "quality" | "activated" | "limitOrDomain" | "paid";

export type GrowthReport = {
  days: number;
  generatedAt: string;
  visitors: {
    rawUniqueIps: number; estimatedRealIps: number; excludedIps: number; linkedIps: number;
    rawUnknownCountryIps: number; realUnknownCountryIps: number; rawRequests: number; botRequests: number;
    signals: Array<{ code: string; ips: number }>;
  };
  signups: {
    total: number; verified: number; quality: number; flagged: number;
    reasons: Array<{ code: string; users: number }>;
    topFlaggedDomains: Array<{ domain: string; users: number }>;
  };
  conversion: { rawPct: number | null; realPct: number | null; qualityPct: number | null };
  funnel: Array<{ key: FunnelKey; count: number; baseKey: FunnelKey | null; ratePct: number | null; band: GrowthBand; benchmark: string | null }>;
  channels: Array<{ channel: string; signups: number; quality: number; activated: number; paid: number }>;
  definitions: { minBase: number };
};

export type MeasurementStatus = {
  enabled: boolean;
  policyUpdatedOn: string | null;
  policyVersion: string;
  accountConsentCurrent: number;
  accountConsentNeedsRenewal: number;
  accountsWithAnyChoice: number;
  lastEventAt: string | null;
  events: number;
  sessions: number;
};

export type VeyraPlatformToken = {
  id: string;
  name: string;
  prefix: string;
  createdAt: string | null;
  expiresAt: string | null;
  lastUsedAt: string | null;
  revokedAt: string | null;
};

export type VeyraAdminStatus = { enabled: boolean; tokens: VeyraPlatformToken[] };

export type ActiveCustomer = {
  userId: string;
  name: string | null;
  email: string;
  countryCode: string | null;
  planId: string | null;
  signedUpAt: string;
  lastSeenAt: string | null;
  liveDeployments: number;
  failedDeployments: number;
  recentBuilds: number;
  appQuota: number;
  appsUsed: number;
  hasCustomDomain: boolean;
  limitPressure: "NONE" | "NEAR" | "LIMIT";
  openTickets: number;
  isPaid: boolean;
  projectNames: string[];
  score: number;
  resource: { memoryMb: number | null; cpuPercent: number | null; memoryRatio: number | null; warn: boolean } | null;
};

export type ActiveCustomersResponse = {
  status: "ok";
  days: number;
  customers: ActiveCustomer[];
  offer: { discountCode: string | null };
};

export type AbuseLevel = "block" | "quarantine" | "warn";

export type AbuseClassification = "MALICIOUS_SUSPECTED" | "COMPROMISE_SUSPECTED" | "UNDETERMINED";

export type AbuseStatus = "OPEN" | "RELEASED" | "DISMISSED";

export type AbuseSignal = {
  id: string;
  kind: string;
  rule_code: string;
  level: AbuseLevel;
  weight: number;
  classification: AbuseClassification;
  action_taken: string;
  status: AbuseStatus;
  user_id: string | null;
  deployment_id: string | null;
  deployment_name: string | null;
  created_at: string;
  resolved_at: string | null;
};

export type AbuseAllowlistEntry = {
  id: string;
  rule_code: string;
  user_id: string | null;
  deployment_id: string | null;
  reason: string | null;
  created_at: string;
};
