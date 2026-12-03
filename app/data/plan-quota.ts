/** Dictionary key for a plan's deployment limit; a limit of one needs the singular sentence ("Up to 1 deployment"). */
export function appQuotaKey(count: number): "plans.appQuota" | "plans.appQuotaOne" {
  return count === 1 ? "plans.appQuotaOne" : "plans.appQuota";
}
