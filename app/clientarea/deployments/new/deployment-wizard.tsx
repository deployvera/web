import { useEffect, useRef, type FormEvent } from "react";
import type { ApiService } from "../../../api/client";
import { usePreferences } from "../../../i18n/context";
import type { TranslationKey } from "../../../i18n/translations";
import { Card } from "../../ui";
import { StepRepository } from "./step-repository";
import { StepReview } from "./step-review";
import { StepSettings } from "./step-settings";
import { isDeployable, LAST_STEP, type DeploymentForm, type WizardStep } from "./use-deployment-form";
import { WizardSteps } from "./wizard-steps";

const STEP_COPY: Record<WizardStep, { title: TranslationKey; lead: TranslationKey }> = {
  1: { title: "dw.step1Title", lead: "dw.step1Lead" },
  2: { title: "dw.step2Title", lead: "dw.step2Lead" },
  3: { title: "dw.step3Title", lead: "dw.step3Lead" },
};

/** Moves focus and scroll to the step heading when the step changes (not on first render). */
function useStepFocus(step: WizardStep) {
  const heading = useRef<HTMLHeadingElement>(null);
  const previous = useRef(step);
  useEffect(() => {
    if (previous.current === step) return;
    previous.current = step;
    const node = heading.current;
    if (!node) return;
    node.focus({ preventScroll: true });
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    node.scrollIntoView({ block: "start", behavior: calm ? "auto" : "smooth" });
  }, [step]);
  return heading;
}

export function DeploymentWizard({ form, services }: { form: DeploymentForm; services: ApiService[] }) {
  const { t } = usePreferences();
  const usable = services.filter(isDeployable);
  const selected = usable.find((service) => service.id === form.values.serviceId) ?? usable[0];
  const heading = useStepFocus(form.step);
  const copy = STEP_COPY[form.step];

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (form.step === 1) void form.continueFromRepository();
    else if (form.step === 2) form.continueFromSettings();
    else void form.deploy(services);
  };

  return (
    <Card className="p-5 sm:p-8">
      <div className="space-y-6">
        <WizardSteps step={form.step} onGoTo={form.goToStep} />
        <div>
          <p className="text-xs text-fg-subtle">{t("dw.stepWord")} {form.step} / {LAST_STEP}</p>
          <h2 ref={heading} tabIndex={-1} data-testid="step-heading" className="mt-1 text-xl font-semibold text-fg outline-none">{t(copy.title)}</h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-fg-muted">{t(copy.lead)}</p>
        </div>
        <form onSubmit={onSubmit} noValidate>
          {form.step === 1 && <StepRepository form={form} usable={usable} selectedId={selected?.id ?? ""} />}
          {form.step === 2 && <StepSettings form={form} />}
          {form.step === 3 && <StepReview form={form} selected={usable.length > 1 ? selected : undefined} />}
        </form>
      </div>
    </Card>
  );
}
