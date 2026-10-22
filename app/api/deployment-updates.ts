import type { ApiDeployment } from "./client";
const listeners = new Set<(items: ApiDeployment[], path: string) => void>();
export function publishDeploymentUpdates(payload: Record<string, unknown>, path = "") {
  const items = Array.isArray(payload.deployments) ? payload.deployments : payload.deployment ? [payload.deployment] : [];
  const valid = items.filter((item): item is ApiDeployment => Boolean(item && typeof item.id === "string" && typeof item.status === "string"));
  if (Array.isArray(payload.deployments) || valid.length) listeners.forEach((listener) => listener(valid, path));
}
export function onDeploymentUpdates(listener: (items: ApiDeployment[], path: string) => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
