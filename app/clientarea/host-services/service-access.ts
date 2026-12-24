// "Sunucu servislerim" sayfasında yalnız yöneticiye görünen erişim bilgisi: saf yardımcılar.
// Veri: GET /admin/access/connections (servislere gelen TCP bağlantı örnekleri, 30 gün saklama).
import type { AccessConnections, AccessFlow, AccessRemote } from "../../shared/access-map";

export type ServiceAccess = { uniqueIps: number; connectedNow: number; remotes: AccessRemote[] };

export const accessKey = (hostId: string, kind: string, name: string) => `${hostId}:${kind}:${name}`;

/** host+tür+ad → bağlantı özeti. */
export function indexConnections(data: AccessConnections | null | undefined): Map<string, ServiceAccess> {
  const index = new Map<string, ServiceAccess>();
  for (const host of data?.hosts ?? []) {
    for (const service of host.services) {
      index.set(accessKey(host.id, service.kind, service.name), { uniqueIps: service.uniqueIps, connectedNow: service.connectedNow, remotes: service.remotes });
    }
  }
  return index;
}

/** Birden çok sürecin (blue/green) bağlantılarını IP bazında birleştirir: örnek sayısı toplanır, en yeni görülme korunur. */
export function mergeAccess(parts: (ServiceAccess | undefined)[]): ServiceAccess | null {
  const present = parts.filter((part): part is ServiceAccess => Boolean(part));
  if (!present.length) return null;
  const byIp = new Map<string, AccessRemote>();
  for (const part of present) {
    for (const remote of part.remotes) {
      const seen = byIp.get(remote.ip);
      if (!seen) { byIp.set(remote.ip, { ...remote, ports: [...remote.ports] }); continue; }
      seen.samples += remote.samples;
      seen.ports = [...new Set([...seen.ports, ...remote.ports])].sort((a, b) => a - b);
      seen.connectedNow = seen.connectedNow || remote.connectedNow;
      if (remote.firstSeen && (!seen.firstSeen || remote.firstSeen < seen.firstSeen)) seen.firstSeen = remote.firstSeen;
      if (remote.lastSeen && (!seen.lastSeen || remote.lastSeen > seen.lastSeen)) seen.lastSeen = remote.lastSeen;
      if (!seen.users.length && remote.users.length) seen.users = remote.users;
    }
  }
  const remotes = [...byIp.values()].sort((a, b) => (b.lastSeen ?? "").localeCompare(a.lastSeen ?? ""));
  return { uniqueIps: remotes.length, connectedNow: remotes.filter((remote) => remote.connectedNow).length, remotes };
}

/**
 * Harita akışları: kaynak = ağ bölgesi (internet için ülke), hedef = servis; değer = farklı IP sayısı.
 * Yalnız sayfada görünen servisler (visible anahtarları) çizilir.
 */
export function serviceFlows(data: AccessConnections | null | undefined, visible: Map<string, string>): AccessFlow[] {
  const flows = new Map<string, AccessFlow>();
  for (const host of data?.hosts ?? []) {
    for (const service of host.services) {
      const target = visible.get(accessKey(host.id, service.kind, service.name));
      if (!target) continue;
      for (const remote of service.remotes) {
        const source = remote.zone === "internet" ? `internet:${remote.country ?? "?"}` : `zone:${remote.zone}`;
        const id = `${source}->${target}`;
        const flow = flows.get(id) ?? { source, zone: remote.zone, label: remote.label, country: remote.zone === "internet" ? remote.country : null, projectId: null, projectName: target, requests: 0 };
        flow.requests += 1;
        flows.set(id, flow);
      }
    }
  }
  return [...flows.values()].sort((a, b) => b.requests - a.requests);
}
