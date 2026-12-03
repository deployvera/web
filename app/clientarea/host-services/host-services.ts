import type { HostServiceItem, Pm2Action, Pm2Kind } from "../../api/client";

/** "Sunucu servislerim" (Internal Workspace): saf yardımcılar ve metinler. */

type Localized = { tr: string; en: string; de: string; fr: string; zh: string };

export const HOST_SERVICES_PATH = "/clientarea/host-services";
export const HOST_SERVICES_TITLE: Localized = { tr: "Sunucu servislerim", en: "My server services", de: "Meine Server-Dienste", fr: "Mes services serveur", zh: "我的服务器服务" };

/** Kenar çubuğu girdisi: yalnız Internal kurulumunda eklenir (clientarea-layout). */
export const HOST_SERVICES_NAV_ITEM = { to: HOST_SERVICES_PATH, copy: HOST_SERVICES_TITLE, end: false } as const;

export const hostServiceKey = (hostId: string, item: Pick<HostServiceItem, "kind" | "name">): string => `${hostId}:${item.kind}:${item.name}`;

export const isRunningStatus = (status: string): boolean => status === "online" || status === "Running";

export type StatusTone = "ok" | "bad" | "unknown" | "neutral";

export function statusTone(status: string): StatusTone {
  if (isRunningStatus(status)) return "ok";
  if (status === "errored") return "bad";
  if (status === "unknown") return "unknown";
  return "neutral";
}

/** Eylemler: pm2 → restart, reload, stop|start; Windows servisi → restart, stop|start. Durum bilinmiyorsa eylem sunulmaz. */
export function availableActions(item: Pick<HostServiceItem, "kind" | "status">): Pm2Action[] {
  if (item.status === "unknown") return [];
  const toggle: Pm2Action = isRunningStatus(item.status) ? "stop" : "start";
  return item.kind === "winsvc" ? ["restart", toggle] : ["restart", "reload", toggle];
}

/** Kesintiye yol açan eylemler onay ister. */
export const needsConfirm = (action: Pm2Action): boolean => action === "restart" || action === "stop";

export const KIND_LABELS: Record<Pm2Kind, Localized> = {
  pm2: { tr: "PM2", en: "PM2", de: "PM2", fr: "PM2", zh: "PM2" },
  winsvc: { tr: "Windows servisi", en: "Windows service", de: "Windows-Dienst", fr: "Service Windows", zh: "Windows 服务" },
};

export const STATUS_UNKNOWN_LABEL: Localized = { tr: "bilinmiyor", en: "unknown", de: "unbekannt", fr: "inconnu", zh: "未知" };

export const logsLabel = (kind: Pm2Kind, labels: { logs: Localized; events: Localized }): Localized => (kind === "winsvc" ? labels.events : labels.logs);

/** Makineye göre gruplanmış liste boşsa (hiç öğe atanmamış) true. */
export const hasNoItems = (hosts: { items: unknown[] }[]): boolean => hosts.every((host) => host.items.length === 0);

/** Dağıtım kartlarıyla aynı durum rozeti: renk tonu ve 5 dilde etiket. */
export const STATUS_PILL: Record<StatusTone, { tone: string; label: Localized }> = {
  ok: { tone: "green", label: { tr: "Çalışıyor", en: "Running", de: "Läuft", fr: "En marche", zh: "运行中" } },
  bad: { tone: "red", label: { tr: "Hatalı", en: "Errored", de: "Fehler", fr: "En erreur", zh: "出错" } },
  unknown: { tone: "amber", label: STATUS_UNKNOWN_LABEL },
  neutral: { tone: "neutral", label: { tr: "Durdu", en: "Stopped", de: "Gestoppt", fr: "Arrêté", zh: "已停止" } },
};

/** Mavi/yeşil grubun tek kart durumu: biri çalışıyorsa çalışıyor, hepsi bilinmiyorsa bilinmiyor; yoksa hatalı > durdu. */
export function groupTone(statuses: string[]): StatusTone {
  const tones = statuses.map(statusTone);
  if (tones.includes("ok")) return "ok";
  if (tones.length && tones.every((tone) => tone === "unknown")) return "unknown";
  if (tones.includes("bad")) return "bad";
  return "neutral";
}

/** Kart değerleri: boş değer "—"; bellek MB/GB, çalışma süresi en büyük iki birim. */
export function formatMemory(bytes: number | null | undefined): string {
  if (typeof bytes !== "number" || !Number.isFinite(bytes) || bytes < 0) return "—";
  const mb = bytes / 1024 / 1024;
  return mb >= 1024 ? `${(mb / 1024).toFixed(1)} GB` : `${Math.round(mb)} MB`;
}

export function formatCpu(cpu: number | null | undefined): string {
  return typeof cpu === "number" && Number.isFinite(cpu) && cpu >= 0 ? `${Math.round(cpu * 10) / 10}%` : "—";
}

export type UptimeUnits = { d: string; h: string; m: string };
export const UPTIME_UNITS: Record<keyof Localized, UptimeUnits> = {
  tr: { d: "g", h: "sa", m: "dk" }, en: { d: "d", h: "h", m: "m" }, de: { d: "T", h: "Std", m: "Min" }, fr: { d: "j", h: "h", m: "min" }, zh: { d: "天", h: "小时", m: "分" },
};

export function formatUptime(ms: number | null | undefined, units: UptimeUnits = UPTIME_UNITS.tr): string {
  if (typeof ms !== "number" || !Number.isFinite(ms) || ms <= 0) return "—";
  const minutes = Math.floor(ms / 60_000);
  const days = Math.floor(minutes / 1440);
  const hours = Math.floor((minutes % 1440) / 60);
  const mins = minutes % 60;
  if (days > 0) return `${days}${units.d} ${hours}${units.h}`;
  if (hours > 0) return `${hours}${units.h} ${mins}${units.m}`;
  return `${Math.max(mins, 1)}${units.m}`;
}
