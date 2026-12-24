/**
 * Internal Workspace "Erişim haritası": saf yardımcılar (API yanıt türleri, bölge adları, akış şeması yerleşimi, biçimleme).
 * React ve ağdan bağımsızdır; birim testleri tests/unit/internal-access-map.test.mjs.
 */

export type AccessRange = "24h" | "7d" | "30d";
export const ACCESS_RANGES: readonly AccessRange[] = ["24h", "7d", "30d"];

export function parseAccessRange(value: string | null | undefined): AccessRange {
  return ACCESS_RANGES.find((range) => range === value) ?? "24h";
}

export type AccessUser = { email: string | null; name: string | null; lastSeenAt: string | null };
export type AccessTotals = {
  requests: number; uniqueIps: number; internalRequests: number; externalRequests: number;
  internalPct: number; externalPct: number; avgDurationMs: number;
};
export type AccessZone = { zone: string; label: string; requests: number; uniqueIps: number };
export type AccessProjectRow = { id: string | null; name: string; kind: string | null; hosts: string[]; requests: number; uniqueIps: number; lastSeen: string | null };
export type AccessIpRow = {
  ip: string; zone: string; label: string; internal: boolean; country: string | null;
  requests: number; lastSeen: string | null; users: AccessUser[];
};
export type AccessFlow = { source: string; zone: string; label: string; country: string | null; projectId: string | null; projectName: string; requests: number };
export type AccessSeriesPoint = { ts: string; requests: number; internal: number; external: number };
export type AccessSummary = {
  range: AccessRange; since: string; bucket: "hour" | "day"; generatedAt: string; geoAvailable: boolean; empty: boolean;
  totals: AccessTotals;
  zones: AccessZone[];
  countries: { code: string; requests: number; uniqueIps: number }[];
  projects: AccessProjectRow[];
  ips: AccessIpRow[];
  statusClasses: { key: string; requests: number }[];
  uaFamilies: { key: string; requests: number }[];
  series: AccessSeriesPoint[];
  flows: AccessFlow[];
};
export type AccessProjectDetail = AccessSummary & {
  project: { id: string; name: string; kind: string | null; status: string | null; hosts: string[] };
  topPaths: { host: string; path: string; requests: number }[];
};
export type AccessRemote = {
  ip: string; zone: string; label: string; internal: boolean; country: string | null; users: AccessUser[];
  samples: number; ports: number[]; firstSeen: string | null; lastSeen: string | null; connectedNow: boolean;
};
export type AccessService = { name: string; kind: "pm2" | "winsvc"; uniqueIps: number; connectedNow: number; remotes: AccessRemote[] };
export type AccessConnections = {
  range: AccessRange; since: string; generatedAt: string; geoAvailable: boolean;
  hosts: { id: string; name: string; services: AccessService[] }[];
};

type Localized = { tr: string; en: string; de: string; fr: string; zh: string };

/** Bilinen bölgeler çevrilir; yapılandırmadan gelen özel bölgeler sunucudaki etiketle gösterilir. */
export const ZONE_LABELS: Record<string, Localized> = {
  lan: { tr: "Şirket LAN", en: "Company LAN", de: "Firmen-LAN", fr: "LAN de l’entreprise", zh: "公司局域网" },
  vpn: { tr: "VPN", en: "VPN", de: "VPN", fr: "VPN", zh: "VPN" },
  internal: { tr: "İç ağ", en: "Internal network", de: "Internes Netz", fr: "Réseau interne", zh: "内部网络" },
  internet: { tr: "İnternet", en: "Internet", de: "Internet", fr: "Internet", zh: "互联网" },
};

export const zoneLabel = (zone: string, fallback: string, pick: (value: Localized) => string): string =>
  ZONE_LABELS[zone] ? pick(ZONE_LABELS[zone]) : fallback;

/** Akış şemasında soldan sağa sıra: önce yerel bölgeler, özel bölgeler, en son internet. */
const ZONE_ORDER = ["lan", "vpn", "internal"];
export const zoneRank = (zone: string): number => {
  const index = ZONE_ORDER.indexOf(zone);
  if (index >= 0) return index;
  return zone === "internet" ? 1000 : 100;
};

export const ZONE_COLORS: Record<string, string> = {
  lan: "#10b981", vpn: "#8b5cf6", internal: "#0ea5e9", internet: "#f59e0b",
};
export const zoneColor = (zone: string): string => ZONE_COLORS[zone] ?? "#a1a1aa";

export const isAccessEmpty = (data: { empty?: boolean; totals?: { requests: number } } | null | undefined): boolean =>
  !data || data.empty === true || !data.totals || data.totals.requests <= 0;

export const formatCount = (value: number, lang: string): string => {
  const locale = lang === "zh" ? "zh-CN" : lang;
  try { return new Intl.NumberFormat(locale).format(Math.round(Number(value) || 0)); } catch { return String(Math.round(Number(value) || 0)); }
};

export const formatPct = (value: number): string => `${(Math.round((Number(value) || 0) * 10) / 10).toString().replace(/\.0$/, "")}%`;

/** ISO ülke kodu -> yerelleştirilmiş ad ("TR" -> "Türkiye"); bilinmiyorsa kodun kendisi. */
export function countryName(code: string | null | undefined, lang: string): string {
  if (!code || !/^[A-Za-z]{2}$/.test(code)) return "";
  try {
    return new Intl.DisplayNames([lang === "zh" ? "zh-CN" : lang], { type: "region" }).of(code.toUpperCase()) ?? code.toUpperCase();
  } catch { return code.toUpperCase(); }
}

/** "olası kullanıcı": en çok iki ad, fazlası "+N". Hiç eşleşme yoksa null. */
export function probableUserText(users: AccessUser[] | null | undefined): string | null {
  const names = (users ?? []).map((user) => user.name?.trim() || user.email?.trim() || "").filter(Boolean);
  if (!names.length) return null;
  return names.length > 2 ? `${names.slice(0, 2).join(", ")} +${names.length - 2}` : names.join(", ");
}

/** Çubuk genişliği yüzdesi (0-100); en büyük değere göre. */
export const barPercent = (value: number, max: number): number => (max > 0 ? Math.max(2, Math.round((value / max) * 100)) : 0);

/** Proje sütunundaki ad; eşleşmeyen istekler "Diğer" altında toplanır (id null). */
export const projectDisplayName = (id: string | null, name: string, other: string): string => (id === null ? other : name);

// ------------------------------------------------------------------ akış şeması (Sankey benzeri) ---

export type FlowNode = { id: string; side: "left" | "right"; label: string; zone: string; value: number; y: number; h: number; color: string; projectId?: string | null };
export type FlowLink = { id: string; source: string; target: string; value: number; width: number; d: string; color: string };
export type FlowLayout = { width: number; height: number; nodeWidth: number; nodes: FlowNode[]; links: FlowLink[] };

export type FlowLayoutOptions = {
  width?: number; maxHeight?: number; nodeWidth?: number; gap?: number; minNode?: number; rowHeight?: number;
  /** Kaynak düğüm etiketi (bölge/ülke çevirisi çağıranda yapılır). */
  sourceLabel: (flow: AccessFlow) => string;
  otherLabel: string;
  maxSources?: number;
};

/**
 * Akışlardan (kaynak bölge/ülke -> proje) düz SVG yerleşimi. Sol: bölgeler (internet için ülke başına bir düğüm, en çok `maxSources`
 * kaynak; fazlası "diğer ülkeler" altında). Sağ: projeler (istek sayısına göre). Çizgi kalınlığı = istek sayısı (tek ölçek).
 */
export function layoutFlows(flows: AccessFlow[], options: FlowLayoutOptions): FlowLayout {
  const width = options.width ?? 720;
  const nodeWidth = options.nodeWidth ?? 14;
  const gap = options.gap ?? 10;
  const minNode = options.minNode ?? 14;
  const maxSources = options.maxSources ?? 12;
  const usable = (flows ?? []).filter((flow) => Number(flow.requests) > 0);
  if (!usable.length) return { width, height: 0, nodeWidth, nodes: [], links: [] };

  // Kaynak düğümleri: toplamlar; en çok maxSources, kalan internet ülkeleri tek düğüme.
  type Source = { id: string; zone: string; label: string; value: number; order: number };
  const sources = new Map<string, Source>();
  for (const flow of usable) {
    const existing = sources.get(flow.source);
    if (existing) existing.value += flow.requests;
    else sources.set(flow.source, { id: flow.source, zone: flow.zone, label: options.sourceLabel(flow), value: flow.requests, order: zoneRank(flow.zone) });
  }
  let sourceList = [...sources.values()].sort((a, b) => a.order - b.order || b.value - a.value);
  const remap = new Map<string, string>();
  if (sourceList.length > maxSources) {
    const keep = new Set([...sourceList].sort((a, b) => b.value - a.value).slice(0, maxSources - 1).map((s) => s.id));
    const folded: Source = { id: "internet:other", zone: "internet", label: options.otherLabel, value: 0, order: zoneRank("internet") };
    for (const source of sourceList) if (!keep.has(source.id)) { folded.value += source.value; remap.set(source.id, folded.id); }
    sourceList = [...sourceList.filter((s) => keep.has(s.id)), folded].sort((a, b) => a.order - b.order || b.value - a.value);
  }

  const targets = new Map<string, { id: string; projectId: string | null; label: string; value: number }>();
  for (const flow of usable) {
    const id = `p:${flow.projectId ?? "other"}`;
    const existing = targets.get(id);
    if (existing) existing.value += flow.requests;
    else targets.set(id, { id, projectId: flow.projectId, label: flow.projectId === null ? options.otherLabel : flow.projectName, value: flow.requests });
  }
  const targetList = [...targets.values()].sort((a, b) => b.value - a.value);

  const total = usable.reduce((sum, flow) => sum + flow.requests, 0);
  const rows = Math.max(sourceList.length, targetList.length);
  const height = Math.min(options.maxHeight ?? 520, Math.max(160, rows * (options.rowHeight ?? 34) + gap * 2));
  const fit = (count: number) => Math.max(1, height - gap * Math.max(0, count - 1));
  const scale = Math.min(fit(sourceList.length), fit(targetList.length)) / total;

  const place = <T extends { value: number }>(list: T[]) => {
    let y = 0;
    return list.map((item) => {
      const h = Math.max(minNode, item.value * scale);
      const placed = { item, y, h };
      y += h + gap;
      return placed;
    });
  };
  const leftPlaced = place(sourceList);
  const rightPlaced = place(targetList);
  const layoutHeight = Math.max(
    leftPlaced.length ? leftPlaced.at(-1)!.y + leftPlaced.at(-1)!.h : 0,
    rightPlaced.length ? rightPlaced.at(-1)!.y + rightPlaced.at(-1)!.h : 0,
  );

  const nodes: FlowNode[] = [
    ...leftPlaced.map(({ item, y, h }) => ({ id: item.id, side: "left" as const, label: item.label, zone: item.zone, value: item.value, y, h, color: zoneColor(item.zone) })),
    ...rightPlaced.map(({ item, y, h }) => ({ id: item.id, side: "right" as const, label: item.label, zone: "project", value: item.value, y, h, color: "#6366f1", projectId: item.projectId })),
  ];
  const byId = new Map(nodes.map((node) => [node.id, node]));
  const leftOffset = new Map<string, number>();
  const rightOffset = new Map<string, number>();

  // Bağlantılar: kaynak sırasına göre, her düğümün içinde ofset ilerletilir.
  const order = [...usable].sort((a, b) => {
    const sa = byId.get(remap.get(a.source) ?? a.source); const sb = byId.get(remap.get(b.source) ?? b.source);
    return (sa?.y ?? 0) - (sb?.y ?? 0) || b.requests - a.requests;
  });
  const merged = new Map<string, { source: string; target: string; value: number }>();
  for (const flow of order) {
    const source = remap.get(flow.source) ?? flow.source;
    const target = `p:${flow.projectId ?? "other"}`;
    const key = `${source}→${target}`;
    const link = merged.get(key);
    if (link) link.value += flow.requests; else merged.set(key, { source, target, value: flow.requests });
  }
  const x0 = nodeWidth;
  const x1 = width - nodeWidth;
  const links: FlowLink[] = [];
  const sortedLinks = [...merged.values()].sort((a, b) => (byId.get(a.target)?.y ?? 0) - (byId.get(b.target)?.y ?? 0) || b.value - a.value);
  // Sağ ofsetler hedef sırasına, sol ofsetler kaynak sırasına göre atanır.
  const rightSlots = new Map<string, number>();
  for (const link of sortedLinks) { rightSlots.set(`${link.source}→${link.target}`, rightOffset.get(link.target) ?? 0); rightOffset.set(link.target, (rightOffset.get(link.target) ?? 0) + link.value * scale); }
  const leftSorted = [...merged.values()].sort((a, b) => (byId.get(a.source)?.y ?? 0) - (byId.get(b.source)?.y ?? 0) || (byId.get(a.target)?.y ?? 0) - (byId.get(b.target)?.y ?? 0));
  for (const link of leftSorted) {
    const from = byId.get(link.source); const to = byId.get(link.target);
    if (!from || !to) continue;
    const thickness = Math.max(1, link.value * scale);
    const fromOffset = leftOffset.get(link.source) ?? 0;
    leftOffset.set(link.source, fromOffset + link.value * scale);
    const toOffset = rightSlots.get(`${link.source}→${link.target}`) ?? 0;
    const y0 = from.y + fromOffset + thickness / 2;
    const y1 = to.y + toOffset + thickness / 2;
    const mid = (x0 + x1) / 2;
    links.push({
      id: `${link.source}→${link.target}`, source: link.source, target: link.target, value: link.value, width: thickness,
      d: `M${x0},${y0.toFixed(1)} C${mid},${y0.toFixed(1)} ${mid},${y1.toFixed(1)} ${x1},${y1.toFixed(1)}`, color: from.color,
    });
  }
  return { width, height: Math.ceil(layoutHeight), nodeWidth, nodes, links };
}
