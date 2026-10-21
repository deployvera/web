import type { ApiDeployment } from "./client";
  const items = Array.isArray(payload.deployments) ? payload.deployments : payload.deployment ? [payload.deployment] : [];
  const valid = items.filter((item): item is ApiDeployment => Boolean(item && typeof item.id === "string" && typeof item.status === "string"));
}
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
