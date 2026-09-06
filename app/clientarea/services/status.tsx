import type { ServiceStatus } from "../../api/client";
import { usePreferences } from "../../i18n/context";
import type { TranslationKey } from "../../i18n/translations";

const TONES: Record<ServiceStatus, string> = {
};

export function ServiceStatusBadge({ status }: { status: ServiceStatus }) {
  const { t } = usePreferences();

  return (
    <span
    >
      {status === "PROVISIONING" && (
      )}
      {t(`svc.status.${status}` as TranslationKey)}
    </span>
  );
}
