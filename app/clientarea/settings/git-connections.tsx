import type { Route } from "./+types/git-connections";
import { langFromMatches, metaFor } from "../../i18n/meta";
import { apiMessage } from "../../api/errors";
import { useApi } from "../../api/use-api";
import { usePreferences } from "../../i18n/context";
import { AsyncSection, Card, PageHeader } from "../ui";
import { CheckCircle2, GitBranch, KeyRound, RefreshCw } from "lucide-react";

export function meta({ matches }: Route.MetaArgs) {
  return metaFor("settings", langFromMatches(matches));
}


export default function GitConnections() {
  const { t, pick } = usePreferences();
  const state = useApi(() => api.giteaStatus().then(({ gitea }) => gitea), []);
  const [token, setToken] = useState("");
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const connect = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!token.trim() || busy) return;
    setBusy(true);
    setError(null);
    setSaved(false);
    try {
      await api.giteaConnectWithToken(token.trim());
      setToken("");
      setSaved(true);
      await state.reload();
    } catch (caught) {
      const message = apiMessage(caught);
      setError(t(message.key, message.vars));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title={pick({ tr: "Git bağlantıları", en: "Git connections", zh: "Git 连接", de: "Git-Verbindungen", fr: "Connexions Git" })}
        description={pick({ tr: "Kaynak kodu sağlayıcılarınızı dağıtım oluşturmadan yönetin.", en: "Manage your source-code providers without starting a deployment.", zh: "无需创建部署即可管理代码托管服务。", de: "Verwalten Sie Ihre Codeanbieter ohne eine Bereitstellung zu starten.", fr: "Gérez vos fournisseurs de code sans lancer de déploiement." })}
      />

        {(gitea) => (
          <Card className="max-w-3xl overflow-hidden">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-panel-border p-5 sm:p-6">
              <div className="flex min-w-0 items-start gap-3">
                <div>
                  <h2 className="text-sm font-semibold text-fg">Gitea</h2>
                  <p className="mt-1 text-xs leading-relaxed text-panel-muted">
                    {pick({ tr: "Hesabınız, kendi Gitea erişim tokenınızla bağlanır. Token DeployVera’da şifreli saklanır; parola yerine token kullanın.", en: "Connect with your own Gitea access token. DeployVera stores it encrypted; use a token instead of your password.", zh: "使用您自己的 Gitea 访问令牌进行连接。令牌会在 DeployVera 中加密保存；请勿使用密码。", de: "Verbinden Sie Ihr Gitea-Konto mit einem eigenen Zugriffstoken. DeployVera speichert es verschlüsselt; verwenden Sie kein Passwort.", fr: "Connectez votre compte avec votre propre jeton Gitea. DeployVera le stocke de manière chiffrée ; n’utilisez pas votre mot de passe." })}
                  </p>
                </div>
              </div>
              {gitea.connected ? (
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

              {!gitea.configured && (
                  {pick({ tr: "Gitea sunucu bağlantısı API tarafında yapılandırılmamış. Bu ayarı DeployVera yöneticisi kontrol etmeli.", en: "The Gitea server connection is not configured in the API. A DeployVera administrator must check the server settings.", zh: "API 尚未配置 Gitea 服务器连接。请联系 DeployVera 管理员检查服务器设置。", de: "Die Gitea-Serververbindung ist in der API nicht konfiguriert. Ein DeployVera-Administrator muss die Servereinstellungen prüfen.", fr: "La connexion au serveur Gitea n’est pas configurée dans l’API. Un administrateur DeployVera doit vérifier les paramètres." })}
                </p>
              )}
              {gitea.configured && !gitea.connectorAllowed && (
                  {pick({ tr: "Bu hesap için Gitea connector izni kapalı. Tokenı girmeden önce yetkinizin açıldığını ve API’nin güncel olduğunu doğrulayın.", en: "The Gitea connector is not enabled for this account. Before entering a token, confirm your access is enabled and the API is up to date.", zh: "此帐户未启用 Gitea 连接器。输入令牌前，请确认权限已启用且 API 已更新。", de: "Der Gitea-Connector ist für dieses Konto nicht aktiviert. Prüfen Sie vor der Token-Eingabe Ihre Berechtigung und den API-Stand.", fr: "Le connecteur Gitea n’est pas activé pour ce compte. Avant de saisir un jeton, vérifiez votre autorisation et la version de l’API." })}
                </p>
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
                <button
                  type="submit"
                  disabled={!token.trim() || !gitea.configured || !gitea.connectorAllowed || busy}
                >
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
    </div>
  );
}
