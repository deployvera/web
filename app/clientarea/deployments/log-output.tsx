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
}: {
  children: React.ReactNode;
  className: string;
}) {
  const { pick, t } = usePreferences();
  const elementRef = useRef<HTMLPreElement>(null);
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);
  const hasText = typeof children === "string" ? children.trim().length > 0 : Boolean(children);

  useEffect(() => {
    if (!followLatestRef.current) return;
    const frame = requestAnimationFrame(() => {
      const element = elementRef.current;
      if (element) element.scrollTop = element.scrollHeight;
    });
    return () => cancelAnimationFrame(frame);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), COPIED_RESET_MS);
    return () => clearTimeout(timer);
  }, [copied]);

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

      {hasText && (
      )}
      <pre
        ref={elementRef}
        onScroll={(event) => {
          const element = event.currentTarget;
          const distanceFromBottom = element.scrollHeight - element.scrollTop - element.clientHeight;
        }}
      >
      </pre>
      <span role="status" aria-live="polite" className="sr-only">
        {copied ? pick({ tr: "Log panoya kopyalandı", en: "Log copied to clipboard", de: "Log in die Zwischenablage kopiert", fr: "Journal copié dans le presse-papiers", zh: "日志已复制到剪贴板" }) : ""}
      </span>
      {copyFailed && <p role="alert" className="mt-1 text-xs text-danger">{t("network.copyError")}</p>}
    </div>
  );
}
