import type { Route } from "./+types/login";
import { langFromMatches, metaFor } from "../i18n/meta";
import AuthShell from "./auth-shell";
import { Field, PasswordField, SubmitButton } from "./form-fields";
import { apiMessage, type ApiMessage } from "../api/errors";
import { usePreferences } from "../i18n/context";

export function meta({ matches }: Route.MetaArgs) {
  return metaFor("login", langFromMatches(matches));
}

export default function Login() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Doğrulama ekranından dönüldüğünde e-posta hazır gelir.
  const [email, setEmail] = useState(searchParams.get("email") ?? "");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = useState<ApiMessage | null>(null);
  const [pending, setPending] = useState(false);

  const justVerified = searchParams.get("verified") === "1";

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextErrors: typeof errors = {};
    if (password.length < 6) nextErrors.password = t("auth.passwordErrorShort");
    setErrors(nextErrors);
    setFormError(null);
    if (Object.keys(nextErrors).length > 0) return;

    setPending(true);

    try {
        response.expiresInSeconds,
      );
    } catch (caught) {
      // Hesap doğrulanmamışsa hata göstermek yerine akışı tamamlatıyoruz.
      if (caught instanceof HostingApiError && caught.code === "PENDING_VERIFICATION") {
        return;
      }

      setFormError(apiMessage(caught));
      setPending(false);
    }
  };

  return (
    <AuthShell
      title={
        <>
          {t("auth.loginTitleA")}{" "}
        </>
      }
      footer={
          {t("auth.noAccount")}{" "}
            {t("auth.createAccount")}
          </Link>
        </>
      }
    >
        {justVerified && (
          <p
            role="status"
          >
            {t("otp.verifiedLogin")}
          </p>
        )}

        <Field
          name="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          error={errors.email}
        />

        <div>
          <PasswordField
            label={t("auth.password")}
            name="password"
            autoComplete="current-password"
            placeholder="••••••••"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            error={errors.password}
          />
          <div className="mt-3 flex items-center justify-between">
            <label className="inline-flex items-center gap-2 text-xs text-fg-muted cursor-pointer">
              <input
                type="checkbox"
                name="remember"
                className="w-4 h-4 rounded border-line bg-elev accent-brand"
              />
              {t("auth.remember")}
            </label>
              to="/forgot-password"
              className="text-xs text-fg-muted hover:text-fg transition-colors"
            >
              {t("auth.forgot")}
            </Link>
          </div>
        </div>

        {formError && (
            {t(formError.key, formError.vars)}
          </p>
        )}

      </form>
    </AuthShell>
  );
}
