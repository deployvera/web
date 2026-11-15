import type { ApiDeployment } from "../../api/client";
export const attemptCancelled = (row: Row) => ["cancelled", "cancelled-by-user"].includes(row.latest_build?.status ?? "");
export const attemptFailed = (row: Row) => ["failed", "error"].includes(row.latest_build?.status ?? "");
export const queueTime = (row: Row) => row.latest_build?.finishedAt ?? row.latest_build?.createdAt ?? (attemptCancelled(row) ? null : row.last_deployed_at ?? row.created_at);
const rank = (row: Row) => !attemptActive(row) ? 2 : row.status === "QUEUED" ? 1 : 0;
export function queueRows<T extends Row>(rows: T[]): T[] {
 return [...rows].sort((a,b) => rank(a)-rank(b) || (rank(a) === 1
   ? Date.parse(a.latest_build?.createdAt ?? a.created_at)-Date.parse(b.latest_build?.createdAt ?? b.created_at)
   : Date.parse(queueTime(b) ?? b.created_at)-Date.parse(queueTime(a) ?? a.created_at)));
}
