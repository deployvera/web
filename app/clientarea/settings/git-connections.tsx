import { confirmAction } from "../../components/confirmation-dialog";
import { useEffect, useState, type FormEvent } from "react";
import type { Route } from "./+types/git-connections";
import { langFromMatches, metaFor } from "../../i18n/meta";
import { api, databaseReauthIntent, type GitHubStatus, type GitLabStatus } from "../../api/client";
import { apiMessage } from "../../api/errors";
import { AdminUnlockHint } from "../admin-unlock-context";
import { useApi } from "../../api/use-api";
import { usePreferences } from "../../i18n/context";
import { AsyncSection, Card, PageHeader } from "../ui";
import { CheckCircle2, GitBranch, KeyRound, RefreshCw } from "lucide-react";
import { DatabaseReauthDialog } from "../databases/database-reauth";

export function meta({ matches }: Route.MetaArgs) {
  return metaFor("settings", langFromMatches(matches));
}

const inputClass = "w-full rounded-xl border border-panel-border bg-panel-bg px-3.5 py-2.5 text-sm text-fg outline-none transition-colors placeholder:text-fg-subtle focus:border-accent/60";

type OAuthProvider = "github" | "gitlab";

function OAuthConnectionCard({
  provider,
  status,
  busy,
  error,
  errorKey,
  onConnect,
  onDisconnect,
}: {
  provider: OAuthProvider;
  status: GitHubStatus | GitLabStatus;
  busy: boolean;
  error: string | null;
  errorKey?: string | null;
  onConnect: () => void;
  onDisconnect: () => void;
}) {
  const { t, pick } = usePreferences();
  const name = provider === "github" ? "GitHub" : "GitLab";
  const username = provider === "github"
    ? (status as GitHubStatus).login
    : (status as GitLabStatus).username;
  const origin = provider === "gitlab" ? (status as GitLabStatus).origin : null;
  const installUrl = provider === "github" ? (status as GitHubStatus).installUrl : null;

  return (
    <Card className="max-w-3xl overflow-hidden">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-panel-border p-5 sm:p-6">
        <div className="flex min-w-0 items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent/10 text-accent"><GitBranch size={19} /></span>
          <div>
            <h2 className="text-sm font-semibold text-fg">{name}</h2>
            <p className="mt-1 text-xs leading-relaxed text-panel-muted">
              {provider === "github"
                ? pick({ tr: "GitHub hesabınızı bağlayın ve DeployVera’nın erişebileceği depoları yönetin.", en: "Connect your GitHub account and manage which repositories DeployVera can access.", zh: "连接 GitHub 帐户并管理 DeployVera 可访问的仓库。", de: "Verbinden Sie Ihr GitHub-Konto und verwalten Sie den Repository-Zugriff.", fr: "Connectez votre compte GitHub et gérez les dépôts accessibles à DeployVera." })
                : pick({ tr: "GitLab hesabınızı bağlayın; erişim tokenı güvenli biçimde yönetilir.", en: "Connect your GitLab account; its access token is managed securely.", zh: "连接 GitLab 帐户；访问令牌会受到安全管理。", de: "Verbinden Sie Ihr GitLab-Konto; das Zugriffstoken wird sicher verwaltet.", fr: "Connectez votre compte GitLab ; son jeton d’accès est géré de manière sécurisée." })}
            </p>
          </div>
        </div>
        {status.connected ? (
          <span data-tone="green" className="status-pill"><CheckCircle2 size={13} />{pick({ tr: "Bağlı", en: "Connected", zh: "已连接", de: "Verbunden", fr: "Connecté" })}</span>
        ) : (
          <span className="rounded-full border border-panel-border px-3 py-1.5 text-xs text-panel-muted">{pick({ tr: "Bağlı değil", en: "Not connected", zh: "未连接", de: "Nicht verbunden", fr: "Non connecté" })}</span>
        )}
      </div>

      <div className="space-y-4 p-5 sm:p-6">
        {!status.configured && (
          <p role="status" className="rounded-xl border border-warning/25 bg-warning/10 p-3 text-xs leading-relaxed text-warning">
            {provider === "github"
              ? pick({ tr: "GitHub bağlantısı API tarafında yapılandırılmamış. DeployVera yöneticisi kontrol etmeli.", en: "GitHub is not configured in the API. A DeployVera administrator must check the server settings.", zh: "API 尚未配置 GitHub。请联系 DeployVera 管理员检查服务器设置。", de: "GitHub ist in der API nicht konfiguriert. Ein DeployVera-Administrator muss die Servereinstellungen prüfen.", fr: "GitHub n’est pas configuré dans l’API. Un administrateur DeployVera doit vérifier les paramètres." })
              : pick({ tr: "GitLab bağlantısı API tarafında yapılandırılmamış. DeployVera yöneticisi kontrol etmeli.", en: "GitLab is not configured in the API. A DeployVera administrator must check the server settings.", zh: "API 尚未配置 GitLab。请联系 DeployVera 管理员检查服务器设置。", de: "GitLab ist in der API nicht konfiguriert. Ein DeployVera-Administrator muss die Servereinstellungen prüfen.", fr: "GitLab n’est pas configuré dans l’API. Un administrateur DeployVera doit vérifier les paramètres." })}
          </p>
        )}
        {status.connected && username && (
          <div className="rounded-xl border border-panel-border bg-elev px-4 py-3">
            <p className="text-[11px] uppercase tracking-wide text-panel-muted">{pick({ tr: `Bağlı ${name} hesabı`, en: `Connected ${name} account`, zh: `已连接的 ${name} 帐户`, de: `Verbundenes ${name}-Konto`, fr: `Compte ${name} connecté` })}</p>
            <p className="mt-1 text-sm font-medium text-fg">@{username}</p>
            {origin && <p className="mt-1 text-xs text-panel-muted">{origin}</p>}
          </div>
        )}
        {status.connected && installUrl && (
          <a href={installUrl} target="_blank" rel="noreferrer" className="inline-flex text-xs text-accent hover:underline">
            {pick({ tr: "GitHub depo erişimini yönet", en: "Manage GitHub repository access", zh: "管理 GitHub 仓库访问权限", de: "GitHub-Repositoryzugriff verwalten", fr: "Gérer l’accès aux dépôts GitHub" })}
          </a>
        )}
        {error && <p role="alert" className="text-xs text-danger">{error}<AdminUnlockHint errorKey={errorKey ?? undefined} /></p>}
        <div className="flex flex-wrap gap-2">
          {!status.connected ? (
            <button type="button" disabled={!status.configured || busy} onClick={onConnect} className={`nv-btn ${provider === "github" ? "nv-btn-primary" : "nv-btn-ghost"} inline-flex items-center gap-2 disabled:cursor-not-allowed disabled:opacity-50`}>
              <RefreshCw size={15} className={busy ? "motion-safe:animate-spin" : ""} />
              {busy ? pick({ tr: "Bağlanıyor…", en: "Connecting…", zh: "正在连接…", de: "Verbindung wird hergestellt…", fr: "Connexion…" }) : pick({ tr: `${name} ile bağlan (OAuth)`, en: `Connect ${name} (OAuth)`, zh: `通过 OAuth 连接 ${name}`, de: `${name} verbinden (OAuth)`, fr: `Connecter ${name} (OAuth)` })}
            </button>
          ) : (
            <button type="button" disabled={busy} onClick={onDisconnect} className="nv-btn nv-btn-ghost inline-flex items-center gap-2 font-medium hover:border-danger/40 hover:text-danger disabled:opacity-50">
              <GitBranch size={15} />
              {busy ? pick({ tr: "İşleniyor…", en: "Working…", zh: "处理中…", de: "Wird verarbeitet…", fr: "Traitement…" }) : pick({ tr: "Bağlantıyı kes", en: "Disconnect", zh: "断开连接", de: "Verbindung trennen", fr: "Déconnecter" })}
            </button>
          )}
        </div>
        {!status.connected && <p className="text-xs leading-relaxed text-panel-muted">{pick({ tr: "Token veya geliştirici uygulaması oluşturmanız gerekmez. Git sağlayıcınızın izin ekranından bağlantıyı onaylayın.", en: "You do not need to create a token or developer app. Approve the connection on your Git provider’s authorization screen.", de: "Sie müssen weder Token noch Entwickler-App erstellen. Bestätigen Sie die Verbindung beim Git-Anbieter.", fr: "Aucun jeton ni application développeur à créer. Autorisez la connexion auprès de votre fournisseur Git.", zh: "无需自行创建令牌或开发者应用。在 Git 提供商的授权页面确认连接即可。" })}</p>}
        {status.connected && <p className="text-xs leading-relaxed text-panel-muted">{pick({ tr: "Bağlantıyı kesmek kayıtlı OAuth yetkisini kaldırır; mevcut dağıtım kayıtları silinmez.", en: "Disconnecting revokes the saved OAuth connection; existing deployments are not deleted.", zh: "断开连接会移除已保存的 OAuth 授权；不会删除现有部署。", de: "Beim Trennen wird die gespeicherte OAuth-Verbindung entfernt; bestehende Bereitstellungen bleiben erhalten.", fr: "La déconnexion supprime l’autorisation OAuth enregistrée ; les déploiements existants ne sont pas supprimés." })}</p>}
      </div>
    </Card>
  );
}

export default function GitConnections() {
  const { t, pick } = usePreferences();
  const state = useApi(() => api.giteaStatus().then(({ gitea }) => gitea), []);
  const githubState = useApi(() => api.githubStatus().then(({ github }) => github), []);
  const gitlabState = useApi(() => api.gitlabStatus().then(({ gitlab }) => gitlab), []);
  const [token, setToken] = useState("");
  const [busy, setBusy] = useState(false);
  const [giteaOAuthBusy, setGiteaOAuthBusy] = useState(false);
  const [oauthBusy, setOauthBusy] = useState<OAuthProvider | null>(null);
  const [disconnectProvider, setDisconnectProvider] = useState<OAuthProvider | null>(null);
  const [providerError, setProviderError] = useState<{ provider: OAuthProvider; message: string; key: string } | null>(null);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorKey, setErrorKey] = useState<string | null>(null);

  // Sağlayıcıya yönlendirdikten sonra tarayıcının "geri" düğmesi sayfayı
  // bfcache'ten AYNI React durumuyla geri getirir; "Bağlanıyor…" düğmesi
  // sonsuza dek devre dışı kalırdı.
  useEffect(() => {
    const onPageShow = (event: PageTransitionEvent) => {
      if (!event.persisted) return;
      setOauthBusy(null);
      setGiteaOAuthBusy(false);
    };
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, []);

  const connect = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!token.trim() || busy) return;
    setBusy(true);
    setError(null);
    setErrorKey(null);
    setSaved(false);
    try {
      await api.giteaConnectWithToken(token.trim());
      setToken("");
      setSaved(true);
      await state.reload();
    } catch (caught) {
      const message = apiMessage(caught);
      setError(t(message.key, message.vars));
      setErrorKey(message.key);
    } finally {
      setBusy(false);
    }
  };

  const connectOAuth = async (provider: OAuthProvider) => {
    setOauthBusy(provider);
    setProviderError(null);
    try {
      const { url } = provider === "github" ? await api.githubConnect() : await api.gitlabConnect();
      window.location.assign(url);
    } catch (caught) {
      const message = apiMessage(caught);
      setProviderError({ provider, message: t(message.key, message.vars), key: message.key });
      setOauthBusy(null);
    }
  };

  const connectGiteaOAuth = async () => {
    const gitea = state.data;
    if (!gitea || !gitea.configured || !gitea.connectorAllowed || giteaOAuthBusy) return;
    const legacy = !gitea.supportsGranularScopes;
    if (legacy && !(gitea.legacyOAuthAvailable && (await confirmAction(t("dp.giteaLegacyOAuthConfirm"))))) return;
    setGiteaOAuthBusy(true);
    setError(null);
    setErrorKey(null);
    try {
      const { url } = await api.giteaConnect(legacy);
      window.location.assign(url);
    } catch (caught) {
      const message = apiMessage(caught);
      setError(t(message.key, message.vars));
      setErrorKey(message.key);
      setGiteaOAuthBusy(false);
    }
  };

  const disconnectOAuth = async (reauthToken: string) => {
    if (disconnectProvider === "github") {
      await api.githubDisconnect(reauthToken);
      await githubState.reload();
    } else if (disconnectProvider === "gitlab") {
      await api.gitlabDisconnect(reauthToken);
      await gitlabState.reload();
    }
    setProviderError(null);
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title={pick({ tr: "Git bağlantıları", en: "Git connections", zh: "Git 连接", de: "Git-Verbindungen", fr: "Connexions Git" })}
        description={pick({ tr: "Kaynak kodu sağlayıcılarınızı dağıtım oluşturmadan yönetin.", en: "Manage your source-code providers without starting a deployment.", zh: "无需创建部署即可管理代码托管服务。", de: "Verwalten Sie Ihre Codeanbieter ohne eine Bereitstellung zu starten.", fr: "Gérez vos fournisseurs de code sans lancer de déploiement." })}
      />

      <div className="space-y-4">
        <AsyncSection state={githubState}>
          {(github) => <OAuthConnectionCard provider="github" status={github} busy={oauthBusy === "github"} error={providerError?.provider === "github" ? providerError.message : null} errorKey={providerError?.provider === "github" ? providerError.key : null} onConnect={() => void connectOAuth("github")} onDisconnect={async () => {
            if ((await confirmAction(t("dp.githubDisconnectConfirm")))) setDisconnectProvider("github");
          }} />}
        </AsyncSection>
        <AsyncSection state={gitlabState}>
          {(gitlab) => <OAuthConnectionCard provider="gitlab" status={gitlab} busy={oauthBusy === "gitlab"} error={providerError?.provider === "gitlab" ? providerError.message : null} errorKey={providerError?.provider === "gitlab" ? providerError.key : null} onConnect={() => void connectOAuth("gitlab")} onDisconnect={async () => {
            if ((await confirmAction(t("dp.gitlabDisconnectConfirm")))) setDisconnectProvider("gitlab");
          }} />}
        </AsyncSection>
      </div>

      {state.data?.connectorAllowed === true && <AsyncSection state={state}>
        {(gitea) => (
          <Card className="max-w-3xl overflow-hidden">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-panel-border p-5 sm:p-6">
              <div className="flex min-w-0 items-start gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent/10 text-accent"><GitBranch size={19} /></span>
                <div>
                  <h2 className="text-sm font-semibold text-fg">Gitea</h2>
                  <p className="mt-1 text-xs leading-relaxed text-panel-muted">
                    {pick({ tr: "Hesabınız, kendi Gitea erişim tokenınızla bağlanır. Token DeployVera’da şifreli saklanır; parola yerine token kullanın.", en: "Connect with your own Gitea access token. DeployVera stores it encrypted; use a token instead of your password.", zh: "使用您自己的 Gitea 访问令牌进行连接。令牌会在 DeployVera 中加密保存；请勿使用密码。", de: "Verbinden Sie Ihr Gitea-Konto mit einem eigenen Zugriffstoken. DeployVera speichert es verschlüsselt; verwenden Sie kein Passwort.", fr: "Connectez votre compte avec votre propre jeton Gitea. DeployVera le stocke de manière chiffrée ; n’utilisez pas votre mot de passe." })}
                  </p>
                </div>
              </div>
              {gitea.connected ? (
                <span data-tone="green" className="status-pill"><CheckCircle2 size={13} />{pick({ tr: "Kayıtlı bağlantı", en: "Connection saved", zh: "已保存连接", de: "Verbindung gespeichert", fr: "Connexion enregistrée" })}</span>
              ) : (
                <span className="rounded-full border border-panel-border px-3 py-1.5 text-xs text-panel-muted">{pick({ tr: "Bağlı değil", en: "Not connected", zh: "未连接", de: "Nicht verbunden", fr: "Non connecté" })}</span>
              )}
            </div>

            <div className="space-y-5 p-5 sm:p-6">
              {gitea.connected && (
                <div className="rounded-xl border border-panel-border bg-elev px-4 py-3">
                  <p className="text-[11px] uppercase tracking-wide text-panel-muted">{pick({ tr: "Bağlı Gitea hesabı", en: "Connected Gitea account", zh: "已连接的 Gitea 帐户", de: "Verbundenes Gitea-Konto", fr: "Compte Gitea connecté" })}</p>
                  <p className="mt-1 text-sm font-medium text-fg">@{gitea.username}</p>
                </div>
              )}

              {gitea.needsReconnect && (
                <p role="alert" className="rounded-xl border border-danger/25 bg-danger/10 p-3 text-xs leading-relaxed text-danger">
                  {pick({ tr: "Gitea erişim bilgisi artık çalışmıyor. OAuth ile yeniden bağlanın veya yeni PAT tokenı doğrulayın; mevcut dağıtımlarınız silinmez.", en: "The saved Gitea credential no longer works. Reconnect with OAuth or verify a new PAT; existing deployments will remain.", zh: "已保存的 Gitea 凭据已失效。请使用 OAuth 重新连接或验证新的 PAT；现有部署不会被删除。", de: "Die gespeicherten Gitea-Zugangsdaten funktionieren nicht mehr. Verbinden Sie sich erneut per OAuth oder prüfen Sie ein neues PAT; bestehende Deployments bleiben erhalten.", fr: "Les identifiants Gitea enregistrés ne fonctionnent plus. Reconnectez-vous avec OAuth ou vérifiez un nouveau PAT ; les déploiements existants seront conservés." })}
                </p>
              )}

              {!gitea.configured && (
                <p role="status" className="rounded-xl border border-warning/25 bg-warning/10 p-3 text-xs leading-relaxed text-warning">
                  {pick({ tr: "Gitea sunucu bağlantısı API tarafında yapılandırılmamış. Bu ayarı DeployVera yöneticisi kontrol etmeli.", en: "The Gitea server connection is not configured in the API. A DeployVera administrator must check the server settings.", zh: "API 尚未配置 Gitea 服务器连接。请联系 DeployVera 管理员检查服务器设置。", de: "Die Gitea-Serververbindung ist in der API nicht konfiguriert. Ein DeployVera-Administrator muss die Servereinstellungen prüfen.", fr: "La connexion au serveur Gitea n’est pas configurée dans l’API. Un administrateur DeployVera doit vérifier les paramètres." })}
                </p>
              )}
              {gitea.configured && !gitea.connectorAllowed && (
                <p role="alert" className="rounded-xl border border-warning/25 bg-warning/10 p-3 text-xs leading-relaxed text-warning">
                  {pick({ tr: "Bu hesap için Gitea connector izni kapalı. Tokenı girmeden önce yetkinizin açıldığını ve API’nin güncel olduğunu doğrulayın.", en: "The Gitea connector is not enabled for this account. Before entering a token, confirm your access is enabled and the API is up to date.", zh: "此帐户未启用 Gitea 连接器。输入令牌前，请确认权限已启用且 API 已更新。", de: "Der Gitea-Connector ist für dieses Konto nicht aktiviert. Prüfen Sie vor der Token-Eingabe Ihre Berechtigung und den API-Stand.", fr: "Le connecteur Gitea n’est pas activé pour ce compte. Avant de saisir un jeton, vérifiez votre autorisation et la version de l’API." })}
                </p>
              )}

              {gitea.configured && gitea.connectorAllowed && (gitea.supportsGranularScopes || gitea.legacyOAuthAvailable) && (
                <div className="space-y-2 rounded-xl border border-panel-border bg-elev p-4">
                  <div>
                    <p className="text-sm font-medium text-fg">{pick({ tr: "OAuth ile bağlan", en: "Connect with OAuth", zh: "使用 OAuth 连接", de: "Mit OAuth verbinden", fr: "Se connecter avec OAuth" })}</p>
                    <p className="mt-1 text-xs leading-relaxed text-panel-muted">
                      {pick({ tr: "Gitea OAuth tokenları sürelidir; DeployVera yenileme tokenını güvenli saklayıp süresi dolmadan otomatik yeniler.", en: "Gitea OAuth tokens expire; DeployVera stores the refresh token securely and renews access automatically.", zh: "Gitea OAuth 令牌会过期；DeployVera 会安全保存刷新令牌并自动续期。", de: "Gitea-OAuth-Tokens laufen ab; DeployVera speichert das Refresh-Token sicher und erneuert den Zugriff automatisch.", fr: "Les jetons OAuth Gitea expirent ; DeployVera stocke le jeton de renouvellement de manière sécurisée et renouvelle l’accès automatiquement." })}
                    </p>
                  </div>
                  <button type="button" disabled={giteaOAuthBusy} onClick={() => void connectGiteaOAuth()} className="inline-flex items-center gap-2 rounded-full border border-panel-border px-4 py-2 text-sm font-medium text-fg transition-colors hover:border-accent/50 disabled:opacity-50">
                    <RefreshCw size={15} className={giteaOAuthBusy ? "motion-safe:animate-spin" : ""} />
                    {giteaOAuthBusy
                      ? pick({ tr: "Gitea’ya yönlendiriliyor…", en: "Redirecting to Gitea…", zh: "正在跳转到 Gitea…", de: "Weiterleitung zu Gitea…", fr: "Redirection vers Gitea…" })
                      : gitea.connected
                        ? pick({ tr: "OAuth ile yeniden bağla", en: "Reconnect with OAuth", zh: "使用 OAuth 重新连接", de: "Erneut mit OAuth verbinden", fr: "Reconnecter avec OAuth" })
                        : pick({ tr: "Gitea OAuth hesabını bağla", en: "Connect Gitea OAuth account", zh: "连接 Gitea OAuth 帐户", de: "Gitea-OAuth-Konto verbinden", fr: "Connecter le compte OAuth Gitea" })}
                  </button>
                </div>
              )}

              <form onSubmit={(event) => void connect(event)} className="space-y-3">
                <label htmlFor="gitea-access-token" className="flex items-center gap-2 text-xs font-medium text-panel-muted"><KeyRound size={14} />{pick({ tr: "Gitea erişim tokenı", en: "Gitea access token", zh: "Gitea 访问令牌", de: "Gitea-Zugriffstoken", fr: "Jeton d’accès Gitea" })}</label>
                <input
                  id="gitea-access-token"
                  className={inputClass}
                  type="password"
                  autoComplete="new-password"
                  spellCheck={false}
                  value={token}
                  onChange={(event) => setToken(event.target.value)}
                  placeholder={pick({ tr: "Tokenı buraya yapıştırın", en: "Paste your token here", zh: "在此粘贴令牌", de: "Token hier einfügen", fr: "Collez le jeton ici" })}
                  disabled={!gitea.configured || !gitea.connectorAllowed || busy}
                />
                <p className="text-xs leading-relaxed text-panel-muted">
                  {pick({ tr: "Gitea → Ayarlar → Uygulamalar bölümünden oluşturun. Depo listeleme ve klonlama için hesap/depo okuma izni yeterlidir; webhook için ayrıca depo yazma ve yönetici yetkisi gerekir.", en: "Create it in Gitea → Settings → Applications. Account/repository read access is enough to list and clone repositories; webhooks also need repository write and admin access.", zh: "在 Gitea → 设置 → 应用中创建。列出和克隆仓库需要帐户/仓库读取权限；Webhook 还需要仓库写入和管理员权限。", de: "Erstellen Sie ihn unter Gitea → Einstellungen → Anwendungen. Lesezugriff genügt zum Auflisten und Klonen; Webhooks benötigen zusätzlich Schreib- und Adminrechte.", fr: "Créez-le dans Gitea → Paramètres → Applications. La lecture suffit pour lister et cloner ; les webhooks nécessitent aussi l’écriture et les droits administrateur." })}
                </p>
                {error && <p role="alert" className="text-xs text-danger">{error}<AdminUnlockHint errorKey={errorKey ?? undefined} /></p>}
                {saved && <p role="status" className="text-xs text-success">{pick({ tr: "Gitea hesabı bağlandı. Artık yeni dağıtım oluşturmadan depolarınızı kullanabilirsiniz.", en: "Gitea account connected. You can now use its repositories without creating a deployment.", zh: "Gitea 帐户已连接。现在无需创建部署即可使用其仓库。", de: "Gitea-Konto verbunden. Sie können die Repositorys jetzt ohne Bereitstellung verwenden.", fr: "Compte Gitea connecté. Vous pouvez utiliser ses dépôts sans créer de déploiement." })}</p>}
                <button
                  type="submit"
                  disabled={!token.trim() || !gitea.configured || !gitea.connectorAllowed || busy}
                  className="nv-btn nv-btn-ghost inline-flex items-center gap-2 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <RefreshCw size={15} className={busy ? "motion-safe:animate-spin" : ""} />
                  {busy
                    ? pick({ tr: "Bağlanıyor…", en: "Connecting…", zh: "正在连接…", de: "Verbindung wird hergestellt…", fr: "Connexion…" })
                    : gitea.connected
                      ? pick({ tr: "Tokenı doğrula ve yenile", en: "Verify and replace token", zh: "验证并更新令牌", de: "Token prüfen und ersetzen", fr: "Vérifier et remplacer le jeton" })
                      : pick({ tr: "Gitea hesabını bağla", en: "Connect Gitea account", zh: "连接 Gitea 帐户", de: "Gitea-Konto verbinden", fr: "Connecter le compte Gitea" })}
                </button>
              </form>
            </div>
          </Card>
        )}
      </AsyncSection>}
      {disconnectProvider && (
        <DatabaseReauthDialog
          purpose="security"
          intent={disconnectProvider === "github" ? databaseReauthIntent.githubDisconnect() : databaseReauthIntent.gitlabDisconnect()}
          onClose={() => setDisconnectProvider(null)}
          onAuthorized={async (reauthToken) => { await disconnectOAuth(reauthToken); }}
        />
      )}
    </div>
  );
}
