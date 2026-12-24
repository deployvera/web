import type { ReactNode } from "react";
import { Link } from "react-router";
import { usePreferences } from "../../../i18n/context";

/** Bottom row of every step: Back (or Cancel on the first step) and the primary action. */
export function WizardNav({
  onBack,
  primary,
  hint,
  hintId,
}: {
  onBack?: () => void;
  primary: ReactNode;
  hint?: string;
  hintId?: string;
}) {
  const { t } = usePreferences();
  return (
    <div className="space-y-3">
      {hint && <p id={hintId} className="text-xs text-fg-subtle">{hint}</p>}
      <div className="flex flex-wrap items-center gap-3">
        {primary}
        {onBack ? (
          <button type="button" onClick={onBack} className="nv-btn nv-btn-ghost inline-flex items-center">{t("dw.back")}</button>
        ) : (
          <Link to="/clientarea/deployments" className="nv-btn nv-btn-ghost inline-flex items-center">{t("common.cancel")}</Link>
        )}
      </div>
    </div>
  );
}
