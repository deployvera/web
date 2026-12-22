import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, Copy, Download, Maximize2, Minimize2, WrapText } from "lucide-react";
import { usePreferences } from "../../i18n/context";
import { sanitizeLogForDisplay, stripLogControls } from "./log-text";
import { COLOR_MODES, toRows, type ColorMode } from "./log-format";
import { LogLine } from "./log-line";
import { logDownloadName } from "./log-view";

export { sanitizeLogForDisplay } from "./log-text";

const BOTTOM_THRESHOLD_PX = 24;
const COPIED_RESET_MS = 2_000;
const COLOR_MODE_KEY = "deployvera_log_color";

/**
 * Loglar React tarafından zaten HTML olarak kaçırılır; ikinci katman
 * `log-text.ts` içinde. Sağ üstteki düğme logun tamamını (ekranda kırpılmış
 * hâlini değil) panoya kopyalar; kullanıcı destek talebine yapıştırabilir.
 */
export function LogOutput({
  children,
  className,
  downloadName,
  follow = true,
}: {
  children: React.ReactNode;
  className: string;
  downloadName?: string;
  /** false: eskiden yeniye okunan kayıt; en alta kaydırılmaz. */
  follow?: boolean;
}) {
  const { pick, t } = usePreferences();
  const elementRef = useRef<HTMLPreElement>(null);
  const followLatestRef = useRef(follow);
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);
  const [wrap, setWrap] = useState(() => className.includes("whitespace-pre-wrap"));
  const [query, setQuery] = useState("");
  const [fullscreen, setFullscreen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const [mode, setMode] = useState<ColorMode>("auto");
  const searchable = typeof children === "string";
  const rows = useMemo(() => (typeof children === "string" ? toRows(sanitizeLogForDisplay(children)) : null), [children]);
  const needle = searchable ? query.trim().toLowerCase() : "";
  const visible = rows && needle ? rows.filter((row) => row.plain.toLowerCase().includes(needle)) : rows;
  // Anahtar içerikten üretilir: canlı akışta baştan satır düşse de kalanlar yeniden çizilmez.
  const seen = new Map<string, number>();
  const shown = visible
    ? visible.map((row, index) => {
      const nth = seen.get(row.raw) ?? 0;
      seen.set(row.raw, nth + 1);
      return (
        <Fragment key={`${nth}:${row.raw}`}>
          {index > 0 && "\n"}
          <LogLine raw={row.raw} state={row.state} mode={mode} query={needle} />
        </Fragment>
      );
    })
    : children;
  const hasText = typeof children === "string" ? children.trim().length > 0 : Boolean(children);

  // Sunucu çıktısı "auto" ile eşleşsin diye kayıtlı seçim sonradan okunur.
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(COLOR_MODE_KEY) as ColorMode | null;
      if (saved && COLOR_MODES.includes(saved)) setMode(saved);
    } catch { /* depolama kapalıysa varsayılan kalır */ }
  }, []);

  function chooseMode(next: ColorMode) {
    setMode(next);
    try { window.localStorage.setItem(COLOR_MODE_KEY, next); } catch { /* seçim yalnız bu görünümde kalır */ }
  }

  useEffect(() => {
    if (!followLatestRef.current) return;
    const frame = requestAnimationFrame(() => {
      const element = elementRef.current;
      if (element) element.scrollTop = element.scrollHeight;
    });
    return () => cancelAnimationFrame(frame);
  }, [children, query]);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), COPIED_RESET_MS);
    return () => clearTimeout(timer);
  }, [copied]);

  useEffect(() => {
    if (!fullscreen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    // Yakalama aşaması: log bir çekmecenin içindeyse Escape yalnız tam ekranı kapatsın.
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") { event.stopPropagation(); setFullscreen(false); } };
    document.addEventListener("keydown", onKey, true);
    toggleRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKey, true);
      requestAnimationFrame(() => toggleRef.current?.focus());
    };
  }, [fullscreen]);

  function downloadLog() {
    const text = typeof children === "string" ? stripLogControls(children) : (elementRef.current?.textContent ?? "");
    const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = downloadName ?? logDownloadName();
    link.click();
    URL.revokeObjectURL(url);
  }

  async function copyLog() {
    const text = typeof children === "string" ? stripLogControls(children) : (elementRef.current?.textContent ?? "");
    setCopyFailed(false);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      setCopyFailed(true);
    }
  }

  const btn = "inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-panel-border bg-panel-bg/90 px-2.5 text-[11px] font-sans text-fg backdrop-blur hover:bg-panel-bg";
  const label = {
    wrap: pick({ tr: "Satır kaydır", en: "Wrap lines", de: "Zeilenumbruch", fr: "Retour à la ligne", zh: "自动换行" }),
    download: pick({ tr: "Logu indir", en: "Download log", de: "Log herunterladen", fr: "Télécharger le journal", zh: "下载日志" }),
    expand: pick({ tr: "Tam ekran", en: "Fullscreen", de: "Vollbild", fr: "Plein écran", zh: "全屏" }),
    close: pick({ tr: "Tam ekrandan çık", en: "Exit fullscreen", de: "Vollbild beenden", fr: "Quitter le plein écran", zh: "退出全屏" }),
    search: pick({ tr: "Logda ara", en: "Search log", de: "Log durchsuchen", fr: "Rechercher dans le journal", zh: "搜索日志" }),
    lines: pick({ tr: "satır", en: "lines", de: "Zeilen", fr: "lignes", zh: "行" }),
    color: pick({ tr: "Log renklendirme", en: "Log colouring", de: "Log-Farben", fr: "Coloration du journal", zh: "日志着色" }),
  };
  const modeLabels: Record<ColorMode, string> = {
    auto: pick({ tr: "Renk: otomatik", en: "Colour: automatic", de: "Farbe: automatisch", fr: "Couleur : automatique", zh: "颜色：自动" }),
    ansi: pick({ tr: "Yalnız logun kendi renkleri", en: "Original colours only", de: "Nur Originalfarben", fr: "Couleurs d'origine seules", zh: "仅原始颜色" }),
    json: "JSON",
    xml: "XML",
    off: pick({ tr: "Renk kapalı", en: "Colour off", de: "Farbe aus", fr: "Couleur désactivée", zh: "关闭颜色" }),
  };

  const view = (
    <div
      className={fullscreen ? "fixed inset-0 z-50 flex flex-col gap-2 bg-panel-bg p-3" : "relative"}
      {...(fullscreen ? { role: "dialog", "aria-modal": true, "aria-label": label.expand } : {})}
    >
      {hasText && (
        <div className="flex flex-wrap items-center justify-end gap-2 px-3 pb-1 pt-2">
          {searchable && (
            <>
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                aria-label={label.search}
                placeholder={label.search}
                className="min-h-8 w-40 rounded-lg border border-panel-border bg-panel-bg px-2.5 text-[11px] font-sans text-fg"
              />
              {needle && rows && visible && <span className="text-[11px] font-sans text-panel-muted" aria-live="polite">{visible.length} / {rows.length} {label.lines}</span>}
              <select
                value={mode}
                onChange={(event) => chooseMode(event.target.value as ColorMode)}
                aria-label={label.color}
                title={label.color}
                className="min-h-8 rounded-lg border border-panel-border bg-panel-bg px-2 text-[11px] font-sans text-fg"
              >
                {COLOR_MODES.map((value) => <option key={value} value={value}>{modeLabels[value]}</option>)}
              </select>
            </>
          )}
          <button type="button" onClick={() => setWrap((value) => !value)} aria-pressed={wrap} aria-label={label.wrap} title={label.wrap} className={btn}>
            <WrapText size={12} aria-hidden="true" />
          </button>
          <button type="button" onClick={downloadLog} aria-label={label.download} title={label.download} className={btn}>
            <Download size={12} aria-hidden="true" />
          </button>
          <button
            type="button"
            ref={toggleRef}
            onClick={() => setFullscreen((value) => !value)}
            aria-label={fullscreen ? label.close : label.expand}
            title={fullscreen ? label.close : label.expand}
            className={btn}
          >
            {fullscreen ? <Minimize2 size={12} aria-hidden="true" /> : <Maximize2 size={12} aria-hidden="true" />}
          </button>
          <button type="button" onClick={copyLog} data-log-copy className={btn}>
            {copied ? <Check size={12} aria-hidden="true" /> : <Copy size={12} aria-hidden="true" />}
            {copied
              ? pick({ tr: "Kopyalandı", en: "Copied", de: "Kopiert", fr: "Copié", zh: "已复制" })
              : pick({ tr: "Logu kopyala", en: "Copy log", de: "Log kopieren", fr: "Copier le journal", zh: "复制日志" })}
          </button>
        </div>
      )}
      <pre
        ref={elementRef}
        onScroll={(event) => {
          const element = event.currentTarget;
          const distanceFromBottom = element.scrollHeight - element.scrollTop - element.clientHeight;
          followLatestRef.current = follow && distanceFromBottom <= BOTTOM_THRESHOLD_PX;
        }}
        className={`panel-terminal ${className}${wrap ? " whitespace-pre-wrap! break-words!" : " whitespace-pre! break-normal!"}${fullscreen ? " max-h-none! min-h-0 flex-1" : ""}`}
      >
        {shown}
      </pre>
      <span role="status" aria-live="polite" className="sr-only">
        {copied ? pick({ tr: "Log panoya kopyalandı", en: "Log copied to clipboard", de: "Log in die Zwischenablage kopiert", fr: "Journal copié dans le presse-papiers", zh: "日志已复制到剪贴板" }) : ""}
      </span>
      {copyFailed && <p role="alert" className="mt-1 text-xs text-danger">{t("network.copyError")}</p>}
    </div>
  );
  // Portal: kartlardaki transform/backdrop-filter, fixed katmanı kartın içine hapsetmesin.
  return fullscreen ? createPortal(view, document.body) : view;
}
