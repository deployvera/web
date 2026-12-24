import type { Pm2Item, Pm2Owner } from "../api/client";

/**
 * Blue/green dağıtımda aynı servis iki süreç olarak (ör. `api-blue`, `api-green`) çalışır.
 * PM2 sayfası bunları tek satırda gösterir; bu modül saf gruplama yardımcılarıdır.
 */

export type DeployColor = "blue" | "green";
type Groupable = { name: string; kind?: string | null };
export type ColorMember<T> = { item: T; color: DeployColor | null };
export type ColorGroup<T> = { key: string; kind: "pm2" | "winsvc"; baseName: string; members: ColorMember<T>[] };
export type Pm2Member = ColorMember<Pm2Item>;
export type Pm2Group = ColorGroup<Pm2Item>;

const COLOR_SUFFIX = /^(.+?)[-_.](blue|green)$/i;

const kindOf = (item: Groupable): "pm2" | "winsvc" => (item.kind === "winsvc" ? "winsvc" : "pm2");

/** Ad sonundaki -blue/-green (veya _ .) ekini ayırır; ek yoksa color null döner. */
export function splitColor(name: string): { baseName: string; color: DeployColor | null } {
  const match = COLOR_SUFFIX.exec(name);
  if (!match) return { baseName: name, color: null };
  return { baseName: match[1], color: match[2].toLowerCase() as DeployColor };
}

/**
 * Aynı tür ve aynı taban addaki blue/green öğelerini tek grupta toplar. Sahada yaygın biçim: blue
 * süreç eksiz adla (`api_user`), green süreç ekle (`api_user_green`) çalışır; eksiz ad, aynı tabanda
 * renkli bir eşi varsa ve açık bir `-blue` üyesi yoksa blue sayılır.
 * Eşi olmayan öğe kendi adıyla tek kalır; grup sırası ilk üyenin listedeki yerini korur.
 */
export function groupBlueGreen<T extends Groupable>(items: T[]): ColorGroup<T>[] {
  const parsed = items.map((item) => ({ item, kind: kindOf(item), ...splitColor(item.name) }));
  const idOf = (kind: string, base: string) => `${kind}:${base.toLowerCase()}`;
  const colored = new Map<string, Set<DeployColor>>();
  for (const entry of parsed) {
    if (!entry.color) continue;
    const id = idOf(entry.kind, entry.baseName);
    colored.set(id, (colored.get(id) ?? new Set()).add(entry.color));
  }
  // Eksiz ad, renkli eşi varsa ve açık blue üyesi yoksa blue olur.
  const resolved = parsed.map((entry) => {
    if (entry.color) return entry;
    const colors = colored.get(idOf(entry.kind, entry.item.name));
    return colors && !colors.has("blue") ? { ...entry, baseName: entry.item.name, color: "blue" as DeployColor } : entry;
  });
  const counts = new Map<string, number>();
  for (const entry of resolved) {
    if (!entry.color) continue;
    const id = idOf(entry.kind, entry.baseName);
    counts.set(id, (counts.get(id) ?? 0) + 1);
  }
  const groups: ColorGroup<T>[] = [];
  const byId = new Map<string, ColorGroup<T>>();
  for (const entry of resolved) {
    const id = idOf(entry.kind, entry.baseName);
    if (entry.color && (counts.get(id) ?? 0) > 1) {
      const existing = byId.get(id);
      if (existing) {
        existing.members.push({ item: entry.item, color: entry.color });
        continue;
      }
      const group: ColorGroup<T> = { key: `group:${id}`, kind: entry.kind, baseName: entry.baseName, members: [{ item: entry.item, color: entry.color }] };
      byId.set(id, group);
      groups.push(group);
    } else {
      groups.push({ key: `${entry.kind}:${entry.item.name}`, kind: entry.kind, baseName: entry.item.name, members: [{ item: entry.item, color: null }] });
    }
  }
  for (const group of groups) {
    if (group.members.length > 1) group.members.sort((a, b) => (a.color === b.color ? 0 : a.color === "blue" ? -1 : 1));
  }
  return groups;
}

/** Çalışan ilk üye; hiçbiri çalışmıyorsa ilk üye. CPU/RAM ve süre bu üyeden okunur. */
export function primaryMember<T>(group: ColorGroup<T>, isRunning: (item: T) => boolean): ColorMember<T> {
  return group.members.find((member) => isRunning(member.item)) ?? group.members[0];
}

/** Grubun ortak sahibi: tüm üyelerde aynıysa onun id'si, değilse "" (karışık/boş). */
export function groupOwnerValue(group: Pm2Group): string {
  const ids = group.members.map((member) => (member.item.owner as Pm2Owner | null | undefined)?.id ?? "");
  return ids.every((id) => id === ids[0]) ? ids[0] : "";
}

/** Sahipler üyeler arasında farklı mı (seçicide "karışık" ipucu için). */
export const groupOwnersDiffer = (group: Pm2Group): boolean =>
  new Set(group.members.map((member) => member.item.owner?.id ?? "")).size > 1;

/** Seçicide gösterilecek bilinen sahip (ilk üyede olan); listede yoksa seçeneğe eklenir. */
export const groupOwner = (group: Pm2Group): Pm2Owner | null =>
  group.members.find((member) => member.item.owner)?.item.owner ?? null;
