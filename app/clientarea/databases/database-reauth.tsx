import { ShieldCheck, X } from "lucide-react";
import { api, type ReauthIntent } from "../../api/client";
import { apiMessage, type ApiMessage } from "../../api/errors";
import { usePreferences } from "../../i18n/context";

export function DatabaseReauthDialog({
  intent,
  onAuthorized,
  onClose,
  prepareWindow,
  purpose = "database",
}: {
  intent: ReauthIntent;
  onAuthorized: (token: string, preparedWindow: Window | null) => Promise<void>;
  onClose: () => void;
  prepareWindow?: () => Window | null;
}) {
  const { t, pick } = usePreferences();
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ApiMessage | null>(null);

    const preparedWindow = prepareWindow?.() ?? null;
    setBusy(true);
    setError(null);
    try {
      const grant = await api.accountReauth(password, code, intent);
      await onAuthorized(grant.token, preparedWindow);
      onClose();
    } catch (caught) {
      preparedWindow?.close();
      setError(apiMessage(caught));
    } finally {
      setBusy(false);
    }
  };

  return (
        <div className="flex items-start justify-between gap-4">
          <div className="flex min-w-0 gap-3">
            <div>
                  : purpose === "secrets"
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-panel-muted">
                  ? pick({
                      tr: "Bağlantı bilgileri hassastır. Devam etmek için parolanızı, iki adımlı doğrulama açıksa kodunuzu girin.",
                      en: "Database credentials are sensitive. Enter your password and, if enabled, your two-factor code.",
                      zh: "数据库凭据属于敏感信息。请输入密码；若已启用双重验证，也请输入验证码。",
                    })
                  : pick({
                      tr: "Bu işlem hesabınızın güvenliğini etkiler. Parolanızı, iki adımlı doğrulama açıksa kodunuzu girin.",
                      en: "This action affects account security. Enter your password and, if enabled, your two-factor code.",
                      zh: "此操作会影响账户安全。请输入密码；若已启用双重验证，也请输入验证码。",
                    })}
              </p>
            </div>
          </div>
            <X size={16} />
          </button>
        </div>

          <label className="block text-xs font-medium text-panel-muted">
            {t("pc.current")}
          </label>
          </button>
        </form>
      </div>
    </div>
  );
}
