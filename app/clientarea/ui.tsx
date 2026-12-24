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
import { ApiErrorText } from "../api/error-text";
import { usePanelSection } from "./hues";

export * from "./ui-kit";
export * from "./ui-detail";

const STATUS_TONE: Record<string, "green" | "amber" | "red" | "blue" | "neutral"> = {
  active: "green", paid: "green", succeeded: "green", running: "green", live: "green",
  pending: "amber", pending_verification: "amber", queued: "amber", expiring: "amber", answered: "amber",
  provisioning: "amber", building: "amber", starting: "amber", in_progress: "amber", open: "blue",
  unpaid: "red", failed: "red", banned: "red", suspended: "red", overdue: "red",
};

export function StatusBadge({ status }: { status: string }) {
  const { t } = usePreferences();
  // API durumları büyük harfle, sözlük ve renk paleti küçük harfle tutulur.
  // Normalizasyon yapılmadığında kullanıcıya `st.PAID` gibi ham anahtarlar
  // görünüyordu ve tüm rozetler nötr renge düşüyordu.
  const normalized = status.trim().toLowerCase().replaceAll("-", "_");
  const tone = STATUS_TONE[normalized] ?? "neutral";
  const Icon = normalized === "active" || normalized === "paid" || normalized === "succeeded" || normalized === "running" || normalized === "live"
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
      data-tone={tone}
      className="status-pill"
    >
      <Icon size={12} aria-hidden="true" />
      {normalized === "overdue" ? t("ad.overdue") : t(`st.${normalized}` as TranslationKey)}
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
      className={`panel-glass-card dv-card rounded-2xl border border-panel-border bg-panel-card ${className}`}
    >
      {children}
    </div>
  );
}

export type MetricTone = "blue" | "emerald" | "amber" | "red" | "violet" | "cyan";

/** Metric tones map onto the category hues defined in app.css. */
const METRIC_HUE: Record<MetricTone, string> = {
  blue: "projects", emerald: "deployments", amber: "domains", red: "danger", violet: "databases", cyan: "services",
};

/** Gerçek API sayaçları için ortak özet kartı. Renk yalnızca anlam taşır: hata kırmızı, uyarı amber, gerisi vurgu. */
export function MetricCard({
  label,
  value,
  detail,
  icon: Icon,
  tone,
  layout = "stacked",
}: {
  label: string;
  value: string | number;
  detail?: string;
  icon: LucideIcon;
  tone: MetricTone;
  layout?: "stacked" | "horizontal";
}) {
  // Yatay düzen: sayı ve etiket aynı satırda; ana sayfadaki alçak istatistik şeridi için.
  if (layout === "horizontal") return (
    <Card data-metric-tone={tone} data-hue={METRIC_HUE[tone]} className="panel-metric panel-metric--row h-full px-4 py-2.5 sm:px-5">
      <div className="flex items-center gap-3">
        <span className="panel-metric__icon" aria-hidden="true">
          <Icon size={15} strokeWidth={1.75} />
        </span>
        <p className="panel-metric__value shrink-0">{value}</p>
        <p className="panel-metric__label min-w-0 truncate">{label}</p>
      </div>
      {detail && <p className="mt-1 text-xs leading-relaxed text-fg-subtle">{detail}</p>}
    </Card>
  );
  return (
    <Card data-metric-tone={tone} data-hue={METRIC_HUE[tone]} className="panel-metric h-full p-5">
      <div className="flex items-start justify-between gap-4">
        <p className="panel-metric__value truncate">{value}</p>
        <span className="panel-metric__icon" aria-hidden="true">
          <Icon size={18} strokeWidth={1.75} />
        </span>
      </div>
      <p className="panel-metric__label mt-3">{label}</p>
      {detail && <p className="mt-1 text-xs leading-relaxed text-fg-subtle">{detail}</p>}
    </Card>
  );
}

/**
 * Sayfa başlığı: küçük bölüm etiketi, büyük başlık, sakin açıklama, sağda tek ana eylem.
 * `status` başlığın yanında durum hapı (ör. "Yayında"), `meta` açıklamanın altında ikincil satır.
 */
export function PageHeader({
  title,
  description,
  action,
  eyebrow,
  status,
  meta,
}: {
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  eyebrow?: ReactNode;
  status?: ReactNode;
  meta?: ReactNode;
}) {
  const section = usePanelSection();
  const SectionIcon = section?.icon;
  return (
    <header className="dv-page-header">
      <div className="dv-page-header__text">
        {eyebrow && (
          <p className="dv-eyebrow" data-hue={section?.hue}>
            {SectionIcon && <SectionIcon size={14} strokeWidth={2} aria-hidden="true" />}
            {eyebrow}
          </p>
        )}
        <div className="dv-page-header__title">
          <h1 className="text-fg">{title}</h1>
          {status}
        </div>
        {description && <div className="dv-page-header__lead">{description}</div>}
        {meta && <div className="dv-page-header__meta">{meta}</div>}
      </div>
      {action && <div className="dv-page-header__action">{action}</div>}
    </header>
  );
}

/**
 * Veri beklenirken gerçek arayüzün yaklaşık ölçülerini koruyan dekoratif blok.
 * `motion-safe` hareket azaltma tercihini olan kullanıcılar için animasyonu kapatır.
 */
export function SkeletonBlock({ className = "" }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`block rounded-lg bg-elev-2 motion-safe:animate-pulse ${className}`}
    />
  );
}

/** Hızlı geçişlerde titremesin: `active` en az `delay` ms sürerse true olur; o ana dek önceki içerik görünür kalır. */
export function useAfterDelay(active: boolean, delay = 180): boolean {
  const [elapsed, setElapsed] = useState(false);
  useEffect(() => {
    if (!active) { setElapsed(false); return; }
    const timer = window.setTimeout(() => setElapsed(true), delay);
    return () => window.clearTimeout(timer);
  }, [active, delay]);
  return active && elapsed;
}

/** Liste ve detay sayfalarının ilk API isteği için ortak yüklenme iskeleti. */
export function SectionSkeleton({
  rows = 4,
  className = "",
}: {
  rows?: number;
  className?: string;
}) {
  const { t } = usePreferences();

  return (
    <Card
      role="status"
      aria-live="polite"
      aria-busy="true"
      className={`overflow-hidden ${className}`}
    >
      <span className="sr-only">{t("common.loading")}</span>
      <div className="relative h-0.5 overflow-hidden bg-panel-border" aria-hidden="true">
        <div className="dw-sweep absolute inset-y-0 left-0 bg-accent" />
      </div>
      <div className="flex items-center justify-between gap-5 border-b border-panel-border p-5">
        <div className="min-w-0 flex-1 space-y-2">
          <SkeletonBlock className="h-4 w-36 max-w-full" />
          <SkeletonBlock className="h-3 w-64 max-w-[85%]" />
        </div>
        <SkeletonBlock className="h-9 w-24 shrink-0 rounded-full" />
      </div>
      <div className="divide-y divide-panel-border px-5">
        {Array.from({ length: rows }, (_, index) => (
          <div key={index} className="flex items-center gap-4 py-4">
            <SkeletonBlock className="size-9 shrink-0 rounded-xl" />
            <div className="min-w-0 flex-1 space-y-2">
              <SkeletonBlock className={`h-3.5 ${index % 2 === 0 ? "w-2/5" : "w-1/3"}`} />
              <SkeletonBlock className={`h-3 ${index % 2 === 0 ? "w-3/5" : "w-1/2"}`} />
            </div>
            <SkeletonBlock className="h-6 w-16 shrink-0 rounded-full" />
          </div>
        ))}
      </div>
    </Card>
  );
}

/** Sayaçlar ve içerik listesi bulunan panel girişleri için daha geniş iskelet. */
export function DashboardSkeleton() {
  const { t } = usePreferences();

  return (
    <div role="status" aria-live="polite" aria-busy="true" className="space-y-8">
      <span className="sr-only">{t("common.loading")}</span>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, index) => (
          <Card key={index} className="p-5">
            <SkeletonBlock className="size-10 rounded-xl" />
            <SkeletonBlock className="mt-5 h-8 w-16" />
            <SkeletonBlock className="mt-3 h-3.5 w-28 max-w-full" />
          </Card>
        ))}
      </div>
      <SectionSkeleton rows={3} />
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
    percent > 90 ? "bg-danger" : percent > 70 ? "bg-warning" : "bg-accent";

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
  state: { data: T | undefined; loading: boolean; error: { key: TranslationKey; vars?: Record<string, string | number> } | null; reload?: () => Promise<void> };
  children: (data: T) => ReactNode;
  /** Veri boş sayıldığında gösterilecek içerik; verilmezse `children` çağrılır. */
  empty?: { when: (data: T) => boolean; render: ReactNode };
}) {
  if (state.loading && state.data === undefined) {
    return <SectionSkeleton />;
  }

  if (state.error) {
    return (
      <Card className="p-10 text-center">
        <p className="text-sm text-danger"><ApiErrorText error={state.error} onUnlocked={state.reload ? () => void state.reload?.() : undefined} /></p>
      </Card>
    );
  }

  if (state.data === undefined) return null;
  if (empty?.when(state.data)) return <>{empty.render}</>;

  return <>{children(state.data)}</>;
}

/** Liste boşken gösterilen yüzey: simge, başlık, tek cümle, tek eylem. */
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
  const section = usePanelSection();
  return (
    <Card className="dv-empty">
      {icon && <div data-hue={section?.hue} className="dv-empty__icon" aria-hidden="true">{icon}</div>}
      <h2 className="dv-empty__title">{title}</h2>
      <p className="dv-empty__text">{description}</p>
      {action && <div className="dv-empty__action">{action}</div>}
    </Card>
  );
}

/**
 * Elle yenileme düğmesi.
 *
 * Otomatik yoklama yalnızca bir şey hareket halindeyken sık çalışıyor;
 * kullanıcının "şimdi bak" diyebilmesi için bu düğme her listede var.
 *
 * Dönen simge en az yarım saniye görünür kalır. Ayrı bir "son güncelleme"
 * etiketi gösterilmez; sayfa başlıklarını gereksiz bilgiyle kalabalıklaştırmaz.
 */
export function RefreshButton({
  onRefresh,
  lastLoadedAt: _lastLoadedAt,
}: {
  onRefresh: () => Promise<unknown> | void;
  lastLoadedAt?: number | null;
}) {
  const { t } = usePreferences();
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
    <span className="inline-flex items-center">
      <button
        type="button"
        onClick={() => void handleClick()}
        disabled={pending}
        aria-live="polite"
        className="nv-btn nv-btn-ghost disabled:opacity-60"
      >
        <RefreshCw size={14} className={pending ? "motion-safe:animate-spin" : undefined} />
        {t("dp.refresh")}
      </button>
    </span>
  );
}
