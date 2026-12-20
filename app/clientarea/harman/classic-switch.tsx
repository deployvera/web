import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { api } from "../../api/client";
import { usePreferences } from "../../i18n/context";
import { hc } from "./copy";

/** Fixed list shared with the API (src/lib/ui-feedback.js); keys are stored, labels are translated. */
export const CLASSIC_REASONS = [
  ["not_found", "reasonNotFound"],
  ["missing_feature", "reasonMissing"],
  ["slow", "reasonSlow"],
  ["habit", "reasonHabit"],
  ["design", "reasonDesign"],
  ["other", "reasonOther"],
] as const;
export const REASON_COPY: Record<string, (typeof CLASSIC_REASONS)[number][1]> = Object.fromEntries(CLASSIC_REASONS);
export const CLASSIC_NOTE_MAX = 500;

/**
 * Asks, optionally, what was missing in Harman. Both buttons switch at once: the answer is
 * sent in the background and a failed send never holds the user back. Escape or the backdrop closes without switching.
 */
export function ClassicSwitchDialog({ onClose, onSwitch }: { onClose: () => void; onSwitch: () => void }) {
  const { pick } = usePreferences();
  const ref = useRef<HTMLDialogElement>(null);
  const [reasons, setReasons] = useState<string[]>([]);
  const [note, setNote] = useState("");

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal(); // native modal: focus trap, inert page, Escape, focus returns to the opener
  }, []);

  const toggle = (key: string) => setReasons((current) => (current.includes(key) ? current.filter((item) => item !== key) : [...current, key]));
  const leave = (send: boolean) => {
    if (send && (reasons.length > 0 || note.trim())) {
      void api.sendUiFeedback({ kind: "harman_to_classic", reasons, note: note.trim() }).catch(() => undefined);
    }
    onSwitch();
  };

  return (
    <dialog ref={ref} className="hm-dlg" aria-labelledby="hm-dlg-title" onClose={onClose} onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <form method="dialog" className="hm-dlg__box" onSubmit={(event) => { event.preventDefault(); leave(true); }}>
        <div className="hm-dlg__head">
          <h2 id="hm-dlg-title">{pick(hc.classicTitle)}</h2>
          <button type="button" className="hm-ib" onClick={onClose} aria-label={pick(hc.close)}><X aria-hidden="true" /></button>
        </div>
        <p className="hm-dlg__lead">{pick(hc.classicLead)}</p>
        <div className="hm-dlg__reasons" role="group" aria-label={pick(hc.classicTitle)}>
          {CLASSIC_REASONS.map(([key, label]) => (
            <label key={key} className="hm-chk">
              <input type="checkbox" checked={reasons.includes(key)} onChange={() => toggle(key)} />
              <span>{pick(hc[label])}</span>
            </label>
          ))}
        </div>
        <label className="hm-dlg__note">
          <span>{pick(hc.classicNote)}</span>
          <textarea rows={3} maxLength={CLASSIC_NOTE_MAX} value={note} onChange={(event) => setNote(event.target.value)} placeholder={pick(hc.classicNotePh)} />
        </label>
        <div className="hm-dlg__foot">
          <button type="button" className="hm-btn" onClick={() => leave(false)}>{pick(hc.classicSkip)}</button>
          <button type="submit" className="hm-btn hm-btn--pri">{pick(hc.classicSend)}</button>
        </div>
      </form>
    </dialog>
  );
}
