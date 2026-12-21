import { createPortal } from "react-dom";
import { Check, Copy, Download, Maximize2, Minimize2, WrapText } from "lucide-react";
import { usePreferences } from "../../i18n/context";
import { sanitizeLogForDisplay, stripLogControls } from "./log-text";

export { sanitizeLogForDisplay } from "./log-text";

const BOTTOM_THRESHOLD_PX = 24;
const COPIED_RESET_MS = 2_000;

/**
 * Loglar React tarafından zaten HTML olarak kaçırılır; ikinci katman
 * `log-text.ts` içinde. Sağ üstteki düğme logun tamamını (ekranda kırpılmış
 * hâlini değil) panoya kopyalar; kullanıcı destek talebine yapıştırabilir.
 */
export function LogOutput({
  children,
  className,
  downloadName,
}: {
  children: React.ReactNode;
  className: string;
  downloadName?: string;
}) {
  const { pick, t } = usePreferences();
  const elementRef = useRef<HTMLPreElement>(null);
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);
  const [wrap, setWrap] = useState(() => className.includes("whitespace-pre-wrap"));
  const [query, setQuery] = useState("");
  const [fullscreen, setFullscreen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const searchable = typeof children === "string";
  const hasText = typeof children === "string" ? children.trim().length > 0 : Boolean(children);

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
    toggleRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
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
