import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router";
import { CheckCircle2, MailCheck, RotateCw, ShieldCheck } from "lucide-react";
import type { Route } from "./+types/verify-otp";
import { langFromMatches, metaFor } from "../i18n/meta";
import AuthShell from "./auth-shell";
import { SubmitButton } from "./form-fields";
import OtpInput, { EMPTY_OTP, OTP_LENGTH } from "./otp-input";
import { api, HostingApiError } from "../api/client";
import { adoptSession } from "../api/session";
import { apiMessage, type ApiMessage } from "../api/errors";
import { usePreferences } from "../i18n/context";
import { TurnstileWidget, turnstileEnabled, type TurnstileHandle } from "./turnstile";
import { safeClientPath, withNext } from "./next-path";
import { trackJourney, trackMarketingEvent } from "../marketing/analytics";
import { internalMode } from "../lib/internal-mode";

export function meta({ matches }: Route.MetaArgs) {
  return metaFor("verifyOtp", langFromMatches(matches));
}

/**
 * Kayıttan sonra gelen doğrulama ekranı.
 *
 * E-posta adresi sorgu dizesinde taşınıyor ki sayfa yenilendiğinde akış
 * kopmasın. Kodun gönderildiği maskelenmiş hedef ve geliştirme kodu ise
 * yönlendirme durumunda (state) geliyor — bunlar URL'de görünmemeli.
 */
type VerifyState = {
  sentTo?: string;
  channel?: "SMS" | "EMAIL";
  devOtp?: string;
  expiresInSeconds?: number;
  /** Girişten gelindiyse yeniden gönderim için kalan bekleme (sn). */
  cooldown?: number;
};


export default function VerifyOtp() {
  const { t } = usePreferences();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const location = useLocation();

  const email = searchParams.get("email") ?? "";
  const next = safeClientPath(searchParams.get("next"));
  const initial = (location.state ?? {}) as VerifyState;

  const [digits, setDigits] = useState<string[]>(EMPTY_OTP);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<ApiMessage | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [verified, setVerified] = useState(false);
  const [cooldown, setCooldown] = useState(initial.cooldown ?? 0);
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const captcha = useRef<TurnstileHandle>(null);
  const [delivery, setDelivery] = useState<VerifyState>(initial);
  /** Aynı kodun iki kez gönderilmesini engeller (otomatik + elle gönderim). */
  const submittedCode = useRef<string | null>(null);

  // Yeniden gönderim sayacı
  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => setCooldown((value) => Math.max(0, value - 1)), 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const submit = useCallback(
    async (code: string) => {
      if (pending || verified || code.length !== OTP_LENGTH) return;
      if (submittedCode.current === code) return;

      submittedCode.current = code;
      setPending(true);
      setError(null);
      setNotice(null);
      trackJourney("email_verification", "attempted");

      try {
        const response = await api.verifyOtp(email, code);
        // Hesap bu noktada etkin ve sunucu oturumu başlattı; kullanıcıyı bir
        // de giriş ekranından geçirmenin anlamı yok. Kayıtta "beni hatırla"
        // sorulmadığı için oturum kalıcı değil (tarayıcı kapanınca düşer).
        adoptSession(response.user, response.token, response.expiresInSeconds, false);
        trackMarketingEvent("signup_completed");
        trackJourney("email_verification", "completed");
        setVerified(true);
        // Kısa bir onay anı bırakıp panele geçiyoruz.
        setTimeout(() => navigate(next), 1400);
      } catch (caught) {
        trackJourney("email_verification", "failed");
        // Hesap zaten doğrulanmışsa burada kalmanın anlamı yok.
        if (caught instanceof HostingApiError && caught.code === "ALREADY_VERIFIED") {
          navigate(withNext(`/login?verified=1&email=${encodeURIComponent(email)}`, next));
          return;
        }

        const attemptsLeft =
          caught instanceof HostingApiError ? caught.attemptsLeft : undefined;

        // Kalan hak varsa onu göstermek, "kod hatalı" demekten daha faydalı.
        setError(
          attemptsLeft && attemptsLeft > 0
            ? { key: "otp.attemptsLeft", vars: { count: attemptsLeft } }
            : apiMessage(caught),
        );
        setDigits(EMPTY_OTP);
        submittedCode.current = null;
      } finally {
        setPending(false);
      }
    },
    [email, navigate, next, pending, verified],
  );

  const handleResend = async () => {
    if (cooldown > 0 || pending) return;
    if (turnstileEnabled && !turnstileToken) {
      setError({ key: "err.captchaFailed" });
      return;
    }

    setPending(true);
    setError(null);
    setNotice(null);

    try {
      const response = await api.resendOtp(email, turnstileToken ?? undefined);
      setDelivery({
        sentTo: response.otpSentTo,
        channel: response.otpChannel,
        devOtp: response.otp,
        expiresInSeconds: response.otpExpiresInSeconds,
      });
      setDigits(EMPTY_OTP);
      submittedCode.current = null;
      setNotice(t("otp.resendSent"));
      setCooldown(60);
      captcha.current?.reset();
    } catch (caught) {
      const message = apiMessage(caught);
      setError(message);
      captcha.current?.reset();
      if (message.key === "err.resendCooldown") {
        setCooldown(Number(message.vars?.seconds ?? 60));
      }
    } finally {
      setPending(false);
    }
  };

  if (!email) {
    return (
      <AuthShell
        titleAriaLabel={t("otp.missingTitle")}
        title={t("otp.missingTitle")}
        subtitle={t("otp.missingLead")}
        footer={
          <Link viewTransition
            to={internalMode ? "/login" : withNext("/register", next)}
            className="text-accent transition-colors hover:text-accent"
          >
            {t("otp.startOver")}
          </Link>
        }
      >
        <div />
      </AuthShell>
    );
  }

  const target = delivery.sentTo ?? email;
  const minutes = Math.round((delivery.expiresInSeconds ?? 300) / 60);

  // Bu ekrana kayıttan gelindiyse kod az önce gönderildi. Girişten
  // yönlendirildiyse yeni kod göndermedik — "gönderdik" demek yanlış olur.
  const subtitleKey = !delivery.sentTo
    ? "otp.subtitleResume"
    : delivery.channel === "SMS"
      ? "otp.subtitleSms"
      : "otp.subtitleEmail";

  return (
    <AuthShell
      titleAriaLabel={`${t("otp.titleA")} ${t("otp.titleB")}`}
      title={
        <>
          {t("otp.titleA")} <span>{t("otp.titleB")}</span>
        </>
      }
      subtitle={t(subtitleKey, { target })}
      footer={
        <>
          {t("otp.wrongEmail")}{" "}
          <Link viewTransition
            to={internalMode ? "/login" : withNext("/register", next)}
            className="text-accent transition-colors hover:text-accent"
          >
            {t("otp.startOver")}
          </Link>
        </>
      }
    >
      {verified ? (
        <div className="flex items-center gap-3 rounded-2xl border border-accent/40 bg-accent/10 px-5 py-4 text-sm text-fg">
          <CheckCircle2 size={20} className="shrink-0 text-accent" />
          {t("otp.verified")}
        </div>
      ) : (
        <form
          method="post"
          onSubmit={(event) => {
            event.preventDefault();
            void submit(digits.join(""));
          }}
          noValidate
          className="space-y-5"
        >
          <OtpInput
            digits={digits}
            onChange={(next) => {
              setDigits(next);
              setError(null);
            }}
            onComplete={(code) => void submit(code)}
            disabled={pending}
            invalid={Boolean(error)}
            label={t("otp.codeLabel")}
          />

          {error && (
            <p role="alert" className="text-xs text-danger">
              {t(error.key, error.vars)}
            </p>
          )}
          {notice && (
            <p role="status" className="flex items-center gap-2 text-xs text-accent">
              <MailCheck size={14} />
              {notice}
            </p>
          )}

          <SubmitButton pending={pending}>{t("otp.verifyButton")}</SubmitButton>

          <div className="flex flex-col gap-3 border-t border-line pt-5">
            <TurnstileWidget ref={captcha} onToken={setTurnstileToken} />
            <button
              type="button"
              onClick={handleResend}
              disabled={cooldown > 0 || pending}
              className="inline-flex items-center gap-2 self-start text-xs text-fg-muted transition-colors hover:text-fg disabled:opacity-50 disabled:hover:text-fg-muted"
            >
              <RotateCw size={13} className={pending ? "animate-spin" : undefined} />
              {cooldown > 0 ? t("otp.resendIn", { seconds: cooldown }) : t("otp.resend")}
            </button>

            <p className="flex items-center gap-2 text-xs text-fg-subtle">
              <ShieldCheck size={13} />
              {t("otp.expiresIn", { minutes })}
            </p>

            {/* Geliştirmede kod yanıtta dönüyor; SMS/e-posta beklemeden test edilebilsin. */}
            {delivery.devOtp && (
              <p className="rounded-lg border border-dashed border-line-strong px-3 py-2 font-mono text-xs text-fg-muted">
                {t("otp.devHint", { otp: delivery.devOtp })}
              </p>
            )}
          </div>
        </form>
      )}
    </AuthShell>
  );
}
