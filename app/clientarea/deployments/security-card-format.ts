export type SeverityTone = "danger" | "warning" | "muted";
export type Finding = { pkg: string; installed: string; fixed: string; cve: string; severity: string };

const RANK: Record<string, number> = { CRITICAL: 0, HIGH: 1, MEDIUM: 2, LOW: 3, UNKNOWN: 4 };

export function severityTone(level: string): SeverityTone {
  const key = level.toLowerCase();
  if (key === "critical" || key === "high") return "danger";
  if (key === "medium") return "warning";
  return "muted";
}

export function severityRank(level: string): number {
  return RANK[level.toUpperCase()] ?? RANK.UNKNOWN;
}

/** Yalnızca düzeltmesi olan bulgular, önem sırasına göre (kararlı), en fazla `limit` adet. */
export function fixableFindings(findings: Finding[] | null | undefined, limit = 5): Finding[] {
  return (findings ?? [])
    .map((finding, index) => ({ finding, index }))
    .filter(({ finding }) => Boolean(finding.fixed))
    .sort((a, b) => severityRank(a.finding.severity) - severityRank(b.finding.severity) || a.index - b.index)
    .slice(0, limit)
    .map(({ finding }) => finding);
}

export function shortCommit(commit: string | null | undefined): string {
  return (commit ?? "").slice(0, 7) || "-";
}

const CVE_PATTERN = /^CVE-\d{4}-\d{4,}$/i;
/** Yalnızca geçerli CVE kimliği için NVD bağlantısı döner. */
export function nvdUrl(cve: string): string | null {
  return CVE_PATTERN.test(cve) ? `https://nvd.nist.gov/vuln/detail/${cve.toUpperCase()}` : null;
}

/** Platform katmanı satırı yalnız API `platform_layer.managed` dediğinde gösterilir (Nixpacks); CVE/sayı içermez. */
export function showPlatformLayerNote(latest: { platform_layer?: { managed?: boolean } | null } | null | undefined): boolean {
  return latest?.platform_layer?.managed === true;
}
