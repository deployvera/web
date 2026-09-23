import type { HTMLAttributes, ReactNode } from "react";
import { useEffect, useState } from "react";
import {
  Ban,
  CheckCircle2,
  CircleDot,
  Clock3,
  PauseCircle,
  RefreshCw,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import { formatNumber } from "../i18n/config";
import { usePreferences } from "../i18n/context";
import type { TranslationKey } from "../i18n/translations";

export function StatusBadge({ status }: { status: string }) {
  const { t } = usePreferences();
  // API durumları büyük harfle, sözlük ve renk paleti küçük harfle tutulur.
  // Normalizasyon yapılmadığında kullanıcıya `st.PAID` gibi ham anahtarlar
  // görünüyordu ve tüm rozetler nötr renge düşüyordu.
  const normalized = status.trim().toLowerCase().replaceAll("-", "_");
    ? CheckCircle2
    : normalized === "failed" || normalized === "unpaid" || normalized === "banned"
      ? XCircle
      : normalized === "suspended" || normalized === "stopped"
        ? PauseCircle
        : normalized === "cancelled" || normalized === "terminated" || normalized === "deleted"
          ? Ban
          : normalized === "pending" || normalized === "pending_verification" || normalized === "queued" || normalized === "provisioning"
            ? Clock3
            : CircleDot;
  return (
    <span
    >
      <Icon size={12} aria-hidden="true" />
    </span>
  );
}

export function Card({
  children,
  className = "",
  ...props
}: HTMLAttributes<HTMLDivElement> & { children: ReactNode }) {
  return (
    <div
      {...props}
    >
      {children}
    </div>
  );
}

export type MetricTone = "blue" | "emerald" | "amber" | "red" | "violet" | "cyan";

};

export function MetricCard({
  label,
  value,
  detail,
  icon: Icon,
  tone,
}: {
  label: string;
  value: string | number;
  detail?: string;
  icon: LucideIcon;
  tone: MetricTone;
}) {
  return (
    </Card>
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

/**
 * API'den veri bekleyen bölümler için ortak sarmalayıcı.
 *
 * Her sayfanın kendi yükleniyor/hata/boş durumunu ayrı yazması hem tekrar
 * hem de tutarsızlık üretiyordu; kullanıcı aynı hatayı iki sayfada iki
 * farklı biçimde görüyordu.
 */
export function AsyncSection<T>({
  state,
  children,
  empty,
}: {
  children: (data: T) => ReactNode;
  /** Veri boş sayıldığında gösterilecek içerik; verilmezse `children` çağrılır. */
  empty?: { when: (data: T) => boolean; render: ReactNode };
}) {
  if (state.loading && state.data === undefined) {
  }

  if (state.error) {
    return (
      <Card className="p-10 text-center">
      </Card>
    );
  }

  if (state.data === undefined) return null;
  if (empty?.when(state.data)) return <>{empty.render}</>;

  return <>{children(state.data)}</>;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    </Card>
  );
}

/**
 * Elle yenileme düğmesi.
 *
 * Otomatik yoklama yalnızca bir şey hareket halindeyken sık çalışıyor;
 * kullanıcının "şimdi bak" diyebilmesi için bu düğme her listede var.
 *
 */
export function RefreshButton({
  onRefresh,
}: {
  onRefresh: () => Promise<unknown> | void;
  lastLoadedAt?: number | null;
}) {
  const [pending, setPending] = useState(false);

  const handleClick = async () => {
    if (pending) return;
    setPending(true);
    // Alt sınır: istek 40 ms'de dönerse dönen simge hiç görünmez ve
    // kullanıcı düğmenin çalışmadığını sanır.
    const started = Date.now();
    try {
      await onRefresh();
    } catch (error) {
      console.warn("[refresh] tazeleme başarısız", error);
    } finally {
      const elapsed = Date.now() - started;
      setTimeout(() => {
        setPending(false);
      }, Math.max(0, 500 - elapsed));
    }
  };

  return (
      <button
        type="button"
        onClick={() => void handleClick()}
        disabled={pending}
        aria-live="polite"
      >
        {t("dp.refresh")}
      </button>
    </span>
  );
}
