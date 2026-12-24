import { useEffect, useId, useRef, useState } from "react";
import { ShieldCheck, X } from "lucide-react";
import { api, type ReauthIntent } from "../../api/client";
import { REAUTH_WINDOW_TOKEN, hasReauthWindowFor } from "../../api/reauth-window";
import { isTailnetSession } from "../../api/session";
import { apiMessage, type ApiMessage } from "../../api/errors";
import { ApiErrorText } from "../../api/error-text";
import { usePreferences } from "../../i18n/context";
import OtpInput, { EMPTY_OTP } from "../../auth/otp-input";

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
  purpose?: "database" | "security" | "secrets" | "logs";
}) {
  const { t, pick } = usePreferences();
  const titleId=useId();
  const previousFocus=useRef<HTMLElement|null>(typeof document==="undefined"?null:document.activeElement as HTMLElement);
  useEffect(()=>()=>previousFocus.current?.focus(),[]);
  const [password, setPassword] = useState("");
  const [digits, setDigits] = useState(EMPTY_OTP);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ApiMessage | null>(null);
  // Açık pencere içinde şifre sorulmaz; sunucu pencereyi kabul etmezse istek hata verir ve pencere düşer.
  const [windowOpen] = useState(() => isTailnetSession() || (!prepareWindow && hasReauthWindowFor(intent)));
  useEffect(() => {
    if (!windowOpen) return;
    const tab = prepareWindow?.() ?? null;
    onAuthorized(REAUTH_WINDOW_TOKEN, tab).catch(() => tab?.close()).finally(onClose);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const submit = async (code: string) => {
    if (busy || !password) return;
    const preparedWindow = prepareWindow?.() ?? null;
    setBusy(true);
    setError(null);
    setDigits(EMPTY_OTP);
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

  if (windowOpen) return null;

  return (
    <div role="dialog" aria-modal="true" aria-labelledby={titleId} className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onKeyDown={e=>{if(e.key==="Escape"&&!busy){e.preventDefault();onClose()}if(e.key==="Tab"){const items=[...e.currentTarget.querySelectorAll<HTMLElement>("button:not([disabled]),input:not([disabled]),a[href]")];const first=items[0],last=items.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus()}}}}>
      <div className="panel-modal-surface w-full max-w-sm rounded-2xl border border-panel-border bg-panel-card p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div className="flex min-w-0 gap-3">
            <ShieldCheck size={19} className="mt-0.5 shrink-0 text-accent" />
            <div>
              <h2 id={titleId} className="text-sm font-semibold text-fg">
                {purpose === "logs"
                  ? pick({ tr: "Log erişimini doğrula", en: "Verify log access", de: "Protokollzugriff bestätigen", fr: "Vérifier l’accès aux journaux", zh: "验证日志访问" })
                  : purpose === "database"
                  ? pick({ tr: "Veritabanı erişimini doğrula", en: "Verify database access",
 de: "Datenbankzugriff überprüfen",
 fr: "Vérifier l'accès à la base de données", zh: "验证数据库访问" })
                  : purpose === "secrets"
                    ? pick({ tr: "Gizli değer erişimini doğrula", en: "Verify secret access",
 de: "Geheimen Zugang überprüfen",
 fr: "Vérifier l'accès secret", zh: "验证机密访问" })
                    : pick({ tr: "Güvenlik değişikliğini doğrula", en: "Verify security change",
 de: "Sicherheitsänderung überprüfen",
 fr: "Vérifier le changement de sécurité", zh: "验证安全更改" })}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-panel-muted">
                {purpose === "logs"
                  ? pick({ tr: "Loglar hassas bilgi içerebilir. Parolanızla kısa süreli erişimi açın.", en: "Logs may contain sensitive information. Verify your password for temporary access.", de: "Protokolle können vertrauliche Daten enthalten. Bestätigen Sie Ihr Passwort für einen zeitlich begrenzten Zugriff.", fr: "Les journaux peuvent contenir des informations sensibles. Vérifiez votre mot de passe pour un accès temporaire.", zh: "日志可能包含敏感信息。请验证密码以获得临时访问权限。" })
                  : purpose === "database"
                  ? pick({
                      tr: "Bağlantı bilgileri hassastır. Devam etmek için parolanızı, iki adımlı doğrulama açıksa kodunuzu girin.",
                      en: "Database credentials are sensitive. Enter your password and, if enabled, your two-factor code.",
 de: "Datenbank-Zugangsdaten sind vertraulich. Geben Sie Ihr Passwort und, falls aktiviert, Ihren Zwei-Faktor-Code ein.",
 fr: "Les identifiants de la base de données sont confidentiels. Saisissez votre mot de passe et, si elle est activée, votre code de double authentification.",
                      zh: "数据库凭据属于敏感信息。请输入密码；若已启用双重验证，也请输入验证码。",
                    })
                  : pick({
                      tr: "Bu işlem hesabınızın güvenliğini etkiler. Parolanızı, iki adımlı doğrulama açıksa kodunuzu girin.",
                      en: "This action affects account security. Enter your password and, if enabled, your two-factor code.",
 de: "Diese Aktion wirkt sich auf die Kontosicherheit aus. Geben Sie Ihr Passwort und, falls aktiviert, Ihren Zwei-Faktor-Code ein.",
 fr: "Cette action affecte la sécurité du compte. Saisissez votre mot de passe et, si activé, votre code à deux facteurs.",
                      zh: "此操作会影响账户安全。请输入密码；若已启用双重验证，也请输入验证码。",
                    })}
              </p>
            </div>
          </div>
          <button type="button" disabled={busy} onClick={onClose} aria-label={t("common.cancel")} className="rounded-lg p-1.5 text-panel-muted hover:bg-panel-hover hover:text-fg">
            <X size={16} />
          </button>
        </div>

        <form onSubmit={(event) => { event.preventDefault(); void submit(digits.join("")); }} className="mt-5 space-y-3">
          <label className="block text-xs font-medium text-panel-muted">
            {t("pc.current")}
            <input type="password" autoComplete="current-password" autoFocus required value={password} onChange={(event) => setPassword(event.target.value)} className="mt-1.5 w-full rounded-xl border border-panel-border bg-panel-bg px-3.5 py-2.5 text-sm text-fg outline-none focus:border-accent/60" />
          </label>
          <OtpInput
            digits={digits}
            onChange={setDigits}
            onComplete={(code) => void submit(code)}
            disabled={busy}
            invalid={Boolean(error)}
            autoFocus={false}
            label={pick({ tr: "Authenticator kodu (2FA açıksa)", en: "Authenticator code (if 2FA is enabled)",
 de: "Authentifizierungscode (wenn 2FA aktiviert ist)",
 fr: "Code de l'authentification (si 2FA est activé)", zh: "验证器代码（若已启用双重验证）" })}
          />
          {error && <p role="alert" className="text-xs text-danger"><ApiErrorText error={error} /></p>}
          <button type="submit" disabled={busy || !password} className="nv-btn nv-btn-primary w-full disabled:opacity-50">
            {busy ? t("auth.pending") : pick({ tr: "Doğrula ve devam et", en: "Verify and continue",
 de: "Prüfen und fortsetzen",
 fr: "Vérifier et poursuivre", zh: "验证并继续" })}
          </button>
        </form>
      </div>
    </div>
  );
}
