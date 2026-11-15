import { Activity } from "lucide-react";
import { usePreferences } from "../../i18n/context";
import { Card } from "../ui";

/** Gerçek telemetri API'si bağlanana kadar uydurma değer göstermiyoruz. */
export default function ServerMetrics(_: { seed?: number }) {
  const { t } = usePreferences();

  return (
    <Card className="p-5 sm:p-6">
      <div className="flex items-center justify-between gap-4">
        <h2 className="inline-flex items-center gap-2 text-sm font-semibold text-fg">
          <Activity size={16} className="text-accent" />
          {t("mt.title")}
        </h2>
        <span className="rounded-full border border-panel-border px-3 py-1 text-[11px] font-medium text-panel-muted">
          {t("sv.comingSoon")}
        </span>
      </div>
      <p className="mt-4 text-sm leading-relaxed text-panel-muted">
        {t("mt.comingSoonLead")}
      </p>
    </Card>
  );
}
