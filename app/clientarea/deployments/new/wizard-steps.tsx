import { Check } from "lucide-react";
import { usePreferences } from "../../../i18n/context";
import type { TranslationKey } from "../../../i18n/translations";
import type { WizardStep } from "./use-deployment-form";

const STEPS: ReadonlyArray<{ id: WizardStep; labelKey: TranslationKey }> = [
  { id: 1, labelKey: "dw.step1" },
  { id: 2, labelKey: "dw.step2" },
  { id: 3, labelKey: "dw.step3" },
];

/**
 * Step indicator. Finished steps are buttons (keyboard and pointer) that go
 * back; the current step carries aria-current="step"; later steps are inert
 * because they are reached only through the Continue button's validation.
 */
export function WizardSteps({ step, onGoTo }: { step: WizardStep; onGoTo: (step: WizardStep) => void }) {
  const { t } = usePreferences();
  return (
    <nav aria-label={t("dw.stepsLabel")}>
      <ol className="flex items-stretch gap-2 sm:gap-3">
        {STEPS.map(({ id, labelKey }) => {
          const done = id < step;
          const current = id === step;
          const body = (
            <>
              <span
                aria-hidden="true"
                className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border text-xs font-semibold tabular-nums ${current ? "border-transparent bg-brand text-brand-ink" : done ? "border-accent/60 text-accent" : "border-panel-border text-fg-subtle"}`}
              >
                {done ? <Check size={13} /> : id}
              </span>
              <span className="min-w-0 text-left leading-tight">
                <span className="sr-only">{t("dw.stepWord")} {id}: </span>
                {t(labelKey)}
              </span>
            </>
          );
          const shared = `flex min-h-11 w-full items-center gap-2 rounded-xl border px-2.5 py-2 text-xs sm:gap-3 sm:px-4 sm:text-sm ${current ? "border-accent/60 bg-accent/10 font-medium text-fg" : done ? "border-panel-border text-fg" : "border-panel-border text-fg-subtle"}`;
          return (
            <li key={id} aria-current={current ? "step" : undefined} className="min-w-0 flex-1">
              {done ? (
                <button type="button" onClick={() => onGoTo(id)} className={`${shared} cursor-pointer transition-colors hover:border-accent/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent`}>
                  {body}
                </button>
              ) : (
                <div className={shared}>{body}</div>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
