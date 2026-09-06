import { formatNumber } from "../i18n/config";
import { usePreferences } from "../i18n/context";
import type { TranslationKey } from "../i18n/translations";

export function StatusBadge({ status }: { status: string }) {
  const { t } = usePreferences();
  return (
    <span
    >
    </span>
  );
}

export function Card({
  children,
  className = "",
  return (
      {children}
    </div>
  );
}

export function PageHeader({
  title,
  description,
  action,
}: {
  title: string;
  action?: ReactNode;
}) {
  return (
      </div>
    </div>
  );
}

/** Disk / trafik gibi kullanım oranları için ince çubuk. */
export function UsageBar({
  used,
  total,
  unit,
  label,
}: {
  used: number;
  total: number;
  unit: string;
  label: string;
}) {
  const { lang } = usePreferences();
  const percent = total > 0 ? Math.min(100, (used / total) * 100) : 0;
  const tone =

  return (
    <div>
      <div className="flex items-baseline justify-between text-xs">
        <span className="text-panel-muted">{label}</span>
        <span className="text-fg-muted">
          {formatNumber(used, lang)} / {formatNumber(total, lang)} {unit}
        </span>
      </div>
      <div
        className="mt-2 h-1.5 w-full rounded-full bg-elev overflow-hidden"
        role="progressbar"
        aria-valuenow={Math.round(percent)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label}
      >
        <div className={`h-full rounded-full ${tone}`} style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}
