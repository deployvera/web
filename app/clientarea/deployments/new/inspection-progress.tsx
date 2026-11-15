import { LoaderCircle } from "lucide-react";
import { usePreferences } from "../../../i18n/context";

/**
 */
export function InspectionProgress() {
  const { t } = usePreferences();
  return (
    <div
      role="status"
      aria-live="polite"
      data-inspection-progress
      className="rounded-2xl border border-panel-border bg-panel-subtle p-4"
    >
      <div className="flex items-center gap-3">
        <LoaderCircle size={18} aria-hidden="true" className="shrink-0 text-accent motion-safe:animate-spin" />
        <div className="min-w-0">
          <p className="text-sm font-medium text-fg">{t("dw.inspecting")}</p>
          </p>
        </div>
      </div>
      <div className="mt-3 h-1 overflow-hidden rounded-full bg-panel-border" aria-hidden="true">
        <div className="dw-sweep h-full rounded-full bg-accent" />
      </div>
      <p className="mt-2 text-[11px] text-panel-muted">{t("dw.inspectHint")}</p>
    </div>
  );
}
