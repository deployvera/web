import { useEffect, useState } from "react";
import { Link, useNavigate, useRouteLoaderData, useSearchParams } from "react-router";
import { CheckCircle2, ShieldAlert } from "lucide-react";
import type { Route } from "./+types/login";
import { langFromMatches, metaFor } from "../i18n/meta";
import AuthShell from "./auth-shell";
import { Field, PasswordField, SubmitButton } from "./form-fields";
import {
  api,
  ensureAccessToken,
  HostingApiError,
  isMfaChallenge,
  isPasswordChangeRequired,
} from "../api/client";
import MfaStep from "./mfa-step";
import PasswordChangeStep from "./password-change-step";
import { apiMessage, type ApiMessage } from "../api/errors";
import { adoptSession } from "../api/session";
import { usePreferences } from "../i18n/context";
import { authDestination, withNext } from "./next-path";
import { trackJourney } from "../marketing/analytics";

import { guestLoader } from "./guest-loader.server";

export function loader(args: Route.LoaderArgs) {
  return guestLoader(args);
}

export function meta({ matches }: Route.MetaArgs) {
  return metaFor("login", langFromMatches(matches));
}

export default function Login() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const next = authDestination(searchParams);
  const root = useRouteLoaderData<{ publication: { panel: boolean } }>("root");
  const [sessionChecking, setSessionChecking] = useState(root?.publication.panel ?? false);

  // The API cookie stays host-only; recover an existing session after moving to the panel host.
  useEffect(() => {
    if (!root?.publication.panel) return;
    let active = true;
    void ensureAccessToken().then((ok) => {
      if (!active) return;
      if (ok) navigate(next, { replace: true });
      setSessionChecking(false);
    });
    return () => { active = false; };
  }, [root?.publication.panel, navigate, next]);

  // Doğrulama ekranından dönüldüğünde e-posta hazır gelir.
  const [email, setEmail] = useState(searchParams.get("email") ?? "");
  const [password, setPassword] = useState("");
  /**
   * "Beni hatırla" yalnızca arayüz tercihi değil: sunucuya gidiyor ve
   * refresh token çerezinin kalıcı mı (30 gün) yoksa tarayıcı kapanınca
   * silinen oturum çerezi mi olacağını belirliyor.
   */
  const [remember, setRemember] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = useState<ApiMessage | null>(null);
  const [pending, setPending] = useState(false);
  /**
   * Parola doğrulandı ama ikinci faktör bekleniyor. Bu jeton oturum
   * DEĞİL — yalnızca "kod adımına geçmeye hakkı var" demek.
   */
  const [challenge, setChallenge] = useState<string | null>(null);
  /**
   * Şifre süresi dolmuş ya da yönetici sıfırlamış: parola (ve varsa ikinci
   * faktör) doğrulandı ama oturum yeni şifre belirlenene kadar açılmıyor.
   */
  const [passwordChange, setPasswordChange] = useState<{
    token: string;
    reason: "EXPIRED" | "ADMIN_RESET";
  } | null>(null);

  const justVerified = searchParams.get("verified") === "1";

  // Panelden buraya yönlendirildiyse nedenini söylüyoruz — sessizce giriş
  // ekranına düşmek kullanıcıya "neden çıktım?" sorusunu bıraktırırdı.
  const reason = searchParams.get("reason");
  const reasonKey =
    reason === "revoked"
      ? ("err.sessionRevoked" as const)

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sessionChecking) return;

    const nextErrors: typeof errors = {};
    if (password.length < 6) nextErrors.password = t("auth.passwordErrorShort");
    setErrors(nextErrors);
    setFormError(null);
    if (Object.keys(nextErrors).length > 0) return;

    setPending(true);
    trackJourney("sign_in", "attempted");

    try {
      const response = await api.login(email, password, remember);

      // İki adımlı doğrulama açıksa oturum henüz yok; kod ekranına geçiyoruz.
      if (isMfaChallenge(response)) {
        setChallenge(response.challengeToken);
        setPending(false);
        return;
      }

      if (isPasswordChangeRequired(response)) {
        setPasswordChange({ token: response.changeToken, reason: response.reason });
        setPending(false);
        return;
      }

      // Refresh token yanıtta yok; API onu HttpOnly çereze yazdı. Burada
      // yalnızca erişim jetonu (bellekte) ve arayüz ipucu saklanıyor.
      adoptSession(
        response.user,
        response.token,
        response.expiresInSeconds,
        response.remembered ?? remember,
      );
      trackJourney("sign_in", "completed");
      navigate(next);
    } catch (caught) {
      trackJourney("sign_in", "failed");
      // Hesap doğrulanmamışsa hata göstermek yerine akışı tamamlatıyoruz.
      if (caught instanceof HostingApiError && caught.code === "PENDING_VERIFICATION") {
        return;
      }

      setFormError(apiMessage(caught));
      setPending(false);
    }
  };

  const submitCode = async (code: string) => {
    if (!challenge) return;
    setPending(true);
    setFormError(null);

    try {
      const response = await api.loginMfa(challenge, code, remember);

      // Kod doğru ama şifre yenilenmeli: bir adım daha var.
      if (isPasswordChangeRequired(response)) {
        setChallenge(null);
        setPasswordChange({ token: response.changeToken, reason: response.reason });
        setPending(false);
        return;
      }

      adoptSession(
        response.user,
        response.token,
        response.expiresInSeconds,
        response.remembered ?? remember,
      );
      navigate(next);
    } catch (caught) {
      // Ara jetonun süresi dolduysa baştan başlamak gerekiyor.
      if (caught instanceof HostingApiError && caught.code === "CHALLENGE_INVALID") {
        setChallenge(null);
      }
      setFormError(apiMessage(caught));
      setPending(false);
    }
  };

  const submitNewPassword = async (password: string) => {
    if (!passwordChange) return;
    setPending(true);
    setFormError(null);

    try {
      const response = await api.loginChangePassword(passwordChange.token, password, remember);
      adoptSession(
        response.user,
        response.token,
        response.expiresInSeconds,
        response.remembered ?? remember,
      );
      navigate(next);
    } catch (caught) {
      // Ara jetonun süresi dolduysa baştan giriş gerekiyor.
      if (caught instanceof HostingApiError && caught.code === "CHALLENGE_INVALID") {
        setPasswordChange(null);
      }
      setFormError(apiMessage(caught));
      setPending(false);
    }
  };

  return (
    <AuthShell
      titleAriaLabel={`${t("auth.loginTitleA")} ${t("auth.loginTitleB")}`}
      title={
        <>
          {t("auth.loginTitleA")}{" "}
          <span>{t("auth.loginTitleB")}</span>
        </>
      }
      subtitle={
      }
      footer={
          {t("auth.noAccount")}{" "}
          <Link viewTransition
            to={withNext("/register", next)}
            className="text-accent hover:text-accent transition-colors"
          >
            {t("auth.createAccount")}
          </Link>
        </>
      }
    >
        <PasswordChangeStep
          reason={passwordChange.reason}
          onSubmit={(password) => void submitNewPassword(password)}
          pending={pending}
          error={formError}
        />
      ) : challenge ? (
        <MfaStep onSubmit={(code) => void submitCode(code)} pending={pending} error={formError} />
      ) : (
      <form method="post" onSubmit={handleSubmit} noValidate className="space-y-5">
        {reasonKey && (
          <p
            role="status"
            className="flex items-start gap-2.5 rounded-xl border border-warning/40 bg-warning/10 px-4 py-3 text-xs text-fg"
          >
            <ShieldAlert size={15} className="mt-px shrink-0 text-warning" />
            {t(reasonKey)}
          </p>
        )}

        {justVerified && (
          <p
            role="status"
            className="flex items-center gap-2.5 rounded-xl border border-accent/40 bg-accent/10 px-4 py-3 text-xs text-fg"
          >
            <CheckCircle2 size={15} className="shrink-0 text-accent" />
            {t("otp.verifiedLogin")}
          </p>
        )}

        <Field
          name="email"
          maxLength={254}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          error={errors.email}
        />

        <div>
          <PasswordField
            label={t("auth.password")}
            name="password"
            autoComplete="current-password"
            maxLength={128}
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
                checked={remember}
                onChange={(event) => setRemember(event.target.checked)}
                className="w-4 h-4 rounded border-line bg-elev accent-brand"
              />
              {t("auth.remember")}
            </label>
            <Link viewTransition
              to="/forgot-password"
              className="text-xs text-fg-muted hover:text-fg transition-colors"
            >
              {t("auth.forgot")}
            </Link>
          </div>
        </div>

        {formError && (
          <p role="alert" className="text-xs text-danger">
            {t(formError.key, formError.vars)}
          </p>
        )}

        <SubmitButton pending={pending || sessionChecking}>{t("auth.loginButton")}</SubmitButton>
      </form>
      )}
    </AuthShell>
  );
}
