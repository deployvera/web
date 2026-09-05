import type { Route } from "./+types/login";
import { langFromMatches, metaFor } from "../i18n/meta";
import AuthShell from "./auth-shell";
import { Field, PasswordField, SubmitButton } from "./form-fields";
import { usePreferences } from "../i18n/context";

export function meta({ matches }: Route.MetaArgs) {
  return metaFor("login", langFromMatches(matches));
}

export default function Login() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [pending, setPending] = useState(false);

    event.preventDefault();

    const nextErrors: typeof errors = {};
    if (password.length < 6) nextErrors.password = t("auth.passwordErrorShort");
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setPending(true);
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

      </form>
    </AuthShell>
  );
}
