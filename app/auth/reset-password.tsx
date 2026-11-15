import { useLayoutEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { CheckCircle2 } from "lucide-react";
import type { Route } from "./+types/reset-password";
import { langFromMatches, metaFor } from "../i18n/meta";
import AuthShell from "./auth-shell";
import { PasswordField, SubmitButton } from "./form-fields";
import PasswordStrength from "./password-strength";
import { api } from "../api/client";
import { apiMessage, type ApiMessage } from "../api/errors";
import { usePreferences } from "../i18n/context";

export function meta({ matches }: Route.MetaArgs) {
  return metaFor("forgot", langFromMatches(matches));
}

/**
 * Sıfırlama bağlantısının açtığı ekran.
 *
 * Jeton sorgu dizesinde geliyor; bileşen onu yalnızca bellekte tutuyor ve
 * ilk çizimde URL/geçmiş girdisinden siliyor. Böylece daha sonra yüklenen
 * üçüncü taraf ölçümü Back/Forward sırasında jetonu göremez.
 */
export default function ResetPassword() {
  const { t } = usePreferences();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [token] = useState(() => searchParams.get("token") ?? "");

  useLayoutEffect(() => {
    if (!token || !window.location.search) return;
    window.history.replaceState(window.history.state, "", window.location.pathname);
  }, [token]);

  const [password, setPassword] = useState("");
  const [again, setAgain] = useState("");
  const [errors, setErrors] = useState<{ password?: string; again?: string }>({});
  const [formError, setFormError] = useState<ApiMessage | null>(null);
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const next: typeof errors = {};
    if (password.length < 8) next.password = t("err.passwordShort", { min: 8 });
    if (password !== again) next.again = t("rs.mismatch");
    setErrors(next);
    setFormError(null);
    if (Object.keys(next).length > 0) return;

    setPending(true);
    try {
      await api.resetPassword(token, password);
      setDone(true);
      // Kısa bir onay anı bırakıp giriş ekranına geçiyoruz.
      setTimeout(() => navigate("/login", { replace: true }), 1800);
    } catch (caught) {
      setFormError(apiMessage(caught));
      setPending(false);
    }
  };

  const shell = (children: React.ReactNode) => (
    <AuthShell
      titleAriaLabel={`${t("auth.forgotTitleA")} ${t("auth.forgotTitleB")}`}
      title={
        <>
          {t("auth.forgotTitleA")}{" "}
          <span>{t("auth.forgotTitleB")}</span>
        </>
      }
      subtitle={t("rs.lead")}
      footer={
        <>
          {t("auth.rememberedPassword")}{" "}
          <Link viewTransition to="/login" className="text-accent hover:text-accent transition-colors">
            {t("auth.doLogin")}
          </Link>
        </>
      }
    >
      {children}
    </AuthShell>
  );

  // Bağlantı jetonsuz açılmışsa form göstermenin anlamı yok.
  if (!token) {
    return shell(
      <div className="rounded-2xl border border-line bg-elev p-6">
        <p className="text-sm leading-relaxed text-fg-muted">{t("rs.missingToken")}</p>
        <Link viewTransition
          to="/forgot-password"
          className="mt-4 inline-block text-sm text-accent transition-colors hover:text-accent"
        >
          {t("rs.requestNew")}
        </Link>
      </div>,
    );
  }

  if (done) {
    return shell(
      <p
        role="status"
        className="flex items-center gap-2.5 rounded-xl border border-accent/40 bg-accent/10 px-4 py-3 text-sm text-fg"
      >
        <CheckCircle2 size={16} className="shrink-0 text-accent" />
        {t("rs.done")}
      </p>,
    );
  }

  return shell(
    <form method="post" onSubmit={(event) => void handleSubmit(event)} noValidate className="space-y-5">
      <div>
        <PasswordField
          label={t("rs.password")}
          name="password"
          autoComplete="new-password"
          placeholder={t("auth.passwordPlaceholder")}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          error={errors.password}
        />
        {/* Öneri iki alana birden yazılıyor; kullanıcı 20 karakteri elle
            ikinci kez yazmak zorunda kalmasın. */}
        <PasswordStrength
          password={password}
          onSuggest={(value) => {
            setPassword(value);
            setAgain(value);
          }}
        />
      </div>

      <PasswordField
        label={t("rs.passwordAgain")}
        name="passwordAgain"
        autoComplete="new-password"
        placeholder={t("auth.passwordPlaceholder")}
        value={again}
        onChange={(event) => setAgain(event.target.value)}
        error={errors.again}
      />

      {formError && (
        <p role="alert" className="text-xs text-danger">
          {t(formError.key, formError.vars)}
        </p>
      )}

      <SubmitButton pending={pending}>{t("rs.submit")}</SubmitButton>
    </form>,
  );
}
