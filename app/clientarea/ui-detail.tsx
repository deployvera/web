import type { KeyboardEvent as ReactKeyboardEvent, ReactNode } from "react";
import { useEffect, useId, useRef, useState } from "react";
import { useLocation } from "react-router";

/*
 * Detay sayfası iskeleti: solda yapışkan özet kartı, sağda sekmeler.
 * Sekme durumu URL hash'inde `#tab=<id>` olarak tutulur; eski çapalar (`#environment` gibi)
 * çalışmaya devam eder: çapa hangi sekmenin içindeyse o sekme açılır ve öğeye kaydırılır.
 */

export type DetailTab = {
  id: string;
  label: ReactNode;
  /** Sekme etiketinin yanında sayı ya da uyarı rozeti (sorun gizlenmez). */
  badge?: ReactNode;
  content: ReactNode;
  /** true ise sekme ilk açıldığında bağlanır (log akışı gibi pahalı içerik). İçindeki çapalar ilk ziyaretten önce bulunamaz. */
  lazy?: boolean;
};

function parseTabHash(hash: string): string | null {
  const raw = hash.replace(/^#/, "");
  return raw.startsWith("tab=") ? decodeURIComponent(raw.slice(4)) : null;
}

export function DetailLayout({
  summary,
  tabs,
  label,
  defaultTab,
}: {
  /** Özet sütunu; genelde <SummaryCard>. */
  summary: ReactNode;
  tabs: DetailTab[];
  /** Sekme listesinin erişilebilir adı ("Proje bölümleri" gibi). */
  label: string;
  defaultTab?: string;
}) {
  const location = useLocation();
  const baseId = useId();
  const listRef = useRef<HTMLDivElement>(null);
  const valid = (id: string | null | undefined) => (id && tabs.some((tab) => tab.id === id) ? id : null);
  // Yerel durum tek kaynak; URL hash'i replaceState ile eşlenir (geçmişe kayıt eklemez, yönlendirici yeniden çizmez).
  const [selected, setSelected] = useState<string | null>(null);
  const active = valid(selected) ?? valid(defaultTab) ?? tabs[0]?.id;
  const [visited, setVisited] = useState<Set<string>>(() => new Set(active ? [active] : []));

  useEffect(() => {
    if (active && !visited.has(active)) setVisited((prev) => new Set(prev).add(active));
  }, [active, visited]);

  // Hash → sekme: `#tab=x` doğrudan; eski çapa ise öğenin bulunduğu sekme seçilir ve öğeye kaydırılır.
  useEffect(() => {
    let frame = 0;
    const apply = () => {
      const raw = window.location.hash.replace(/^#/, "");
      if (!raw) return;
      const fromHash = parseTabHash(raw);
      if (fromHash) { setSelected(fromHash); return; }
      const target = document.getElementById(decodeURIComponent(raw));
      const panel = target?.closest<HTMLElement>("[data-dv-tab]");
      if (!target || !panel?.dataset.dvTab) return;
      setSelected(panel.dataset.dvTab);
      frame = requestAnimationFrame(() => target.scrollIntoView({ block: "start" }));
    };
    apply();
    window.addEventListener("hashchange", apply);
    return () => { window.removeEventListener("hashchange", apply); cancelAnimationFrame(frame); };
  }, [location.hash]);

  const select = (id: string) => {
    setSelected(id);
    window.history.replaceState(window.history.state, "", `${window.location.pathname}${window.location.search}#tab=${encodeURIComponent(id)}`);
  };

  const onKeyDown = (event: ReactKeyboardEvent) => {
    const keys = ["ArrowRight", "ArrowLeft", "Home", "End"];
    if (!keys.includes(event.key)) return;
    event.preventDefault();
    const index = tabs.findIndex((tab) => tab.id === active);
    const next =
      event.key === "Home" ? 0 : event.key === "End" ? tabs.length - 1 : (index + (event.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
    select(tabs[next].id);
    listRef.current?.querySelector<HTMLElement>(`[data-tab-id="${tabs[next].id}"]`)?.focus();
  };

  return (
    <div className="dv-detail">
      <aside className="dv-detail__summary">{summary}</aside>
      <div className="dv-detail__main">
        <div ref={listRef} role="tablist" aria-label={label} className="dv-tabs" onKeyDown={onKeyDown}>
          {tabs.map((tab) => {
            const selected = tab.id === active;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`${baseId}-tab-${tab.id}`}
                data-tab-id={tab.id}
                aria-selected={selected}
                aria-controls={`${baseId}-panel-${tab.id}`}
                tabIndex={selected ? 0 : -1}
                className="dv-tab"
                onClick={() => select(tab.id)}
              >
                {tab.label}
                {tab.badge}
              </button>
            );
          })}
        </div>
        {tabs.map((tab) => {
          const selected = tab.id === active;
          const mounted = !tab.lazy || selected || visited.has(tab.id);
          return (
            <div
              key={tab.id}
              role="tabpanel"
              id={`${baseId}-panel-${tab.id}`}
              aria-labelledby={`${baseId}-tab-${tab.id}`}
              data-dv-tab={tab.id}
              hidden={!selected}
              tabIndex={0}
              className="dv-tabpanel"
            >
              {mounted && tab.content}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** Detay sayfasının sol özet kartı: ad, durum, ana eylem, kilit sayılar. */
export function SummaryCard({
  title,
  eyebrow,
  status,
  subtitle,
  primaryAction,
  secondaryActions,
  stats = [],
  children,
}: {
  title: string;
  eyebrow?: ReactNode;
  status?: ReactNode;
  /** Canlı link, plan adı gibi tek satır. */
  subtitle?: ReactNode;
  primaryAction?: ReactNode;
  /** Ghost butonlar ya da <OverflowMenu>. */
  secondaryActions?: ReactNode;
  stats?: Array<{ label: ReactNode; value: ReactNode }>;
  children?: ReactNode;
}) {
  return (
    <div className="dv-summary">
      {eyebrow && <p className="dv-eyebrow">{eyebrow}</p>}
      <h1 className="dv-summary__title">{title}</h1>
      {status && <div className="dv-summary__status">{status}</div>}
      {subtitle && <div className="dv-summary__subtitle">{subtitle}</div>}
      {(primaryAction || secondaryActions) && (
        <div className="dv-summary__actions">
          {primaryAction}
          {secondaryActions}
        </div>
      )}
      {stats.length > 0 && (
        <dl className="dv-summary__stats">
          {stats.map((stat, index) => (
            <div key={index}>
              <dt>{stat.label}</dt>
              <dd>{stat.value}</dd>
            </div>
          ))}
        </dl>
      )}
      {children}
    </div>
  );
}
