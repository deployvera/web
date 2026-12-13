import type { ApiDatabaseBackup, ApiDatabaseBackups, ApiDatabaseBackupState } from "../../api/client";

/** Yedeklenebilir motorlar (Redis'in yedeği yoktur ve panel bunu açıkça söyler). */
export const BACKED_UP_ENGINES = ["POSTGRESQL", "MYSQL", "MONGODB"];

export type StoredWhere = "both" | "server" | "offsite" | "none" | "unknown";

/** Yedeğin nerede durduğu: yalnız API'nin bildirdiği alanlardan; bildirmediyse "unknown" (uydurma yok). */
export function storedWhere(item: Pick<ApiDatabaseBackup, "onServer" | "offsite">): StoredWhere {
  if (item.onServer === undefined && item.offsite === undefined) return "unknown";
  if (item.onServer && item.offsite) return "both";
  if (item.onServer) return "server";
  if (item.offsite) return "offsite";
  return "none";
}

export function formatBytes(value: number | null | undefined): string {
  if (value == null || !Number.isFinite(value) || value < 0) return "—";
  if (value < 1024) return `${value} B`;
  if (value < 1048576) return `${(value / 1024).toFixed(1)} KB`;
  if (value < 1073741824) return `${(value / 1048576).toFixed(1)} MB`;
  return `${(value / 1073741824).toFixed(2)} GB`;
}

/** Üst bandın durumu. Eski API (yeni alanlar yok) ve okuma hatası ayrı ele alınır. */
export type BannerState = ApiDatabaseBackupState | "legacy";
export function bannerState(data: ApiDatabaseBackups | undefined): BannerState | null {
  if (!data) return null;
  if (data.supported === false) return null;
  return data.state ?? "legacy";
}

/** Liste: yeni API `backups`, eski API yalnız `executions` (geri yükleme düğmesi olmadan) döner. */
export function backupRows(data: ApiDatabaseBackups | undefined): ApiDatabaseBackup[] {
  if (!data) return [];
  if (Array.isArray(data.backups)) return data.backups;
  // Eski API: konum ve geri yüklenebilirlik bilinmez; uydurmayız (onServer/offsite tanımsız, düğme yok).
  const executions = Array.isArray(data.executions) ? data.executions : [];
  return executions.map((item) => ({ id: item.id, status: item.status, createdAt: item.createdAt ?? null, sizeBytes: item.sizeBytes ?? null, restorable: false }));
}

/** Geri yükleme hatası → metin anahtarı (panel kopyasındaki `restoreErrors`). */
export type RestoreErrorKind = "snapshot" | "evict" | "running" | "notRestorable" | "notRunning" | "generic";
export function restoreErrorKind(code: string | undefined): RestoreErrorKind {
  switch (code) {
    case "PRE_RESTORE_SNAPSHOT_FAILED":
    case "PRE_RESTORE_SNAPSHOT_TIMEOUT": return "snapshot";
    case "PRE_RESTORE_SNAPSHOT_WOULD_EVICT": return "evict";
    case "RESTORE_IN_PROGRESS": return "running";
    case "BACKUP_NOT_RESTORABLE":
    case "BACKUP_NOT_FOUND": return "notRestorable";
    case "DATABASE_NOT_RUNNING": return "notRunning";
    default: return "generic";
  }
}

/** Güvenlik anlık görüntüsü hatasından sonra müşteri "anlık görüntüsüz geri yükle"yi bilerek seçebilir. */
export const canSkipSnapshot = (kind: RestoreErrorKind) => kind === "snapshot" || kind === "evict";

/** Geri yükleme onayı: veritabanı adı birebir yazılmalı. */
export const restoreConfirmed = (typed: string, name: string | undefined) => Boolean(name) && typed === name;

/** Kartta görünen yedek rozeti: zamanlama varsayılan açık; sorun varsa kırmızı. Bilinmeyen durumda rozet yok. */
export type BackupBadge = { tone: "success" | "warning" | "danger"; label: "on" | "settingUp" | "problem" };
export function backupBadge(banner: BannerState | null): BackupBadge | null {
  if (banner === "ok" || banner === "pending") return { tone: "success", label: "on" };
  if (banner === "not_configured") return { tone: "warning", label: "settingUp" };
  if (banner === "stale" || banner === "failing") return { tone: "danger", label: "problem" };
  return null;
}
