import { GitBranch, LogOut } from "lucide-react";
import { usePreferences } from "../../../i18n/context";
import { Field, inputClass } from "./form-field";
import { RepositoryPicker } from "./repository-picker";
import type { DeploymentForm } from "./use-deployment-form";
import { internalMode } from "../../../lib/internal-mode";
import { INTERNAL_PUBLIC_HINT, INTERNAL_PUBLIC_PLACEHOLDER } from "./source-options";
import { ZipPanel } from "./zip-panel";

const connectButtonClass = "mt-4 inline-flex items-center gap-2 rounded-full border border-line-strong px-5 py-2 text-sm font-medium text-fg hover:border-fg";
/** One-click provider connection: the first thing an agency with private repositories has to do. */
const primaryConnectClass = "nv-btn nv-btn-primary mt-4 inline-flex items-center gap-2";
const disconnectClass = "inline-flex items-center gap-1.5 text-xs text-panel-muted transition-colors hover:text-danger disabled:opacity-50";

/** Repository address input shared by every provider panel (paste a URL instead of picking). */
function RepositoryUrlField({ form, placeholder, hint, label }: { form: DeploymentForm; placeholder: string; hint?: string; label?: string }) {
  const { t } = usePreferences();
  const { values, update, repoError, setRepoError } = form;
  return (
    <Field label={label ?? t("dp.repoUrl")} hint={hint} error={repoError ? t(repoError) : undefined}>
      <input
        type="url"
        aria-label={t("dp.repoUrl")}
        value={values.repoUrl}
        onChange={(event) => { update({ repoUrl: event.target.value }); setRepoError(null); }}
        placeholder={placeholder}
        className={`${inputClass} font-mono`}
        autoComplete="off"
      />
    </Field>
  );
}

function PublicPanel({ form }: { form: DeploymentForm }) {
  const { t, pick } = usePreferences();
  return internalMode
    ? <RepositoryUrlField form={form} hint={pick(INTERNAL_PUBLIC_HINT)} placeholder={INTERNAL_PUBLIC_PLACEHOLDER} />
    : <RepositoryUrlField form={form} hint={t("dp.repoHint")} placeholder={t("dp.repoPlaceholder")} />;
}

function GitHubPanel({ form }: { form: DeploymentForm }) {
  const { t, pick } = usePreferences();
  const { githubState: state, githubPending, connectGitHub, disconnectGitHub } = form.connections;
  if (!state.data?.connected) {
    return (
      <div className="rounded-xl border border-panel-border bg-panel-bg p-5">
        <p className="text-sm text-panel-muted">{state.data?.configured ? t("dp.githubConnectLead") : t("dp.githubNotConfigured")}</p>
        {state.data?.configured && (
          <button type="button" onClick={() => void connectGitHub()} className={primaryConnectClass}>
            <GitBranch size={16} /> {t("dp.githubConnect")}
          </button>
        )}
      </div>
    );
  }
  return (
    <div className="space-y-3">
      <p className="text-sm text-panel-muted">{t("dp.githubConnectedAs")} <strong className="text-fg">@{state.data.login}</strong></p>
      <RepositoryPicker provider="github" value={form.values.repoUrl} onSelect={(repository) => form.selectRepository(repository.htmlUrl, repository.defaultBranch)} />
      <RepositoryUrlField
        form={form}
        placeholder="https://github.com/owner/repository"
        hint={pick({
          tr: "Listeden seçebilir veya GitHub depo bağlantısını yapıştırabilirsin. Gizli depolar için bağlı hesabının ve GitHub uygulamasının erişim izni gerekir.",
          en: "Select a repository or paste its GitHub URL. Private repositories require access through your connected account and the GitHub App.",
          de: "Wählen Sie ein Repository oder fügen Sie seine GitHub URL ein. Private Repositories benötigen Zugriff über Ihr angeschlossenes Konto und die GitHub App.",
          fr: "Sélectionnez un dépôt ou collez son URL GitHub. Les dépôts privés nécessitent un accès via votre compte connecté et l'application GitHub.",
          zh: "从列表中选择或粘贴 GitHub 仓库链接。私有仓库需要已连接账户和 GitHub 应用的访问权限。",
        })}
      />
      <div className="flex flex-wrap items-center gap-4">
        {state.data.installUrl && (
          <a href={state.data.installUrl} target="_blank" rel="noreferrer" className="inline-flex text-xs text-accent hover:underline">{t("dp.githubManageAccess")}</a>
        )}
        <button type="button" disabled={githubPending} onClick={() => void disconnectGitHub()} className={disconnectClass}>
          <LogOut size={14} /> {githubPending ? t("common.loading") : t("dp.githubUseAnother")}
        </button>
      </div>
    </div>
  );
}

function GitLabPanel({ form }: { form: DeploymentForm }) {
  const { t } = usePreferences();
  const { gitlabState: state, gitlabPending, connectGitLab, disconnectGitLab } = form.connections;
  if (!state.data?.connected) {
    return (
      <div className="rounded-xl border border-panel-border bg-panel-bg p-5">
        <p className="text-sm text-panel-muted">{state.data?.configured ? t("dp.gitlabConnectLead") : t("dp.gitlabNotConfigured")}</p>
        {state.data?.configured && (
          <button type="button" onClick={() => void connectGitLab()} className={primaryConnectClass}>
            <GitBranch size={16} /> {t("dp.gitlabConnect")}
          </button>
        )}
      </div>
    );
  }
  return (
    <div className="space-y-3">
      <p className="text-sm text-panel-muted">{t("dp.gitlabConnectedAs")} <strong className="text-fg">@{state.data.username}</strong></p>
      <RepositoryPicker provider="gitlab" value={form.values.repoUrl} onSelect={(repository) => form.selectRepository(repository.htmlUrl, repository.defaultBranch)} />
      <RepositoryUrlField form={form} placeholder="https://gitlab.com/group/repository" hint={t("dp.gitlabRepoPasteHint")} />
      <button type="button" disabled={gitlabPending} onClick={() => void disconnectGitLab()} className={disconnectClass}>
        <LogOut size={14} /> {gitlabPending ? t("common.loading") : t("dp.gitlabUseAnother")}
      </button>
    </div>
  );
}

function GiteaPanel({ form }: { form: DeploymentForm }) {
  const { t } = usePreferences();
  const { giteaState: state, giteaToken, setGiteaToken, connectGitea, connectGiteaWithToken, disconnectGitea } = form.connections;
  if (state.data?.connected) {
    return (
      <div className="space-y-3">
        <p className="text-sm text-panel-muted">{t("dp.giteaConnectedAs")} <strong className="text-fg">@{state.data.username}</strong></p>
        <RepositoryPicker
          provider="gitea"
          value={form.values.repoUrl}
          onSelect={(repository) => form.selectRepository(repository.htmlUrl, repository.defaultBranch)}
          onClear={form.clearRepository}
        />
        <RepositoryUrlField form={form} placeholder={`${state.data.origin}/owner/repository`} hint={t("dp.giteaRepoPasteHint")} />
        <button type="button" disabled={form.pending} onClick={() => void disconnectGitea()} className={disconnectClass}>
          <LogOut size={14} /> {t("dp.giteaUseAnother")}
        </button>
      </div>
    );
  }
  return (
    <div className="rounded-xl border border-panel-border bg-panel-bg p-5">
      <p className="text-sm text-panel-muted">{state.data?.personalTokenAvailable ? t("dp.giteaConnectLead") : t("dp.giteaNotConfigured")}</p>
      {state.data?.configured && (state.data.supportsGranularScopes || state.data.legacyOAuthAvailable) && (
        <button type="button" onClick={() => void connectGitea()} className={connectButtonClass}>
          <GitBranch size={16} /> {t("dp.giteaConnect")}
        </button>
      )}
      {state.data?.configured && !state.data.supportsGranularScopes && <p role="status" className="mt-3 text-xs text-warning">{t("dp.giteaScopesUnsupported")}</p>}
      <div className="mt-4 space-y-3 border-t border-panel-border pt-4">
        <p className="text-xs leading-relaxed text-panel-muted">{t("dp.giteaPatHint")}</p>
        <Field label={t("dp.giteaPatLabel")}>
          <input type="password" autoComplete="off" value={giteaToken} onChange={(event) => setGiteaToken(event.target.value)} className={`${inputClass} font-mono`} />
        </Field>
        <button
          type="button"
          disabled={form.pending || !giteaToken.trim()}
          onClick={() => void connectGiteaWithToken()}
          className="inline-flex items-center gap-2 rounded-full border border-line-strong px-5 py-2 text-sm font-medium text-fg hover:border-fg disabled:opacity-50"
        >
          <GitBranch size={16} /> {t("dp.giteaPatConnect")}
        </button>
      </div>
    </div>
  );
}

/** The panel for the chosen provider tab: URL field, connected picker, or connect prompt. */
export function SourcePanel({ form }: { form: DeploymentForm }) {
  const { t } = usePreferences();
  const { source } = form.values;
  const { githubState, gitlabState, giteaState, giteaConnectorAvailable } = form.connections;
  if (source === "public") return <PublicPanel form={form} />;
  if (source === "zip") return <ZipPanel zip={form.zip} caps={form.zipCaps} />;
  const loading = (source === "github" && githubState.loading) || (source === "gitlab" && gitlabState.loading) || (source === "gitea" && giteaState.loading);
  if (loading) return <p className="text-sm text-panel-muted">{t("common.loading")}</p>;
  if (source === "github") return <GitHubPanel form={form} />;
  if (source === "gitlab") return <GitLabPanel form={form} />;
  return giteaConnectorAvailable ? <GiteaPanel form={form} /> : null;
}
