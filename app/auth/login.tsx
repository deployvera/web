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
import { internalMode } from "../lib/internal-mode";
import { reportAuthFailure } from "../observability/client";
import { authFailureReason } from "../observability/privacy";

import { guestLoader } from "./guest-loader.server";

export function loader(args: Route.LoaderArgs) {
  return guestLoader(args);
}

export function meta({ matches }: Route.MetaArgs) {
  return metaFor("login", langFromMatches(matches));
}

export default function Login() {
  const { t, pick } = usePreferences();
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
  const [suspendedSupport, setSuspendedSupport] = useState<{ email: string; supportToken: string } | null>(null);
  const [appealSubject, setAppealSubject] = useState("");
  const [appealMessage, setAppealMessage] = useState("");
  const [appealSent, setAppealSent] = useState<string | null>(null);

  const justVerified = searchParams.get("verified") === "1";

  // Panelden buraya yönlendirildiyse nedenini söylüyoruz — sessizce giriş
  // ekranına düşmek kullanıcıya "neden çıktım?" sorusunu bıraktırırdı.
  const reason = searchParams.get("reason");
  const reasonKey =
    reason === "revoked"
      ? ("err.sessionRevoked" as const)
      : reason === "account-disabled"
        ? ("err.accountDisabled" as const)
        : reason === "account-expired"
          ? ("err.accountExpired" as const)
          : reason === "expired"
            ? ("err.sessionExpired" as const)
            : null;

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sessionChecking) return;

    const nextErrors: typeof errors = {};
    // Internal kurulumunda e-posta yerine kullanıcı adı da girilebilir; çözümleme API'de yapılır.
    if (internalMode ? email.trim().length < 2 : !/^\S+@\S+\.\S+$/.test(email)) {
      nextErrors.email = internalMode ? t("auth.identifierError") : t("auth.emailError");
    }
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
        // Sunucu parola doğruyken taze kod yollar; ekran "gönderildi" der ve 60 sn bekletir.
        // Gönderilmediyse (adres kısıtı) `retryAfterSeconds` kadar bekleme gösterilir.
        const sent = Boolean(caught.otpSentTo);
        navigate(withNext(`/verify-otp?email=${encodeURIComponent(email)}`, next), {
          state: {
            sentTo: caught.otpSentTo,
            channel: caught.otpChannel,
            expiresInSeconds: caught.otpExpiresInSeconds,
            cooldown: sent ? 60 : caught.retryAfterSeconds,
          },
        });
        return;
      }

      if (caught instanceof HostingApiError && caught.code === "SUSPENDED" && caught.supportToken) {
        setSuspendedSupport({ email, supportToken: caught.supportToken });
        setAppealSent(null);
        setFormError(null);
        setPending(false);
        return;
      }

      reportAuthFailure(authFailureReason(caught as { code?: string; httpStatus?: number }));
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
      reportAuthFailure(authFailureReason(caught as { code?: string; httpStatus?: number }));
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

  const submitAppeal = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!suspendedSupport) return;
    if (appealSubject.trim().length < 3 || appealMessage.trim().length < 10) {
      setFormError({ key: "err.ticketInvalid" });
      return;
    }
    setPending(true);
    setFormError(null);
    try {
      const res = await api.suspendedTicket({
        supportToken: suspendedSupport.supportToken,
        subject: appealSubject.trim(),
        message: appealMessage.trim(),
      });
      setAppealSent(res.ticket.id);
      setAppealSubject("");
      setAppealMessage("");
    } catch (caught) {
      setFormError(apiMessage(caught));
    } finally {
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
        suspendedSupport
          ? pick({
              tr: "Hesabınız askıya alındı",
              en: "Account suspended",
              de: "Konto gesperrt",
              fr: "Compte suspendu",
              zh: "账户已被暂停",
            })
          : passwordChange ? t("pc.title") : challenge ? t("mfa.title") : t("auth.loginSubtitle")
      }
      footer={
        internalMode ? (
          <span data-testid="admin-opens-accounts">
            {pick({
              tr: "Hesabı yöneticiniz açar.",
              en: "Your administrator creates your account.",
              de: "Ihr Konto wird von Ihrem Administrator angelegt.",
              fr: "Votre compte est créé par votre administrateur.",
              zh: "账户由管理员创建。",
            })}
          </span>
        ) : <>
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
      {suspendedSupport ? (
        <div className="space-y-5">
          <div role="status" className="rounded-xl border border-danger/35 bg-danger/10 p-4 text-xs leading-relaxed text-fg">
            <div className="flex items-start gap-2.5">
              <ShieldAlert size={16} className="mt-0.5 shrink-0 text-danger" />
              <div className="space-y-1.5">
                <p className="font-semibold text-danger">
                  {pick({
                    tr: "Hesabınız hizmet ve kullanım kurallarımızı ihlal ettiğiniz için askıya alındı",
                    en: "Your account was suspended for violating our terms of service and acceptable use rules",
                    de: "Ihr Konto wurde wegen Verstoßes gegen unsere Nutzungsbedingungen gesperrt",
                    fr: "Votre compte a été suspendu pour violation de nos conditions d'utilisation",
                    zh: "由于违反服务条款与使用规范，您的账户已被暂停",
                  })}
                </p>
                <p className="text-panel-muted">
                  {pick({
                    tr: `${suspendedSupport.email} hesabına ait çalışan hizmetler ve dağıtımlar durduruldu. Bunun bir hata olduğunu düşünüyorsanız aşağıdan kısıtlı destek/itiraz talebi açabilirsiniz (24 saatte en fazla 2 talep).`,
                    en: `Services and deployments for ${suspendedSupport.email} have been stopped. If you believe this is a mistake, submit a rate-limited appeal below (up to 2 requests per 24h).`,
                    de: `Dienste und Deployments für ${suspendedSupport.email} wurden gestoppt. Sie können unten ein eingeschränktes Support-Ticket öffnen (max. 2 pro 24 Std.).`,
                    fr: `Les services et déploiements pour ${suspendedSupport.email} ont été arrêtés. Vous pouvez ouvrir une demande d'assistance restreinte ci-dessous (max 2 par 24 h).`,
                    zh: `${suspendedSupport.email} 的服务与部署已停止。如认为存在误判，请在下方提交受限支持申诉（24 小时内最多 2 次）。`,
                  })}
                </p>
              </div>
            </div>
          </div>

          {appealSent ? (
            <div className="space-y-3 rounded-xl border border-success/35 bg-success/10 p-4 text-xs text-fg">
              <div className="flex items-center gap-2 font-medium text-success">
                <CheckCircle2 size={15} />
                <span>
                  {pick({
                    tr: "Destek talebiniz alındı ve inceleme sırasına eklendi.",
                    en: "Your support appeal was received and queued for review.",
                    de: "Ihr Support-Ticket wurde empfangen.",
                    fr: "Votre demande a bien été enregistrée.",
                    zh: "您的申诉工单已收到，正在审核处理中。",
                  })}
                </span>
              </div>
              <p className="text-panel-muted">
                {pick({
                  tr: "Yanıt kayıtlı e-posta adresinize gönderilecektir.",
                  en: "Our team will reply to your registered email address.",
                  de: "Antworten werden an Ihre registrierte E-Mail-Adresse gesendet.",
                  fr: "La réponse sera envoyée à votre adresse e-mail.",
                  zh: "回复将发送至您的注册邮箱。",
                })}
              </p>
            </div>
          ) : (
            <form onSubmit={(event) => void submitAppeal(event)} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-panel-muted">
                  {pick({ tr: "Konu", en: "Subject", de: "Betreff", fr: "Objet", zh: "主题" })}
                </label>
                <input
                  type="text"
                  required
                  maxLength={140}
                  value={appealSubject}
                  onChange={(event) => setAppealSubject(event.target.value)}
                  placeholder={pick({
                    tr: "Örn. Hesap askısı hakkında inceleme talebi",
                    en: "e.g. Account suspension appeal",
                    de: "z. B. Prüfung der Kontosperrung",
                    fr: "ex. Réexamen de suspension",
                    zh: "例如：账户暂停申诉",
                  })}
                  className="w-full rounded-xl border border-line bg-elev px-3.5 py-2.5 text-sm text-fg outline-none focus:border-accent"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-panel-muted">
                  {pick({ tr: "Açıklama", en: "Message", de: "Nachricht", fr: "Message", zh: "说明" })}
                </label>
                <textarea
                  required
                  rows={4}
                  maxLength={4000}
                  value={appealMessage}
                  onChange={(event) => setAppealMessage(event.target.value)}
                  placeholder={pick({
                    tr: "Ne çalıştırdığınızı ve durumu kısaca açıklayın…",
                    en: "Briefly describe what was running and why you are appealing…",
                    de: "Beschreiben Sie kurz Ihren Anwendungsfall…",
                    fr: "Décrivez brièvement la situation…",
                    zh: "请简要说明部署内容与申诉原因…",
                  })}
                  className="w-full rounded-xl border border-line bg-elev px-3.5 py-2.5 text-sm text-fg outline-none focus:border-accent"
                />
              </div>
              {formError && (
                <p role="alert" className="text-xs text-danger">
                  {t(formError.key, formError.vars)}
                </p>
              )}
              <SubmitButton pending={pending}>
                {pick({
                  tr: "Destek talebi gönder",
                  en: "Submit support appeal",
                  de: "Support-Anfrage senden",
                  fr: "Envoyer la demande",
                  zh: "提交支持申诉",
                })}
              </SubmitButton>
            </form>
          )}

          <button
            type="button"
            onClick={() => { setSuspendedSupport(null); setFormError(null); setAppealSent(null); }}
            className="text-xs text-panel-muted underline hover:text-fg"
          >
            {pick({ tr: "Giriş ekranına dön", en: "Back to sign in", de: "Zurück zum Login", fr: "Retour à la connexion", zh: "返回登录" })}
          </button>
        </div>
      ) : passwordChange ? (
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
          label={internalMode ? t("auth.identifier") : t("auth.email")}
          name="email"
          type={internalMode ? "text" : "email"}
          autoComplete={internalMode ? "username" : "email"}
          autoCapitalize={internalMode ? "none" : undefined}
          maxLength={254}
          placeholder={internalMode ? "" : t("auth.emailPlaceholder")}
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
