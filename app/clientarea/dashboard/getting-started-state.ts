import type { ApiDeployment, ApiService } from "../../api/client";

export type GettingStartedState = {
  /** Index of the next step: 0 activate a plan, 1 add the app, 2 follow the first deployment. */
  step: 0 | 1 | 2;
  /** Link for each of the three steps. */
  paths: [string, string, string];
  /** True once there is an active service, free plan included: most accounts that never deploy stop right here. */
  offersFirstSetup: boolean;
};

/** The order page, not a single plan: it leads with the trial when the account is still eligible. */
export const ORDER_PATH = "/clientarea/order?category=container";

/**
 * Where a customer with no running app stands. The next step never points at one specific plan: sending every
 * new account to the permanent free plan hid the trial, so the order page decides what to lead with.
 */
export function gettingStartedState(services: ApiService[], deployments: ApiDeployment[]): GettingStartedState {
  const active = services.find((service) => service.status === "ACTIVE");
  const step = !active ? 0 : deployments.length ? 2 : 1;
  const planPath = active ? `/clientarea/services/${active.id}` : services.length ? "/clientarea/services" : ORDER_PATH;
  return {
    step,
    paths: [
      planPath,
      active ? `/clientarea/deployments/new?service=${active.id}` : planPath,
      deployments[0] ? `/clientarea/deployments/${deployments[0].id}` : "/clientarea/deployments",
    ],
    offersFirstSetup: Boolean(active),
  };
}
