import { useRef, useState } from "react";
import { Check, Copy, TriangleAlert } from "lucide-react";
import { Modal, confirmAction } from "../../../components/confirmation-dialog";
import { usePreferences } from "../../../i18n/context";
import { veyraTokenCopy } from "./copy";

type CopyResult = "idle" | "copied" | "failed";

/**
 * Düz metin jeton yalnız `token` prop'unda (üst bileşenin durumu) yaşar:
 * adres çubuğuna, depolamaya, günlüğe veya ölçüme yazılmaz. Pencere kapanınca
 * üst bileşen durumu siler.
 */
export function RevealTokenDialog({ token, onClose }: { token: string; onClose: () => void }) {
  const { lang } = usePreferences();
  const c = veyraTokenCopy(lang);
  const [result, setResult] = useState<CopyResult>("idle");
  const copiedOnce = useRef(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(token);
      copiedOnce.current = true;
      setResult("copied");
    } catch {
      setResult("failed");
    }
  };

  // Kazara Esc / arka plan tıklamasıyla tek seferlik sırrı kaybetmeyi önler.
  const requestClose = async () => {
    if (copiedOnce.current || (await confirmAction(c.closeUncopied))) onClose();
  };

  return (
    <Modal title={c.revealTitle} onClose={() => void requestClose()} descriptionId="veyra-reveal-warning">
      <p id="veyra-reveal-warning" role="alert" className="flex items-start gap-2 rounded-xl border border-warning/30 bg-warning/10 p-3 text-sm leading-relaxed text-fg">
        <TriangleAlert size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-warning" />
        <span>{c.revealWarning}</span>
      </p>
      <label className="mt-4 block text-xs font-medium text-panel-muted">
        {c.tokenLabel}
        <input
          readOnly
          data-dialog-focus=""
          value={token}
          spellCheck={false}
          autoComplete="off"
          onFocus={(event) => event.currentTarget.select()}
          className="mt-1.5 w-full rounded-xl border border-panel-border bg-panel-bg px-3.5 py-2.5 font-mono text-xs text-fg outline-none focus:border-accent/60"
        />
      </label>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button type="button" onClick={() => void copy()} className="nv-btn nv-btn-ghost panel-btn-sm inline-flex items-center gap-2">
          {result === "copied" ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
          {result === "copied" ? c.copied : c.copy}
        </button>
        <span role="status" className={`text-xs ${result === "failed" ? "text-danger" : "text-accent"}`}>
          {result === "failed" ? c.copyFailed : result === "copied" ? c.copied : ""}
        </span>
      </div>
      <div className="mt-7 flex justify-end">
        <button type="button" onClick={() => void requestClose()} className="nv-btn nv-btn-primary">{c.revealDone}</button>
      </div>
    </Modal>
  );
}
