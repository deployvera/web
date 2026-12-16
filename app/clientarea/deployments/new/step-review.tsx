import { Rocket } from "lucide-react";
import type { ApiService } from "../../../api/client";
import { ApiErrorText } from "../../../api/error-text";
import { usePreferences } from "../../../i18n/context";
import type { TranslationKey } from "../../../i18n/translations";
import { isValidLabel, subdomainHost } from "../../domains/account-domains";
import { buildSignalsFrom } from "../build-signals";
import { BuildSignalsList } from "../build-signals-notice";
import { advancedRows, methodKey } from "./review-summary";
import type { DeploymentForm, WizardStep } from "./use-deployment-form";
import { WizardNav } from "./wizard-nav";

const SOURCE_KEY = { public: "dp.publicRepository", github: "dp.githubRepository", gitlab: "dp.gitlabRepository", gitea: "dp.giteaRepository", zip: "dw.zipLabel" } as const;

function Row({ label, children, editStep, onEdit }: { label: string; children: React.ReactNode; editStep?: WizardStep; onEdit?: (step: WizardStep) => void }) {
  const { t } = usePreferences();
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-3 text-sm">
      <dt className="w-full text-xs font-medium text-panel-muted sm:w-44">{label}</dt>
      <dd className="min-w-0 flex-1 break-words text-fg">{children}</dd>
      {editStep && onEdit && <button type="button" onClick={() => onEdit(editStep)} className="text-xs text-accent hover:underline">{t("dw.edit")}</button>}
    </div>
  );
}

const MAX_LISTED_EMPTY = 8;
/** Names only, never values; long lists are shortened. */
const emptyEnvList = (names: string[]) =>
  names.length > MAX_LISTED_EMPTY ? `${names.slice(0, MAX_LISTED_EMPTY).join(", ")} +${names.length - MAX_LISTED_EMPTY}` : names.join(", ");

export function StepReview({ form, selected }: { form: DeploymentForm; selected?: ApiService }) {
  const { t, pick } = usePreferences();
  const { values, formError, pending, envCount, emptyEnv, goToStep } = form;
  const isStatic = values.isStatic && values.buildPack === "nixpacks";
  const extras = advancedRows(values);
  const previewOn = values.previewEnabled && values.exposure === "PUBLIC";
  const label = (key: TranslationKey) => t(key);

  return (
    <div className="space-y-6">
      <dl className="divide-y divide-panel-border rounded-xl border border-panel-border px-4" data-testid="review-summary">
        {selected && <Row label={label("dw.rvService")}>{selected.label?.trim() || pick(selected.plan_name)}</Row>}
        <Row label={label("dw.rvSource")}>{t(SOURCE_KEY[values.source])}</Row>
        {values.source === "zip" ? (
          <Row label={label("dw.zipRvFile")} editStep={1} onEdit={goToStep}><span className="font-mono">{form.zip.state.status === "done" ? form.zip.state.fileName : "—"}</span></Row>
        ) : (
          <>
            <Row label={label("dw.rvRepository")} editStep={1} onEdit={goToStep}><span className="font-mono">{values.repoUrl.trim()}</span></Row>
            <Row label={label("dp.branch" as TranslationKey)}><span className="font-mono">{values.branch.trim() || label("dw.rvDefaultBranch")}</span></Row>
          </>
        )}
        <Row label={label("dw.nameLabel")} editStep={2} onEdit={goToStep}>{values.name.trim() || "—"}</Row>
        <Row label={label("dw.rvMethod")} editStep={2} onEdit={goToStep}>{t(methodKey(values))}</Row>
        {!isStatic && <Row label={label("dw.rvPort")}>{Number(values.port) || 3000}</Row>}
        <Row label={label("dw.rvExposure")}>{t(values.exposure === "PUBLIC" ? "network.public" : "network.private")}</Row>
        {form.accountSubdomain.domain && (
          <Row label={label("acd.new.reviewLabel")} editStep={2} onEdit={goToStep}>
            {form.accountSubdomain.optOut || !isValidLabel(form.accountSubdomain.label) ? (
              t("dw.rvOff")
            ) : (
              <span className="font-mono">{subdomainHost(form.accountSubdomain.label, form.accountSubdomain.domain.domain, form.accountSubdomain.domain.baseLabel)}</span>
            )}
          </Row>
        )}
        {values.source === "gitea" && <Row label={label("dw.rvAutoDeploy")}>{values.autoDeploy ? t("dw.rvOn") : t("dw.rvOff")}</Row>}
        <Row label={label("dw.rvPreview")}>{previewOn ? t("dw.rvPreviewOn", { user: values.previewUsername }) : t("dw.rvOff")}</Row>
        <Row label={label("dw.rvEnv")} editStep={2} onEdit={goToStep}>{envCount > 0 ? t("dw.rvEnvCount", { count: envCount }) : t("dw.rvEnvNone")}</Row>
        {emptyEnv.length > 0 && (
          <Row label={label("dw.rvEnvEmpty")} editStep={2} onEdit={goToStep}>
            <span data-testid="review-empty-env" className="font-mono">{t("dw.rvEnvEmptyNote", { names: emptyEnvList(emptyEnv) })}</span>
          </Row>
        )}
      </dl>

      <section aria-labelledby="review-advanced" className="space-y-2">
        <h3 id="review-advanced" className="text-sm font-medium text-fg">{t("dw.rvAdvanced")}</h3>
        {extras.length === 0 ? (
          <p className="text-sm text-panel-muted">{t("dw.rvAdvancedNone")}</p>
        ) : (
          <dl className="divide-y divide-panel-border rounded-xl border border-panel-border px-4">
            {extras.map((row) => <Row key={row.label} label={label(row.label)}><span className="font-mono">{row.value}</span></Row>)}
          </dl>
        )}
      </section>

      <BuildSignalsList signals={buildSignalsFrom(form.inspection?.detection?.buildSignals)} title="dw.sigTitle" lead="dw.sigLead" />

      {formError && <p role="alert" className="text-sm text-danger"><ApiErrorText error={formError} /></p>}
      <p className="text-xs text-fg-subtle">{t("dp.buildTakesTime")}</p>

      <WizardNav
        onBack={() => goToStep(2)}
        primary={
          <button type="submit" disabled={pending} className="nv-btn nv-btn-primary inline-flex items-center gap-2 disabled:opacity-60">
            <Rocket size={15} aria-hidden="true" />
            {pending ? t("dp.creating") : t("dp.create")}
          </button>
        }
      />
    </div>
  );
}
