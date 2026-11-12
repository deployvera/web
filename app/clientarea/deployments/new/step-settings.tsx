import { ArrowRight } from "lucide-react";
import { ApiErrorText } from "../../../api/error-text";
import { usePreferences } from "../../../i18n/context";
import { AdvancedSettings } from "./advanced-settings";
import { DetectionCard } from "./detection-card";
import { Field, inputClass } from "./form-field";
import { StartupNotes } from "./startup-notes";
import type { DeploymentForm } from "./use-deployment-form";
import { WizardNav } from "./wizard-nav";

export function StepSettings({ form }: { form: DeploymentForm }) {
  const { t } = usePreferences();
  const { values, update, setName, formError } = form;
  const isStatic = values.isStatic && values.buildPack === "nixpacks";
  return (
    <div className="space-y-6">
      <DetectionCard form={form} />
      <StartupNotes form={form} />

      <Field label={t("dw.nameLabel")} hint={t("dw.nameHint")}>
        <input value={values.name} onChange={(event) => setName(event.target.value)} placeholder={t("dp.appPlaceholder")} className={inputClass} autoComplete="off" />
      </Field>

        {isStatic ? (
          <p role="note" className="self-end rounded-lg border border-panel-border bg-panel-subtle px-3 py-2 text-xs leading-5 text-panel-muted">{t("dw.staticPortNote")}</p>
        ) : (
            <input inputMode="numeric" value={values.port} onChange={(event) => update({ port: event.target.value.replace(/\D/g, "") })} placeholder="3000" className={`${inputClass} font-mono`} />
          </Field>
        )}
        <Field label={t("network.access")} hint={t("network.modeHint")}>
          <select
            value={values.exposure}
            onChange={(event) => update({ exposure: event.target.value as typeof values.exposure, previewEnabled: false, previewPassword: "" })}
            className={inputClass}
          >
            <option value="PUBLIC">{t("network.public")}</option>
            <option value="PRIVATE">{t("network.private")}</option>
          </select>
        </Field>

      <AdvancedSettings form={form} />


      <WizardNav
        onBack={() => form.goToStep(1)}
        primary={<button type="submit" className="nv-btn nv-btn-primary inline-flex items-center gap-2">{t("dw.continue")}<ArrowRight size={15} aria-hidden="true" /></button>}
      />
    </div>
  );
}
