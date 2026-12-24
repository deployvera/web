import { internalMode } from "../../../lib/internal-mode";
import { useState } from "react";
import { CheckCircle2, Info } from "lucide-react";
import { usePreferences } from "../../../i18n/context";
import type { TranslationKey } from "../../../i18n/translations";
import { publishDirectoryProblem } from "../publish-directory";
import { FALLBACK_DEFAULTS, type FoundLineKey, type ProjectMethod } from "./detection-defaults";
import { portSourceText } from "./port-source-text";
import type { DeploymentForm } from "./use-deployment-form";

const METHOD_LABEL: Record<ProjectMethod, TranslationKey> = {
  auto: "dw.methodAuto",
  dockerfile: "dw.methodDockerfile",
  static: "dw.methodStatic",
  compose: "dw.methodCompose",
};
const METHOD_HINT: Partial<Record<ProjectMethod, TranslationKey>> = {
  auto: "dp.buildPackAutoHint",
  static: "dp.staticFrontendHint",
};
const METHODS: readonly ProjectMethod[] = ["auto", "dockerfile", "static"];
const CHIP_KEY: Record<FoundLineKey, TranslationKey> = {
  dockerfile: "dw.chip.dockerfile",
  packageJson: "dw.chip.packageJson",
  composer: "dw.chip.composer",
  python: "dw.chip.python",
  staticSite: "dw.chip.staticSite",
  staticIndex: "dw.chip.staticIndex",
};

function ComposeNotice({ method, enabled }: { method: ProjectMethod; enabled: boolean }) {
  const { t, lang } = usePreferences();
  if (enabled && method === "compose") return null;
  const instead = method === "compose" ? "dw.composeOnTitle" : method === "dockerfile" ? "dw.composeUseDockerfile" : method === "static" ? "dw.composeUseStatic" : "dw.composeUseAuto";
  return (
    <div role="note" data-testid="compose-notice" className="rounded-xl border border-accent/30 bg-accent/5 p-4 text-sm leading-relaxed text-panel-muted">
      <p className="flex items-center gap-2 font-medium text-fg"><Info size={16} aria-hidden="true" />{t("dw.composeTitle")}</p>
      <p className="mt-2">{enabled ? t("dw.composeOnBody") : `${t("dw.composeBody")} ${t(instead)}`}</p>
      {!internalMode && <span className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
        <a href={`/docs/${lang === "tr" ? "tr" : "en"}/compose-migration`} target="_blank" rel="noreferrer" className="text-accent underline-offset-2 hover:underline">{t("dw.composeDocs")}</a>
        <a href="/tools/compose-check" target="_blank" rel="noreferrer" className="text-accent underline-offset-2 hover:underline">{t("dw.composeCheck")}</a>
      </span>}
    </div>
  );
}

function MethodChoices({ form }: { form: DeploymentForm }) {
  const { t, pick } = usePreferences();
  const methods = form.composeEnabled ? [...METHODS, "compose" as const] : METHODS;
  return (
    <fieldset id="method-choices" className="space-y-2 rounded-xl border border-panel-border p-3">
      <legend className="px-1 text-xs font-medium text-panel-muted">{t("dp.buildPack")}</legend>
      {methods.map((option) => (
        <label key={option} className={`flex cursor-pointer items-start gap-3 rounded-lg border px-3 py-2.5 text-sm ${form.method === option ? "border-accent bg-accent/10" : "border-panel-border"}`}>
          <input
            type="radio"
            name="build-method"
            value={option}
            checked={form.method === option}
            onChange={() => form.setMethod(option)}
            aria-labelledby={`method-${option}-name`}
            aria-describedby={METHOD_HINT[option] ? `method-${option}-hint` : undefined}
            className="mt-1"
          />
          <span>
            <span id={`method-${option}-name`} className="font-medium text-fg">{t(METHOD_LABEL[option])}</span>
            {METHOD_HINT[option] && <span id={`method-${option}-hint`} className="mt-0.5 block text-xs text-panel-muted">{t(METHOD_HINT[option])}</span>}
          </span>
        </label>
      ))}
      {form.method === "auto" && <p role="status" className="text-xs text-warning">{t("dp.staticFrontendWarning")}</p>}
      {!form.composeEnabled && (
        <p className="text-xs text-panel-muted">{pick({ tr: "Docker Compose çoklu servis dağıtımı henüz desteklenmiyor. Compose dosyası Nixpacks veya Dockerfile seçildiğinde çalıştırılmaz; bu yöntemler için gerekli ortam değişkenlerini ayrıca girin.", en: "Docker Compose multi-service deployments are not supported yet. Compose files are not executed by Nixpacks or Dockerfile; provide the environment variables required by those methods separately.", de: "Docker Compose wird noch nicht unterstützt. Nixpacks und Dockerfile führen Compose-Dateien nicht aus; erforderliche Variablen separat angeben.", fr: "Docker Compose n’est pas encore pris en charge. Nixpacks et Dockerfile n’exécutent pas les fichiers Compose ; renseignez les variables séparément.", zh: "暂不支持 Docker Compose 多服务部署。Nixpacks 和 Dockerfile 不执行 Compose 文件；请单独设置所需环境变量。" })}</p>
      )}
    </fieldset>
  );
}

/** "What we found": the detected project, the method that will be used, and a way to change it. */
export function DetectionCard({ form }: { form: DeploymentForm }) {
  const { t } = usePreferences();
  const [choosing, setChoosing] = useState(false);
  const defaults = form.defaults ?? FALLBACK_DEFAULTS;
  const { method, values } = form;
  const portText = values.isStatic && values.buildPack === "nixpacks" ? null : portSourceText(t, defaults);
  const publishProblem = method === "static" ? publishDirectoryProblem(values.publishDirectory, { allowRoot: values.source === "public" }) : null;

  return (
    <section aria-labelledby="detection-title" data-testid="detection-card" className="space-y-4">
      <div className="rounded-xl border border-panel-border bg-panel-subtle p-4 sm:p-5">
        <h3 id="detection-title" className="flex items-center gap-2 text-sm font-semibold text-fg">
          <CheckCircle2 size={17} className={defaults.detected ? "text-accent" : "text-fg-subtle"} aria-hidden="true" />
          {defaults.detected ? t("dw.foundTitle") : t("dw.headline.unavailable")}
        </h3>
        {defaults.detected && <p className="mt-2 text-sm text-fg-muted">{t(`dw.headline.${defaults.headline}` as TranslationKey)}</p>}
        {defaults.foundLines.length > 0 && (
          <ul aria-label={t("dw.foundLabel")} className="mt-3 flex flex-wrap gap-2">
            {defaults.foundLines.map((key) => (
              <li key={key} className="rounded-full border border-panel-border px-2.5 py-1 text-xs text-fg">{t(CHIP_KEY[key])}</li>
            ))}
          </ul>
        )}
        <p className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-fg-muted">
          <span>{t("dw.rvMethod")}:</span>
          <strong data-testid="selected-method" className="text-fg">{t(METHOD_LABEL[method])}</strong>
          <button
            type="button"
            aria-expanded={choosing}
            aria-controls="method-choices"
            onClick={() => setChoosing((open) => !open)}
            className="text-xs text-accent underline-offset-2 hover:underline"
          >
            {choosing ? t("dw.hideMethod") : t("dw.changeMethod")}
          </button>
        </p>
        {portText && <p data-testid="detected-port" className="mt-2 text-xs text-fg-muted">{portText}</p>}
        {method === "static" && (
          <p className="mt-2 text-xs text-fg-muted">
            {t("dw.publishDirLine")} <code className="font-mono text-fg">{values.publishDirectory || "/dist"}</code> {t("dw.publishDirChange")}
          </p>
        )}
        {publishProblem && (
          <p role="alert" className="mt-2 text-xs text-warning">{publishProblem === "root" ? t("dp.publishDirectoryRoot") : t("err.publishDirectoryInvalid")}</p>
        )}
      </div>
      {choosing && <MethodChoices form={form} />}
      {defaults.composeIgnored && <ComposeNotice method={method} enabled={form.composeEnabled} />}
    </section>
  );
}
