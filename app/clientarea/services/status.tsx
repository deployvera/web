import type { ServiceStatus } from "../../api/client";
import { usePreferences } from "../../i18n/context";
import type { TranslationKey } from "../../i18n/translations";

const TONES: Record<ServiceStatus, string> = {
  ACTIVE: "green",
  PROVISIONING: "blue",
  PENDING: "amber",
  SUSPENDED: "red",
  CANCELLED: "neutral",
  TERMINATED: "neutral",
};

export function ServiceStatusBadge({ status }: { status: ServiceStatus }) {
  const { t } = usePreferences();

  return (
    <span
      data-tone={TONES[status]}
      className="status-pill"
    >
      {status === "PROVISIONING" && (
        <span className="h-1.5 w-1.5 motion-safe:animate-pulse rounded-full bg-current" />
      )}
      {t(`svc.status.${status}` as TranslationKey)}
    </span>
  );
}
