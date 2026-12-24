export type PlanNeed = { memoryMb: number; apps: number };

/** Which limit a catalogue plan misses for a workload; "fits" when none. */
export function planFit(plan: { memory_mb?: number | null; app_quota?: number | null }, need: PlanNeed): "fits" | "apps" | "memory" {
  if ((plan.app_quota ?? 0) < need.apps) return "apps";
  return (plan.memory_mb ?? 0) < need.memoryMb ? "memory" : "fits";
}
