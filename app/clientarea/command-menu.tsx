import type { KeyboardEvent as ReactKeyboardEvent } from "react";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router";
import { CornerDownLeft, Search, type LucideIcon } from "lucide-react";
import { usePreferences } from "../i18n/context";

export type CommandEntry = {
  id: string;
  group: string;
  label: string;
  icon: LucideIcon;
  to?: string;
  run?: () => void;
  keywords?: string;
};

const copy = {
  label: { tr: "Hızlı git", en: "Quick jump", de: "Schnellzugriff", fr: "Accès rapide", zh: "快速跳转" },
  placeholder: { tr: "Sayfa ya da eylem ara…", en: "Search pages or actions…", de: "Seiten oder Aktionen suchen …", fr: "Rechercher une page ou une action…", zh: "搜索页面或操作…" },
  empty: { tr: "Sonuç yok. Başka bir kelime dene.", en: "No results. Try another word.", de: "Keine Treffer. Versuch ein anderes Wort.", fr: "Aucun résultat. Essayez un autre mot.", zh: "没有结果，请换个词试试。" },
  hints: { tr: "↑↓ gezin · Enter aç · Esc kapat", en: "↑↓ move · Enter open · Esc close", de: "↑↓ bewegen · Enter öffnen · Esc schließen", fr: "↑↓ naviguer · Entrée ouvrir · Échap fermer", zh: "↑↓ 移动 · Enter 打开 · Esc 关闭" },
};

const fold = (value: string) => value.toLocaleLowerCase("tr-TR").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ı/g, "i");

/** Müşteri panelinin Ctrl/Cmd+K paleti: sayfalar ve hızlı eylemler. Veri çekmez. */
export function CommandMenu({ open, onClose, entries }: { open: boolean; onClose: () => void; entries: CommandEntry[] }) {
  const { pick } = usePreferences();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useId();

  useEffect(() => {
    if (!open) return;
    const returnFocus = document.activeElement as HTMLElement | null;
    setQuery("");
    setActive(0);
    const frame = requestAnimationFrame(() => inputRef.current?.focus());
    return () => {
      cancelAnimationFrame(frame);
      returnFocus?.focus?.();
    };
  }, [open]);

  const matches = useMemo(() => {
    const term = fold(query.trim());
    if (!term) return entries;
    return entries.filter((entry) => {
      const hay = fold(`${entry.label} ${entry.group} ${entry.keywords ?? ""}`);
      return term.split(/\s+/).every((part) => hay.includes(part));
    });
  }, [entries, query]);

  if (!open || typeof document === "undefined") return null;

  const go = (entry: CommandEntry | undefined) => {
    if (!entry) return;
    onClose();
    if (entry.run) entry.run();
    else if (entry.to) navigate(entry.to);
  };

  const onKeyDown = (event: ReactKeyboardEvent) => {
    if (event.key === "Escape") { event.preventDefault(); onClose(); }
    else if (event.key === "ArrowDown") { event.preventDefault(); setActive((v) => (matches.length ? (v + 1) % matches.length : 0)); }
    else if (event.key === "ArrowUp") { event.preventDefault(); setActive((v) => (matches.length ? (v - 1 + matches.length) % matches.length : 0)); }
    else if (event.key === "Enter") { event.preventDefault(); go(matches[active]); }
    else if (event.key === "Tab") { event.preventDefault(); inputRef.current?.focus(); }
  };

  let lastGroup = "";
  return createPortal(
    <div className="dv-palette-scrim" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-label={pick(copy.label)} className="dv-palette" onKeyDown={onKeyDown}>
        <div className="dv-palette__input">
          <Search size={17} aria-hidden="true" />
          <input
            ref={inputRef}
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-activedescendant={matches[active] ? `${listId}-${active}` : undefined}
            aria-autocomplete="list"
            aria-label={pick(copy.placeholder)}
            autoComplete="off"
            spellCheck={false}
            value={query}
            placeholder={pick(copy.placeholder)}
            onChange={(event) => { setQuery(event.target.value); setActive(0); }}
          />
          <kbd>Esc</kbd>
        </div>
        <ul id={listId} role="listbox" aria-label={pick(copy.label)} className="dv-palette__list">
          {matches.map((entry, index) => {
            const heading = entry.group !== lastGroup;
            lastGroup = entry.group;
            const Icon = entry.icon;
            return (
              <li key={entry.id} role="presentation">
                {heading && <p className="dv-palette__group">{entry.group}</p>}
                <div
                  id={`${listId}-${index}`}
                  role="option"
                  aria-selected={index === active}
                  className="dv-palette__item"
                  onMouseMove={() => setActive(index)}
                  onClick={() => go(entry)}
                >
                  <Icon size={16} aria-hidden="true" />
                  <span>{entry.label}</span>
                  {index === active && <CornerDownLeft size={13} aria-hidden="true" className="dv-palette__enter" />}
                </div>
              </li>
            );
          })}
          {matches.length === 0 && <li role="presentation" className="dv-palette__empty">{pick(copy.empty)}</li>}
        </ul>
        <div className="dv-palette__foot">{pick(copy.hints)}</div>
      </div>
    </div>,
    document.body,
  );
}
