/** Dictionary key for a plan's deployment limit; a limit of one needs the singular sentence ("Up to 1 deployment"). */
export function appQuotaKey(count: number): "plans.appQuota" | "plans.appQuotaOne" {
  return count === 1 ? "plans.appQuotaOne" : "plans.appQuota";
}

/** Landing and order cards: a limit above one is stated per plan, because a customer can buy several services (the free plan stays one per account and keeps the plain sentence). */
export function appQuotaPerPlanKey(count: number): "plans.appQuotaPer" | "plans.appQuotaOne" {
  return count === 1 ? "plans.appQuotaOne" : "plans.appQuotaPer";
}
