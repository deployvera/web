import type { ApiDeployment, DeploymentAccess } from "../../api/client";
import type { ApiMessage } from "../../api/errors";

/** Proje detay sekmelerinin ortak girdisi: sekme dosyaları bu nesneyi alır, kendi durumlarını yönetir. */
export type DetailCtx = {
  item: ApiDeployment;
  access: DeploymentAccess;
  busy: boolean;
  /** Ödeme gecikmesi ya da deneme bitimi: start/redeploy sunucuda zaten reddedilir. */
  paymentBlocked: boolean;
  refreshVersion: number;
  run: (task: () => Promise<{ deployment: ApiDeployment }>, message?: string) => Promise<void>;
  refreshAll: () => Promise<void>;
  setDeployment: (deployment: ApiDeployment) => void;
};

/** Hizmet taşıma isteğinin ekranda izlenen durumu (MoveProgressDialog'a gider). */
export type MoveProgress = { targetId: string; targetLabel: string; requesting: boolean; error: ApiMessage | null };
