import type { ApiDeployment } from "../../api/client";
type Row = Pick<ApiDeployment, "status" | "created_at" | "last_deployed_at" | "latest_build"> & { last_error?: string | null; quarantined_at?: string | null };

/**
 * Engellenmiş dağıtım kodları (API: abuse-signals/process-signatures.js CONTAINED_ERROR_RE +
 * first-build.js). Bu satırlar Coolify kuyruğunda değildir; "Sırada" / "#1" gösterilmez.
 */
const SECURITY_BLOCK = /^(?:DEPLOYMENT_POLICY_BLOCKED|OPEN_PROXY_TUNNEL|REMOTE_AGENT_COMMAND_EXECUTION|CRYPTO_MINING_WORKLOAD|NETWORK_ATTACK_TOOL|OBFUSCATED_MALICIOUS_PAYLOAD|PROXY_TUNNEL_WORKLOAD|GAMBLING_CASINO_WORKLOAD|PHISHING_FRAUD_KIT|ABUSE_|RUNTIME_[A-Z])/;
/** İlk derlemesi hiç Coolify işine dönüşmemiş QUEUED satır bu süreden sonra beklemede sayılmaz (API: 15 dk). */
export const FIRST_BUILD_STALE_MS = 20 * 60 * 1000;
export type BlockReason = "security" | "quarantine" | "scan" | "notStarted";

/** Yalnız last_error'dan engel nedeni (DeployStatus gibi created_at bilmeyen yerler için). */
export function blockReasonFromError(lastError?: string | null): BlockReason | null {
  const error = String(lastError ?? "");
  if (SECURITY_BLOCK.test(error)) return "security";
  if (/^FIRST_BUILD_NOT_STARTED:DEPLOYMENT_SECURITY_SCAN_UNAVAILABLE/.test(error)) return "scan";
  if (error.startsWith("FIRST_BUILD_NOT_STARTED")) return "notStarted";
  return null;
}

export function attemptBlocked(row: Row, now = Date.now()): BlockReason | null {
  const fromError = blockReasonFromError(row.last_error);
  if (fromError) return fromError;
  if (row.quarantined_at) return "quarantine";
  // API eşitleyicisi henüz çalışmadıysa: yayın geçmişi yok, derleme kaydı yok, uzun süredir QUEUED.
  const created = Date.parse(row.created_at);
  if (row.status === "QUEUED" && !row.latest_build && !row.last_deployed_at && Number.isFinite(created) && now - created > FIRST_BUILD_STALE_MS) return "notStarted";
  return null;
}
export const attemptCancelled = (row: Row) => ["cancelled", "cancelled-by-user"].includes(row.latest_build?.status ?? "");
export const attemptFailed = (row: Row) => ["failed", "error"].includes(row.latest_build?.status ?? "");
export const attemptActive = (row: Row) => !attemptCancelled(row) && !attemptFailed(row) && !attemptBlocked(row) && ["QUEUED", "BUILDING", "STARTING"].includes(row.status);
export const queueTime = (row: Row) => row.latest_build?.finishedAt ?? row.latest_build?.createdAt ?? (attemptCancelled(row) ? null : row.last_deployed_at ?? row.created_at);
const rank = (row: Row) => !attemptActive(row) ? 2 : row.status === "QUEUED" ? 1 : 0;
export function queueRows<T extends Row>(rows: T[]): T[] {
 return [...rows].sort((a,b) => rank(a)-rank(b) || (rank(a) === 1
   ? Date.parse(a.latest_build?.createdAt ?? a.created_at)-Date.parse(b.latest_build?.createdAt ?? b.created_at)
   : Date.parse(queueTime(b) ?? b.created_at)-Date.parse(queueTime(a) ?? a.created_at)));
}

/** Kuyruktaki bir derleme bu süreden uzun aktif kalırsa takılmış sayılır (yönetim çipi sarıya döner). */
export const QUEUE_STUCK_MS = FIRST_BUILD_STALE_MS;
/** Başarısız derleme bu süre boyunca yönetim çipini kırmızı tutar (görülene kadar). */
export const QUEUE_FAILURE_WINDOW_MS = 30 * 60 * 1000;
export type QueueAttention = { active: number; failed: number; stuck: number; tone: "bad" | "warn" | "quiet" } | null;

/**
 * Yönetim üst çubuğundaki kuyruk çipinin durumu. Çalışan derleme yoksa ve yeni (görülmemiş) bir
 * hata da yoksa null: çip hiç çizilmez. `seenAt`: kurucunun kuyruğu en son kapattığı an.
 */
export function queueAttention(rows: Row[], now = Date.now(), seenAt = 0): QueueAttention {
  const active = rows.filter(row => attemptActive(row));
  const stuck = active.filter(row => now - Date.parse(row.latest_build?.createdAt ?? row.created_at) > QUEUE_STUCK_MS).length;
  const failed = rows.filter(row => {
    if (!attemptFailed(row)) return false;
    const at = Date.parse(row.latest_build?.finishedAt ?? row.latest_build?.createdAt ?? "");
    return Number.isFinite(at) && at > seenAt && now - at < QUEUE_FAILURE_WINDOW_MS;
  }).length;
  if (!active.length && !failed) return null;
  return { active: active.length, failed, stuck, tone: failed ? "bad" : stuck ? "warn" : "quiet" };
}
