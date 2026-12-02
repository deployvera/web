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
