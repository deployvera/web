import type { CustomerResourceReport, ResourceUsagePoint } from "../api/client";

type Metric = "CPU" | "RAM";
export function sustainedResourceAlerts(report: CustomerResourceReport | undefined | null, now = Date.now()) {
  if (!report || report.stale || report.intervalMinutes !== 1) return [];
  const latest = Date.parse(report.latestAt ?? "");
  if (!Number.isFinite(latest) || latest > now + 15_000 || now - latest > 180_000) return [];

  const alerts: Array<{ id: string; label: string | null; metrics: Metric[] }> = [];
  for (const service of report.services.filter(s => s.status === "ACTIVE")) {
    const byTime = new Map<number, { cpu: number; ram: number }>();
    for (const resource of report.resources.filter(r => r.serviceId === service.id)) {
      const points = new Map<number, ResourceUsagePoint>();
      for (const point of [...resource.timeline, resource.current]) {
        const at = Date.parse(point.at ?? "");
        if (at >= latest - 5 * 60_000 && at <= latest) points.set(at, point);
      }
      for (const [at, point] of points) {
        const totals = byTime.get(at) ?? { cpu: 0, ram: 0 };
        totals.cpu += point.cpuPercent ?? 0;
        totals.ram += point.memoryMb ?? 0;
        byTime.set(at, totals);
      }
    }
    const samples = [...byTime].sort(([a], [b]) => a - b).slice(-5);
    if (samples.length !== 5 || samples.at(-1)?.[0] !== latest ||
        samples.slice(1).some(([at], i) => at - samples[i][0] < 35_000 || at - samples[i][0] > 95_000)) continue;
    const metrics: Metric[] = [];
    if (report.cpuCount && service.cpuLimit && samples.every(([, point]) =>
      point.cpu * report.cpuCount! / 100 >= service.cpuLimit! * 0.85)) metrics.push("CPU");
    if (service.memoryLimitMb && samples.every(([, point]) =>
      point.ram >= service.memoryLimitMb! * 0.85)) metrics.push("RAM");
    if (metrics.length) alerts.push({ id: service.id, label: service.label, metrics });
  }
  return alerts;
}
