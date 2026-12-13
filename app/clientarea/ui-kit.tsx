import type { KeyboardEvent as ReactKeyboardEvent, ReactNode } from "react";
import { useEffect, useId, useRef, useState } from "react";
import { Link } from "react-router";
import { ChevronDown, MoreHorizontal } from "lucide-react";
import { formatNumber } from "../i18n/config";
import { usePreferences } from "../i18n/context";

/*
 * DeployVera panel bileşen sistemi. Görünüm shell.css içindeki `dv-*` sınıflarından gelir;
 * müşteri paneli ve yönetim paneli aynı bileşenleri kullanır (yönetim daha kompakt).
 * Kullanım kuralları: /private/tmp/claude-501/team/DESIGN-SYSTEM.md
 */

export type Tone = "neutral" | "accent" | "success" | "warning" | "danger" | "info";

const kitCopy = {
  more: { tr: "Diğer işlemler", en: "More actions", de: "Weitere Aktionen", fr: "Autres actions", zh: "更多操作" },
  unknown: { tr: "Bilinmiyor", en: "Unknown", de: "Unbekannt", fr: "Inconnu", zh: "未知" },
  of: { tr: "/", en: "of", de: "von", fr: "sur", zh: "/" },
};

/** Başlıklı yüzey. Card'ın başlık + eylem alanı olan hali. */
export function Panel({
  title,
  description,
  actions,
  children,
  className = "",
  tone,
  id,
  as: Tag = "section",
}: {
  title?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  children?: ReactNode;
  className?: string;
  tone?: Tone;
  id?: string;
  as?: "section" | "div" | "article";
}) {
  const headingId = useId();
  return (
    <Tag id={id} className={`dv-panel ${className}`} data-tone={tone} aria-labelledby={title ? headingId : undefined}>
      {(title || actions) && (
        <div className="dv-panel__head">
          <div className="min-w-0">
            {title && <h2 id={headingId} className="dv-panel__title">{title}</h2>}
            {description && <p className="dv-panel__desc">{description}</p>}
          </div>
          {actions && <div className="dv-panel__actions">{actions}</div>}
        </div>
      )}
      {children}
    </Tag>
  );
}

/** Tek sayı + etiket. Sayı büyük, etiket sakin. `href` verilirse tıklanır. */
export function StatCard({
  label,
  value,
  hint,
  tone = "neutral",
  href,
  icon,
}: {
  label: ReactNode;
  value: ReactNode;
  hint?: ReactNode;
  tone?: Tone;
  href?: string;
  icon?: ReactNode;
}) {
  const body = (
    <>
      <span className="dv-stat__label">
        {icon && <span className="dv-stat__icon" aria-hidden="true">{icon}</span>}
        {label}
      </span>
      <span className="dv-stat__value">{value}</span>
      {hint && <span className="dv-stat__hint">{hint}</span>}
    </>
  );
  return href ? (
    <Link to={href} className="dv-stat dv-stat--link" data-tone={tone}>{body}</Link>
  ) : (
    <div className="dv-stat" data-tone={tone}>{body}</div>
  );
}

/** Serbest metinli durum hapı. API durumları için StatusBadge kullan. `live` yalnız süren işte (derleme) nabız atar. */
export function StatusPill({ tone = "neutral", live = false, children }: { tone?: Tone; live?: boolean; children: ReactNode }) {
  const legacyTone = tone === "success" ? "green" : tone === "warning" ? "amber" : tone === "danger" ? "red" : tone === "info" || tone === "accent" ? "blue" : "neutral";
  return (
    <span className="status-pill dv-pill" data-tone={legacyTone} data-live={live || undefined}>
      <span className="dv-pill__dot" aria-hidden="true" />
      {children}
    </span>
  );
}

/**
 * Bölüm. `collapsible` ise <details>: summary'de başlık + rozet. Sorun içeren bölüm
 * ya açık gelir (`defaultOpen`) ya da `badge` ile summary'de görünür (BRIEF ilke 4).
 */
export function Section({
  title,
  description,
  badge,
  actions,
  collapsible = false,
  defaultOpen = false,
  id,
  children,
}: {
  title: ReactNode;
  description?: ReactNode;
  badge?: ReactNode;
  actions?: ReactNode;
  collapsible?: boolean;
  defaultOpen?: boolean;
  id?: string;
  children: ReactNode;
}) {
  const headingId = useId();
  if (collapsible) {
    return (
      <details id={id} className="calm-section dv-section dv-section--fold motion-details" open={defaultOpen || undefined}>
        <summary>
          <span className="dv-section__title">{title}</span>
          {badge}
          <ChevronDown size={16} aria-hidden="true" className="dv-section__chev" />
        </summary>
        {description && <p className="dv-section__desc">{description}</p>}
        <div className="dv-section__body">{children}</div>
      </details>
    );
  }
  return (
    <section id={id} className="dv-section" aria-labelledby={headingId}>
      <div className="dv-section__head">
        <div className="min-w-0">
          <h2 id={headingId} className="dv-section__title">{title}{badge}</h2>
          {description && <p className="dv-section__desc">{description}</p>}
        </div>
        {actions && <div className="dv-section__actions">{actions}</div>}
      </div>
      {children}
    </section>
  );
}

/** Eylem satırı: ana eylem sağda/başta, ikinciller ghost. En fazla bir lime buton. */
export function ActionBar({ children, align = "end", className = "" }: { children: ReactNode; align?: "start" | "end" | "between"; className?: string }) {
  return <div className={`dv-actionbar ${className}`} data-align={align}>{children}</div>;
}

/** 1-3 sütun ızgara; mobilde tek sütuna iner. Tek uzun liste yerine bunu kullan. */
export function Grid({ cols = 2, children, className = "" }: { cols?: 1 | 2 | 3; children: ReactNode; className?: string }) {
  return <div className={`dv-grid ${className}`} data-cols={cols}>{children}</div>;
}

/** Etiket/değer listesi. DataRow'ları sarar. */
export function DataList({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <dl className={`dv-datalist ${className}`}>{children}</dl>;
}

/** Etiket solda, değer sağda; teknik karşılık `hint` satırında (jargon ikincil). */
export function DataRow({ label, value, hint, mono = false, action }: { label: ReactNode; value: ReactNode; hint?: ReactNode; mono?: boolean; action?: ReactNode }) {
  return (
    <div className="dv-datarow">
      <dt>{label}{hint && <span className="dv-datarow__hint">{hint}</span>}</dt>
      <dd className={mono ? "dv-mono" : undefined}>{value}{action && <span className="dv-datarow__action">{action}</span>}</dd>
    </div>
  );
}

/** Form alanı: etiket, kontrol, ipucu ve hata. Hata metni aria-describedby ile bağlanır. */
export function Field({
  label,
  hint,
  error,
  children,
}: {
  label: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  /** id'leri bağlamak için render prop: `(ids) => <input id={ids.id} aria-describedby={ids.describedBy} />` */
  children: (ids: { id: string; describedBy?: string; invalid: boolean }) => ReactNode;
}) {
  const id = useId();
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;
  return (
    <div className="dv-field" data-invalid={error ? "true" : undefined}>
      <label htmlFor={id} className="dv-field__label">{label}</label>
      {children({ id, describedBy, invalid: Boolean(error) })}
      {hint && <p id={hintId} className="dv-field__hint">{hint}</p>}
      {error && <p id={errorId} className="dv-field__error" role="alert">{error}</p>}
    </div>
  );
}

/**
 * Kaynak göstergesi (CPU/RAM/disk). Sayı büyük, halka ya da çubuk.
 * Toplam bilinmiyorsa (<=0) yüzde uydurulmaz, "Bilinmiyor" yazılır.
 */
export function ResourceGauge({
  label,
  used,
  total,
  unit,
  variant = "ring",
  hint,
}: {
  label: string;
  used: number | null | undefined;
  total: number | null | undefined;
  unit: string;
  variant?: "ring" | "bar";
  hint?: ReactNode;
}) {
  const { lang, pick } = usePreferences();
  const known = typeof used === "number" && typeof total === "number" && total > 0;
  const percent = known ? Math.min(100, Math.max(0, (used! / total!) * 100)) : 0;
  const tone = !known ? "neutral" : percent >= 90 ? "danger" : percent >= 75 ? "warning" : "accent";
  const valueText = known ? `${formatNumber(used!, lang)} ${pick(kitCopy.of)} ${formatNumber(total!, lang)} ${unit}` : pick(kitCopy.unknown);
  const meter = {
    role: "meter" as const,
    "aria-label": label,
    "aria-valuemin": 0,
    "aria-valuemax": 100,
    "aria-valuenow": known ? Math.round(percent) : undefined,
    "aria-valuetext": valueText,
  };
  if (variant === "bar") {
    return (
      <div className="dv-gauge dv-gauge--bar" data-tone={tone}>
        <div className="dv-gauge__top">
          <span className="dv-gauge__label">{label}</span>
          <span className="dv-gauge__num">{known ? `${Math.round(percent)}%` : "—"}</span>
        </div>
        <div className="dv-gauge__track" {...meter}><span style={{ inlineSize: `${percent}%` }} /></div>
        <p className="dv-gauge__sub">{valueText}{hint && <> · {hint}</>}</p>
      </div>
    );
  }
  const r = 34;
  const c = 2 * Math.PI * r;
  return (
    <div className="dv-gauge dv-gauge--ring" data-tone={tone}>
      <div className="dv-gauge__ring" {...meter}>
        <svg viewBox="0 0 80 80" aria-hidden="true">
          <circle cx="40" cy="40" r={r} className="dv-gauge__bg" />
          <circle cx="40" cy="40" r={r} className="dv-gauge__fg" strokeDasharray={c} strokeDashoffset={c - (c * percent) / 100} />
        </svg>
        <span className="dv-gauge__num">{known ? `${Math.round(percent)}%` : "—"}</span>
      </div>
      <div className="min-w-0">
        <p className="dv-gauge__label">{label}</p>
        <p className="dv-gauge__sub">{valueText}</p>
        {hint && <p className="dv-gauge__sub">{hint}</p>}
      </div>
    </div>
  );
}

export type MenuItem = { label: string; onSelect?: () => void; href?: string; danger?: boolean; disabled?: boolean; icon?: ReactNode };

/** "⋯" menüsü. İkincil/tehlikeli eylemler burada; sayfada buton yığını yerine. Native confirm kullanma. */
export function OverflowMenu({ items, label }: { items: MenuItem[]; label?: string }) {
  const { pick } = usePreferences();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const menuId = useId();
  useEffect(() => {
    if (!open) return;
    const close = (event: MouseEvent) => { if (!rootRef.current?.contains(event.target as Node)) setOpen(false); };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") { setOpen(false); rootRef.current?.querySelector<HTMLElement>("button")?.focus(); }
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", onKey);
    rootRef.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
    return () => { document.removeEventListener("mousedown", close); document.removeEventListener("keydown", onKey); };
  }, [open]);
  if (items.length === 0) return null;
  const onMenuKey = (event: ReactKeyboardEvent) => {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    const nodes = [...(rootRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]:not([aria-disabled="true"])') ?? [])];
    const index = nodes.indexOf(document.activeElement as HTMLElement);
    nodes[(index + (event.key === "ArrowDown" ? 1 : -1) + nodes.length) % nodes.length]?.focus();
  };
  return (
    <div className="dv-menu" ref={rootRef}>
      <button type="button" className="dv-iconbtn" aria-label={label ?? pick(kitCopy.more)} aria-haspopup="menu" aria-expanded={open} aria-controls={open ? menuId : undefined} onClick={() => setOpen((v) => !v)}>
        <MoreHorizontal size={18} aria-hidden="true" />
      </button>
      {open && (
        <div id={menuId} role="menu" className="dv-menu__list pop-menu" onKeyDown={onMenuKey}>
          {items.map((item) =>
            item.href ? (
              <Link key={item.label} role="menuitem" to={item.href} className="dv-menu__item" data-danger={item.danger || undefined} onClick={() => setOpen(false)}>
                {item.icon}{item.label}
              </Link>
            ) : (
              <button
                key={item.label}
                type="button"
                role="menuitem"
                className="dv-menu__item"
                data-danger={item.danger || undefined}
                aria-disabled={item.disabled || undefined}
                onClick={() => { if (item.disabled) return; setOpen(false); item.onSelect?.(); }}
              >
                {item.icon}{item.label}
              </button>
            ),
          )}
        </div>
      )}
    </div>
  );
}

/**
 * Liste satırı kartı (uygulama, veritabanı, alan adı). Ad + durum + tek satır meta,
 * sağda TEK birincil eylem ve "⋯" menüsü. Yan yana buton yığını yasak.
 */
export function ListCard({
  title,
  href,
  icon,
  status,
  meta,
  primaryAction,
  menu = [],
  children,
}: {
  title: ReactNode;
  href?: string;
  icon?: ReactNode;
  status?: ReactNode;
  meta?: ReactNode;
  primaryAction?: ReactNode;
  menu?: MenuItem[];
  children?: ReactNode;
}) {
  return (
    <article className="dv-listcard" data-link={href ? "true" : undefined}>
      {icon && <span className="dv-listcard__icon" aria-hidden="true">{icon}</span>}
      <div className="dv-listcard__main">
        <div className="dv-listcard__title">
          {href ? <Link to={href} className="dv-listcard__link">{title}</Link> : <span>{title}</span>}
          {status}
        </div>
        {meta && <div className="dv-listcard__meta">{meta}</div>}
        {children}
      </div>
      {(primaryAction || menu.length > 0) && (
        <div className="dv-listcard__actions">
          {primaryAction}
          <OverflowMenu items={menu} />
        </div>
      )}
    </article>
  );
}
