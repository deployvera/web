import { usePreferences } from "../../../i18n/context";
import { composeIssueText } from "./compose-issues";
import { Field, inputClass } from "./form-field";
import type { DeploymentForm } from "./use-deployment-form";

/** Compose yöntemi seçilince port/erişim yerine gösterilen alanlar (dosya adı, alan adına bağlanacak servis). */
export function ComposeFields({ form }: { form: DeploymentForm }) {
  const { t } = usePreferences();
  const { values, update } = form;
  return (
    <div className="grid gap-6 sm:grid-cols-2" data-testid="compose-fields">
      <Field label={t("dw.composeFileLabel")} hint={t("dw.composeFileHint")}>
        <input value={values.composeFile} onChange={(event) => update({ composeFile: event.target.value })} placeholder="docker-compose.yaml" className={`${inputClass} font-mono`} autoComplete="off" spellCheck={false} />
      </Field>
      <Field label={t("dw.composeServiceLabel")} hint={t("dw.composeServiceHint")}>
        <input value={values.composeService} onChange={(event) => update({ composeService: event.target.value })} placeholder="web" className={`${inputClass} font-mono`} autoComplete="off" spellCheck={false} />
      </Field>
    </div>
  );
}

/** Sunucunun reddettiği Compose kuralları: her biri kullanıcının dilinde, kodla eşleşen cümle. */
export function ComposeIssueList({ form }: { form: DeploymentForm }) {
  const { t, lang } = usePreferences();
  if (form.composeIssues.length === 0) return null;
  return (
    <div role="alert" data-testid="compose-issues" className="space-y-2 rounded-xl border border-danger/40 bg-danger/5 p-4 text-sm">
      <p className="font-medium text-danger">{t("dw.composeRejectedTitle")}</p>
      <p className="text-xs text-panel-muted">{t("dw.composeRejectedHint")}</p>
      <ul className="list-disc space-y-1 pl-5 text-fg">
        {form.composeIssues.map((issue, index) => <li key={`${issue.code}-${issue.service ?? ""}-${index}`}>{composeIssueText(issue, lang)}</li>)}
      </ul>
    </div>
  );
}


