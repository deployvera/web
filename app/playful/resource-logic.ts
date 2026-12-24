/** Kaynak kaydırıcısının saf mantığı: DOM/React bilmez, birim testle doğrulanır. */
import type { ApiPlan } from "../api/client";

export type SizedPlan = ApiPlan & { cpu_limit: string; memory_mb: number };

/** Yalnızca sipariş verilebilir (aktif) ve CPU/RAM değeri olan paketler. */
export function sizedPlans(plans: readonly ApiPlan[]): SizedPlan[] {
  return plans.filter((plan): plan is SizedPlan => plan.active && Number(plan.cpu_limit) > 0 && (plan.memory_mb ?? 0) > 0);
}

export type ResourceSteps = {
  /** Katalogdaki benzersiz vCPU değerleri, artan sırada. */
  cpu: number[];
  /** Katalogdaki benzersiz RAM değerleri (MB), artan sırada. */
  memoryMb: number[];
};

const uniqueSorted = (values: number[]) => [...new Set(values)].sort((a, b) => a - b);

/** Adımlar katalogdan türetilir; sabit sayı yazılmaz. Boş katalog → boş adımlar. */
export function buildSteps(plans: readonly ApiPlan[]): ResourceSteps {
  const sized = sizedPlans(plans);
  return { cpu: uniqueSorted(sized.map((p) => Number(p.cpu_limit))), memoryMb: uniqueSorted(sized.map((p) => p.memory_mb)) };
}

/**
 * Kaydırıcı konumu 0..adım sayısı arasıdır: son konum ("en büyük paketten fazla")
 * katalogdaki en büyük değeri aşan talebi temsil eder.
 */
export const overflowIndex = (steps: readonly number[]) => steps.length;

export type Need = { cpuIndex: number; memoryIndex: number };

/** En küçük karşılayan paket: önce liste fiyatı, sonra RAM, sonra CPU. Karşılayan yoksa null. */
export function smallestFittingPlan(plans: readonly ApiPlan[], steps: ResourceSteps, need: Need): SizedPlan | null {
  if (need.cpuIndex >= steps.cpu.length || need.memoryIndex >= steps.memoryMb.length) return null;
  const cpu = steps.cpu[need.cpuIndex];
  const memory = steps.memoryMb[need.memoryIndex];
  const fitting = sizedPlans(plans).filter((p) => Number(p.cpu_limit) >= cpu && p.memory_mb >= memory);
  fitting.sort((a, b) =>
    Number(a.monthly_price) - Number(b.monthly_price) || a.memory_mb - b.memory_mb || Number(a.cpu_limit) - Number(b.cpu_limit));
  return fitting[0] ?? null;
}

/** Konteyner kutusunun doluluk oranı (0..1): seçilen değer / katalogdaki en büyük değer. */
export function fillRatio(steps: readonly number[], index: number): number {
  if (steps.length === 0) return 0;
  if (index >= steps.length) return 1;
  return Math.min(1, steps[Math.max(0, index)] / steps[steps.length - 1]);
}
