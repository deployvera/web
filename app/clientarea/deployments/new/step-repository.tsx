import { ArrowRight, GitBranch } from "lucide-react";
import { Link } from "react-router";
import { UpgradeLink } from "../../upgrade-link";
import type { ApiService } from "../../../api/client";
import { ApiErrorText } from "../../../api/error-text";
import { usePreferences } from "../../../i18n/context";
import { Field, inputClass } from "./form-field";
import { isSourceReady, type SourceKind } from "./form-values";
import { SourcePanel } from "./source-panels";
import type { DeploymentForm } from "./use-deployment-form";
import { WizardNav } from "./wizard-nav";
import { internalMode } from "../../../lib/internal-mode";
import { SampleAppCard } from "../../sample-app-card";
import { InspectionProgress } from "./inspection-progress";
import { INTERNAL_PUBLIC_LABEL, sourceOptions } from "./source-options";

const tabClass = (active: boolean) =>
  `flex items-center gap-2 rounded-xl border px-4 py-3 text-left text-sm transition-colors ${active ? "border-accent bg-accent/10 text-fg" : "border-panel-border text-panel-muted hover:bg-panel-hover"}`;

function serviceLabel(service: ApiService, pick: ReturnType<typeof usePreferences>["pick"]) {
  const label = service.label?.trim();
  const plan = internalMode ? "" : pick(service.plan_name);
  const serviceNumber = `DV-${service.id.slice(0, 8).toUpperCase()}`;
  const resources = [
    service.cpu_limit ? `${Number(service.cpu_limit)} vCPU` : null,
    service.memory_mb ? `${service.memory_mb} MB RAM` : null,
    service.disk_gb ? `${service.disk_gb} GB disk` : null,
  ].filter(Boolean).join(" · ");
  const name = label ? (plan ? `${label} — ${plan}` : label) : plan;
  return `${name ? `${name} · ` : ""}${serviceNumber}${resources ? ` · ${resources}` : ""}`;
}

function BranchField({ form }: { form: DeploymentForm }) {
  const { t } = usePreferences();
  const { values, update } = form;
  const { branches, loading, manual, setManualBranch } = form.branchLookup;
  return (
    <Field label={t("dp.branch")} hint={t("dp.branchHint")}>
      {branches.length > 0 && !manual ? (
        <select
          value={values.branch}
          onChange={(event) => {
            if (event.target.value === "__manual__") { setManualBranch(true); update({ branch: "" }); }
            else update({ branch: event.target.value });
          }}
          className={`${inputClass} font-mono`}
        >
          {branches.map((candidate) => <option key={candidate} value={candidate}>{candidate}</option>)}
          <option value="__manual__">{t("dp.branchManual")}</option>
        </select>
      ) : (
        <input
          value={values.branch}
          onChange={(event) => { setManualBranch(true); update({ branch: event.target.value }); }}
          placeholder="main"
          className={`${inputClass} font-mono`}
          autoComplete="off"
        />
      )}
      {loading ? <p className="mt-1.5 text-xs text-fg-subtle">{t("dp.branchLoading")}</p> : manual && branches.length > 0 ? (
        <button type="button" onClick={() => setManualBranch(false)} className="mt-1.5 text-xs text-accent hover:underline">{t("dp.branchUseList")}</button>
      ) : null}
    </Field>
  );
}

export function StepRepository({ form, usable, selectedId }: { form: DeploymentForm; usable: ApiService[]; selectedId: string }) {
  const { t, pick } = usePreferences();
  const { values, update, chooseSource, formError, inspecting } = form;
  const { giteaConnectorAvailable, githubState, gitlabState } = form.connections;
  const zipSource = values.source === "zip";
  const selected = usable.find((service) => service.id === selectedId);
  const noSlot = Boolean(selected) && Number(selected?.deployment_count ?? 0) >= Number(selected?.app_quota);
  const ready = isSourceReady(values.source, values.repoUrl);
  const labels: Record<SourceKind, string> = {
    public: internalMode ? pick(INTERNAL_PUBLIC_LABEL) : t("dp.publicRepository"),
    github: t("dp.githubRepository"),
    gitlab: t("dp.gitlabRepository"),
    gitea: t("dp.giteaRepository"),
    zip: t("dw.zipLabel"),
  };
  const tabs = sourceOptions({ internal: internalMode, github: githubState.data, gitlab: gitlabState.data, giteaAvailable: giteaConnectorAvailable, zipAvailable: form.zipCaps !== null })
    .map((option) => ({ ...option, label: labels[option.source] }));
  const sourceHint = internalMode ? undefined : pick({
    tr: "Özel depolar için GitHub veya GitLab'ı bir kez bağla, listeden seç. Herkese açık bir depoyu URL olarak da ekleyebilirsin.",
    en: "Private repositories: connect GitHub or GitLab once and choose from your list. A public repository can be added as a URL.",
    de: "Private Repositories: GitHub oder GitLab einmal verbinden und aus der Liste wählen. Ein öffentliches Repository fügst du als URL hinzu.",
    fr: "Dépôts privés : connectez GitHub ou GitLab une fois et choisissez dans la liste. Un dépôt public s’ajoute par son URL.",
    zh: "私有仓库：一次性连接 GitHub 或 GitLab，然后从列表中选择。公开仓库可直接粘贴其链接。",
  });

  return (
    <div className="space-y-6">
      {usable.length > 1 && (
        <Field label={t("dp.service")} hint={t("dp.serviceHint")}>
          <select value={selectedId} onChange={(event) => update({ serviceId: event.target.value })} className={inputClass}>
            {usable.map((service) => <option key={service.id} value={service.id}>{serviceLabel(service, pick)}</option>)}
          </select>
        </Field>
      )}

      {noSlot && (
        <div role="status" className="flex flex-wrap items-center gap-3 text-sm text-warning">
          <span>{t("dp.quotaFull")}</span>
          {!internalMode && (selected?.plan_id === "container-free"
            ? <UpgradeLink className="nv-btn nv-btn-ghost panel-btn-sm">{t("dp.domainCard.upgrade")}</UpgradeLink>
            : <Link className="nv-btn nv-btn-ghost panel-btn-sm" to="/clientarea/order">{pick({ tr: "Yükselt", en: "Upgrade", de: "Upgrade", fr: "Mettre à niveau", zh: "升级" })}</Link>)}
        </div>
      )}

      <Field label={t("dp.source")} hint={sourceHint}>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {tabs.map((tab) => (
            <button key={tab.source} type="button" aria-pressed={values.source === tab.source} onClick={() => chooseSource(tab.source)} className={tabClass(values.source === tab.source)}>
              {tab.icon && <GitBranch size={17} />} {tab.label}
            </button>
          ))}
        </div>
      </Field>

      <SourcePanel form={form} />
      {!internalMode && selected && !ready && Number(selected.deployment_count ?? 0) === 0 && <SampleAppCard serviceId={selected.id} />}
      {!zipSource && <BranchField form={form} />}

      {formError && <p role="alert" className="text-sm text-danger"><ApiErrorText error={formError} /></p>}

      {inspecting && <InspectionProgress />}

      <WizardNav
        hint={ready ? undefined : t(zipSource ? "dw.zipNeed" : "dw.needRepo")}
        hintId="repository-needed"
        primary={
          <button
            type="submit"
            disabled={!ready || inspecting}
            aria-describedby={ready ? undefined : "repository-needed"}
            className="nv-btn nv-btn-primary inline-flex items-center gap-2 disabled:opacity-60"
          >
            {inspecting ? t("dw.inspecting") : t("dw.continue")}
            {!inspecting && <ArrowRight size={15} aria-hidden="true" />}
          </button>
        }
      />
    </div>
  );
}
