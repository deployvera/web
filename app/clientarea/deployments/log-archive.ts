// Kalıcı log arşivinin saf yardımcıları (API GET /deployments/:id/log-archive).

export type ArchiveContainer = { name: string; commit: string | null; first: string | null; last: string | null };
export type ArchiveDay = { day: string; containers: ArchiveContainer[] };
export type ArchiveLine = { container: string; time: string; stream: string; text: string };

/** Sunucu bu süreden eski günleri uzak yedekten indirir; yanıt saniyeler sürebilir. */
const LOCAL_DAYS = 14;

export function isRemoteDay(day: string, now = Date.now()) {
  return day < new Date(now - LOCAL_DAYS * 86_400_000).toISOString().slice(0, 10);
}

/** RFC 3339 zamanından UTC saat. Günler de UTC olduğu için yerel saate çevrilmez. */
export const utcClock = (time: string | null) => /T(\d\d:\d\d:\d\d)/.exec(time ?? "")?.[1] ?? "--:--:--";

export const versionName = (container: string, containers: ArchiveContainer[]) =>
  containers.find((c) => c.name === container)?.commit?.slice(0, 7) ?? container;

/** Satırları tek metne çevirir; konteyner her değiştiğinde araya sürüm çizgisi koyar. */
export function archiveText(lines: ArchiveLine[], containers: ArchiveContainer[], only = "") {
  const out: string[] = [];
  let current: string | null = null;
  for (const line of lines) {
    if (only && line.container !== only) continue;
    if (line.container !== current) {
      current = line.container;
      // Sıfırlama kodu: önceki sürümde kapanmamış renk sonrakine taşmasın.
      out.push(`\u001B[0m──── ${versionName(current, containers)} ────`);
    }
    out.push(`${utcClock(line.time)}  ${line.text.replace(/[\r\n]+$/, "")}`);
  }
  return out.join("\n");
}
