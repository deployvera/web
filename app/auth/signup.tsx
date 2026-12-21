import {billingCurrency,currencyForLanguage} from "../data/currency";
import LegalConsent, { legalAcceptance } from "../legal/consent";
import { freePlanCopy } from "../data/free-plan";
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { Check } from "lucide-react";
import type { Route } from "./+types/signup";
import { langFromMatches, metaFor } from "../i18n/meta";
import AuthShell from "./auth-shell";
import { Field, PasswordField, SubmitButton } from "./form-fields";
import PasswordStrength from "./password-strength";
import { TurnstileWidget, turnstileEnabled, type TurnstileHandle } from "./turnstile";
import { formatPrice } from "../data/plans";
import { availableTrialPlan, isFreePlan, directPurchaseOffer, offerCopy, planPrice } from "../data/offer-copy";
import { api, type RegistrationFeedbackReason } from "../api/client";
import { useApi } from "../api/use-api";
import { apiMessage, type ApiMessage } from "../api/errors";
import { usePreferences } from "../i18n/context";
import { authDestination, withNext } from "./next-path";
import { readAttribution, trackJourney } from "../marketing/analytics";
import { internalEmailDomain, internalMode, isAllowedInternalEmail } from "../lib/internal-mode";

import { guestLoader } from "./guest-loader.server";

export function loader(args: Route.LoaderArgs) {
  return guestLoader(args);
}

export function meta({ matches }: Route.MetaArgs) {
  return metaFor("register", langFromMatches(matches));
}

type Errors = Partial<
  Record<"fullName" | "email" | "password" | "phone" | "source" | "terms", string>
>;

type Step = 1 | 2 | 3;
const STEPS: readonly Step[] = [1, 2, 3];
const STEP_KEYS = { 1: "auth.step.account", 2: "auth.step.about", 3: "auth.step.consent" } as const;
const SOURCE_OPTIONS = ["google", "twitter", "linkedin", "youtube", "reddit", "friend", "direct", "other"] as const;
/** The user declined to say; same as the old "skip": no source override, tracked attribution stays. */
const SOURCE_PREFER_NOT = "prefer_not";

/** Which step owns an API failure, so it is shown where the user can fix it. */
function stepForApiError(code?: string): { step: Step; field?: keyof Errors } | null {
  if (code === "EMAIL_TAKEN" || code === "INVALID_EMAIL" || code === "EMAIL_DOMAIN_UNREACHABLE") return { step: 1, field: "email" };
  if (code === "INVALID_NAME") return { step: 1, field: "fullName" };
  if (code?.startsWith("PASSWORD")) return { step: 1, field: "password" };
  return null;
}

/** "Ayşe Yılmaz" → { name: "Ayşe", surname: "Yılmaz" }. API ikisini ayrı tutuyor. */
function splitName(fullName: string) {
  const parts = fullName.trim().split(/\s+/);
  const surname = parts.length > 1 ? parts.pop()! : "";
  return { name: parts.join(" "), surname };
}

/** Kullanıcı henüz bir paket seçmek istemediğinde kullanılan işaret değer. */
const NO_PLAN = "";

export default function Signup() {
  const { t, pick, lang } = usePreferences();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const requestedPlan = searchParams.get("plan");
  const requestedCategory = searchParams.get("category");
  const yearly = searchParams.get("period") === "yearly";
  const urlRef = searchParams.get("ref")?.trim() || "";
  const [referralCode, setReferralCode] = useState(urlRef);
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (urlRef) {
      window.sessionStorage.setItem("deployvera_ref_code", urlRef);
      setReferralCode(urlRef);
    } else {
      const saved = window.sessionStorage.getItem("deployvera_ref_code") || "";
      if (saved) setReferralCode(saved);
    }
  }, [urlRef]);
  const catalog = useApi(() => internalMode ? Promise.resolve({ plans: [], founderOffer: undefined } as unknown as Awaited<ReturnType<typeof api.plans>>) : api.plans({ category: "container", currency: billingCurrency(searchParams.get("currency"),currencyForLanguage(lang)) }), [lang,searchParams.get("currency")]);
  const signupPlans = (catalog.data?.plans ?? []).filter((plan) => plan.active);
  const offer = catalog.data?.founderOffer;
  const copy = offerCopy(lang);
  const offerPercent = directPurchaseOffer(offer);
  const offerOpen = offerPercent > 0;
  const freeCopy = freePlanCopy(lang);
  const trialPlan = availableTrialPlan(signupPlans);
  const explicitPlan = (!requestedCategory || requestedCategory === "container") ? requestedPlan ?? "" : "";
  // Yalnızca ziyaretçi landing'de gerçekten bir paket seçtiyse onu işaretle.
  // Genel kayıt bağlantısı kimlik bilgisi zorunluluğu doğurmamalı.
  const [planId, setPlanId] = useState(explicitPlan);
  const selectedPlan = signupPlans.find((plan) => plan.id === planId);
  const selectedOffer = selectedPlan ? planPrice(selectedPlan, yearly ? "yearly" : "monthly", offerPercent) : undefined;

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [step, setStep] = useState<Step>(1);
  const [pickerOpen, setPickerOpen] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const stepMounted = useRef(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [privacyAcknowledged,setPrivacyAcknowledged] = useState(false);
  const [marketingConsent, setMarketingConsent] = useState(false);
  const [sourceAnswer, setSourceAnswer] = useState("");
  const [sourceNote, setSourceNote] = useState("");
  const [frictionReason, setFrictionReason] = useState<RegistrationFeedbackReason | "">("");
  const [feedbackPending, setFeedbackPending] = useState(false);
  const [feedbackSent, setFeedbackSent] = useState(false);
  const [feedbackFailed, setFeedbackFailed] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<ApiMessage | null>(null);
  const [pending, setPending] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const captcha = useRef<TurnstileHandle>(null);
  const resetCaptcha = () => captcha.current?.reset();

  useEffect(() => {
    if (!catalog.data || !planId) return;
    if (!signupPlans.some((plan) => plan.id === planId)) setPlanId(NO_PLAN);
  }, [catalog.data, planId, signupPlans]);

  // Move focus to the new step heading so keyboard and screen-reader users land at the top of it.
  useEffect(() => {
    if (!stepMounted.current) { stepMounted.current = true; return; }
    headingRef.current?.focus();
  }, [step]);

  const intendedNext = authDestination(searchParams, planId);

  const sendFrictionFeedback = async () => {
    if (!frictionReason || feedbackPending || feedbackSent) return;
    setFeedbackPending(true);
    setFeedbackFailed(false);
    try {
      await api.sendRegistrationFeedback(crypto.randomUUID(), frictionReason);
      setFeedbackSent(true);
    } catch {
      setFeedbackFailed(true);
    } finally {
      setFeedbackPending(false);
    }
  };

  /** Field errors owned by one step. Internal-installation mode shows everything on a single step. */
  const validate = (target: Step): Errors => {
    const next: Errors = {};
    if (target === 1) {
      if (fullName.trim().length < 3) next.fullName = t("auth.fullNameError");
      if (!/^\S+@\S+\.\S+$/.test(email)) next.email = t("auth.emailError");
      if (internalMode && !isAllowedInternalEmail(email)) next.email = `Yalnızca @${internalEmailDomain} e-posta adresleri kullanılabilir.`;
      if (password.length < 8) next.password = t("auth.passwordErrorShort8");
    }
    if (target === 2) {
      const phoneDigits = phone.replace(/\D/g, "");
      // Internal hesabı SMS OTP ile doğrulanır; genel kayıtta telefon isteğe bağlıdır.
      if ((internalMode && !phone) || (phone && phoneDigits.length < 10)) next.phone = t("auth.phoneError");
      if (!internalMode && !sourceAnswer) next.source = t("auth.sourceError");
    }
    if (target === 3 && !internalMode && (!acceptedTerms || !privacyAcknowledged)) next.terms = t("auth.termsError");
    return next;
  };

  const lastStep: Step = internalMode ? 1 : 3;
  const goBack = () => {
    setErrors({});
    setFormError(null);
    setTurnstileToken(null);
    setStep((current) => (current > 1 ? ((current - 1) as Step) : current));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    // Enter and the button both land here: earlier steps only advance, the last one also submits.
    const checked = step < lastStep ? [step] : STEPS;
    const nextErrors = checked.reduce<Errors>((all, target) => ({ ...all, ...validate(target) }), {});
    setErrors(nextErrors);
    setFormError(null);
    if (Object.keys(nextErrors).length > 0) {
      const firstBad = checked.find((target) => Object.keys(validate(target)).length > 0);
      if (firstBad && firstBad !== step && !internalMode) setStep(firstBad);
      return;
    }
    if (step < lastStep) {
      setStep((step + 1) as Step);
      return;
    }

    if (turnstileEnabled && !turnstileToken) {
      setFormError({ key: "err.captchaFailed" });
      return;
    }

    setPending(true);
    trackJourney("registration_submit", "attempted");

    try {
      const { name, surname } = splitName(fullName);
      const attribution = readAttribution();
      const response = await api.register({
        email,
        password,
        name,
        surname,
        phone: phone || undefined,
        marketingConsent,
        legalAcceptance: internalMode ? undefined : legalAcceptance(acceptedTerms,privacyAcknowledged),
        lang,
        ...(referralCode ? { referralCode } : {}),
        ...(turnstileToken ? { turnstileToken } : {}),
        ...attribution,
        ...(sourceAnswer && sourceAnswer !== SOURCE_PREFER_NOT ? {
          source: sourceAnswer,
          medium: "self_reported",
          ...(sourceNote.trim() ? { campaign: sourceNote.trim().slice(0, 80) } : {}),
        } : {}),
      });
      trackJourney("registration_submit", "completed");

      // Maskelenmiş hedef state'te; satın alma niyeti güvenli bir iç yolda taşınır.
      navigate(
        `/verify-otp?email=${encodeURIComponent(email)}&next=${encodeURIComponent(intendedNext)}`,
        {
          state: {
            sentTo: response.otpSentTo,
            channel: response.otpChannel,
            devOtp: response.otp,
            expiresInSeconds: response.otpExpiresInSeconds,
          },
        },
      );
    } catch (caught) {
      trackJourney("registration_submit", "failed");
      const message = apiMessage(caught);
      const owner = stepForApiError(message.code);
      if (owner && !internalMode) {
        // The failing field lives on an earlier step: go back and show the error next to it.
        setErrors(owner.field ? { [owner.field]: t(message.key, message.vars) } : {});
        setStep(owner.step);
      } else {
        setFormError(message);
      }
      setTurnstileToken(null);
      resetCaptcha();
      setPending(false);
    }
  };

  return (
    <AuthShell
      titleAriaLabel={`${t("auth.registerTitleA")} ${t("auth.registerTitleB")}`}
      title={
        <>
          {t("auth.registerTitleA")}{" "}
          <span>{t("auth.registerTitleB")}</span>
        </>
      }
      subtitle={t("auth.registerSubtitle")}
      footer={
        <>
          {t("auth.hasAccount")}{" "}
          <Link viewTransition
            to={withNext("/login", intendedNext)}
            className="text-accent hover:text-accent transition-colors"
          >
            {t("auth.doLogin")}
          </Link>
        </>
      }
    >
      <form method="post" onSubmit={handleSubmit} noValidate className="space-y-5">
        {!internalMode && (
          <nav aria-label={t("auth.stepsLabel")}>
            <p className="mb-3 text-xs text-fg-subtle">{t("auth.stepOf", { n: step, total: 3 })}</p>
            <ol className="grid grid-cols-3 gap-2">
              {STEPS.map((n) => {
                const done = n < step;
                const current = n === step;
                return (
                  <li key={n} aria-current={current ? "step" : undefined} className="min-w-0">
                    <span className={`block h-1 rounded-full ${done || current ? "bg-accent" : "bg-line"}`} />
                    <span className={`mt-2 flex items-start gap-1.5 text-xs ${current ? "font-semibold text-fg" : "text-fg-subtle"}`}>
                      <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border text-[11px] ${done ? "border-accent bg-accent text-bg" : current ? "border-accent text-fg" : "border-line"}`}>
                        {done ? <Check size={11} aria-hidden="true" /> : n}
                      </span>
                      <span className="min-w-0 break-words leading-5">{t(STEP_KEYS[n])}</span>
                    </span>
                  </li>
                );
              })}
            </ol>
          </nav>
        )}
        {!internalMode && (
          <h2 ref={headingRef} tabIndex={-1} className="text-lg font-semibold tracking-[-0.02em] text-fg outline-none">
            {t(STEP_KEYS[step])}
          </h2>
        )}

        {(internalMode || step === 1) && <div className="space-y-5">
          {!internalMode && <div>
            <div data-testid="signup-plan" className="flex items-center justify-between gap-3 rounded-xl border border-line bg-elev px-3.5 py-3">
              <div className="min-w-0 text-sm">
                <span className="block text-[11px] font-medium text-fg-subtle">{t("auth.plan")}</span>
                {selectedPlan ? (
                  <>
                    <span className="flex flex-wrap items-baseline gap-x-1.5">
                      <span className="font-medium text-fg">{pick(selectedPlan.name)}</span>
                      <strong className="font-semibold text-fg">{formatPrice(planPrice(selectedPlan, yearly ? "yearly" : "monthly").monthly, lang, selectedPlan.currency)}</strong>
                      <span className="text-xs text-fg-subtle">{yearly ? copy.monthlyEquivalent : t("plans.perMonth")}</span>
                    </span>
                    {isFreePlan(selectedPlan) && <span className="mt-0.5 block text-[11px] leading-relaxed text-fg-subtle">{freeCopy.permanent}</span>}
                    {yearly && !isFreePlan(selectedPlan) && <span className="mt-0.5 block text-[11px] leading-relaxed text-fg-subtle">{copy.annualBilling(formatPrice(planPrice(selectedPlan, "yearly").total, lang, selectedPlan.currency))}</span>}
                  </>
                ) : (
                  <span className="font-medium text-fg">{planId && catalog.loading ? t("common.loading") : t("auth.planNone")}</span>
                )}
              </div>
              <button type="button" aria-expanded={pickerOpen} onClick={() => setPickerOpen((open) => !open)} className="shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-medium text-accent transition-colors hover:bg-accent/10">
                {pickerOpen ? t("auth.planClose") : t("auth.planChange")}
              </button>
            </div>
            {selectedPlan && <div className="mt-3 space-y-2 rounded-xl border border-line bg-elev p-4 text-xs leading-relaxed text-fg-muted">
              <p>{isFreePlan(selectedPlan) ? freeCopy.scope : copy.taxNote}</p>
              {offerOpen && !isFreePlan(selectedPlan) && selectedOffer && <><p className="font-medium">{yearly ? copy.directOfferAnnual(offerPercent, formatPrice(selectedOffer.total, lang, selectedPlan.currency)) : copy.directOffer(offerPercent, formatPrice(selectedOffer.monthly, lang, selectedPlan.currency))}</p><p>{copy.offerTerms}</p></>}
              {selectedPlan.id === trialPlan?.id && <><p>{copy.trialScope(selectedPlan.app_quota)}</p><p className="font-medium">{copy.trialRenewal(formatPrice(Number(selectedPlan.monthly_price), lang, selectedPlan.currency))}</p><p>{copy.trialPayment}</p></>}
            </div>}
            {/* Radios stay mounted (hidden) so the chosen plan survives opening and closing the picker. */}
            <fieldset hidden={!pickerOpen || internalMode} className="mt-3">
              <legend className="sr-only">{t("auth.plan")}</legend>
              <div className="grid grid-cols-2 gap-2">
                {catalog.loading && !catalog.data ? (
                  <p className="col-span-2 rounded-xl border border-line bg-elev px-4 py-5 text-sm text-fg-muted">
                    {t("common.loading")}
                  </p>
                ) : catalog.error ? (
                  <p role="alert" className="col-span-2 rounded-xl border border-danger/30 bg-danger/5 px-4 py-5 text-sm text-danger">
                    {t(catalog.error.key, catalog.error.vars)}
                  </p>
                ) : signupPlans.map((plan) => {
                  const selected = plan.id === planId;
                  const price = planPrice(plan, yearly ? "yearly" : "monthly");
                  return (
                    <label
                      key={plan.id}
                      className={`cursor-pointer rounded-xl border px-3.5 py-3 transition-colors ${
                        selected
                          ? "border-accent/70 bg-accent/10"
                          : "border-line bg-elev hover:border-line-strong"
                      }`}
                    >
                      <input
                        type="radio"
                        name="plan"
                        value={plan.id}
                        checked={selected}
                        onChange={() => setPlanId(plan.id)}
                        className="sr-only"
                      />
                      <span className="block text-sm font-medium text-fg">{pick(plan.name)}</span>
                      <span className="mt-1 flex flex-wrap items-baseline gap-x-1.5 text-xs text-fg-subtle">
                        <strong className="font-semibold text-fg">{formatPrice(price.monthly, lang, plan.currency)}</strong>
                        <span>{yearly ? copy.monthlyEquivalent : t("plans.perMonth")}</span>
                        <span>{isFreePlan(plan) ? `· ${freeCopy.permanent}` : `· ${copy.taxIncluded}`}</span>
                      </span>
                      {plan.id === trialPlan?.id && <span className="mt-2 block text-[11px] font-medium text-accent">{t("plans.trialDays", { days: plan.trial_days! })}</span>}
                    </label>
                  );
                })}

                {/* Herhangi bir pakete zorlamadan kayıt olabilme seçeneği */}
                <label
                  className={`col-span-2 cursor-pointer rounded-xl border px-3.5 py-3 transition-colors ${
                    planId === NO_PLAN
                      ? "border-accent/70 bg-accent/10"
                      : "border-line bg-elev hover:border-line-strong"
                  }`}
                >
                  <input
                    type="radio"
                    name="plan"
                    value={NO_PLAN}
                    checked={planId === NO_PLAN}
                    onChange={() => setPlanId(NO_PLAN)}
                    className="sr-only"
                  />
                  <span className="block text-sm font-medium text-fg">{t("auth.planNone")}</span>
                  <span className="block text-xs text-fg-subtle mt-0.5">
                    {t("auth.planNoneDesc")}
                  </span>
                </label>
              </div>
            </fieldset>
          </div>}

          <Field
            label={t("auth.fullName")}
            name="fullName"
            autoComplete="name"
            maxLength={80}
            placeholder={t("auth.fullNamePlaceholder")}
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            error={errors.fullName}
          />

          <Field
            label={t("auth.email")}
            name="email"
            type="email"
            autoComplete="email"
            maxLength={254}
            placeholder={t("auth.emailPlaceholder")}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            error={errors.email}
          />
          {internalMode && <p className="-mt-3 text-xs text-fg-subtle">Şirket içi kayıt için yalnızca @example.com e-posta adresi kabul edilir.</p>}

          <div>
            <PasswordField
              label={t("auth.password")}
              name="password"
              autoComplete="new-password"
              placeholder={t("auth.passwordPlaceholder")}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              error={errors.password}
            />
            <PasswordStrength password={password} onSuggest={setPassword} />
          </div>
        </div>}

        {(internalMode || step === 2) && <div className="space-y-5">
          {!internalMode && <div className="space-y-3">
            <div>
              <label htmlFor="source" className="mb-2 block text-xs font-medium text-fg-muted">{t("auth.sourceQuestion")}</label>
              <select
                id="source"
                name="source"
                value={sourceAnswer}
                onChange={(event) => { setSourceAnswer(event.target.value); setErrors(({ source: _cleared, ...rest }) => rest); }}
                aria-required="true"
                aria-invalid={errors.source ? true : undefined}
                aria-describedby={errors.source ? "source-error" : undefined}
                className={`w-full rounded-xl border bg-elev px-4 py-3 text-sm text-fg outline-none focus:border-brand ${errors.source ? "border-danger/60" : "border-line"}`}
              >
                <option value="">{t("auth.sourceChoose")}</option>
                {SOURCE_OPTIONS.map((value) => <option key={value} value={value}>{t(`auth.source.${value}`)}</option>)}
                <option value={SOURCE_PREFER_NOT}>{t("auth.sourceSkip")}</option>
              </select>
              {errors.source && <p id="source-error" className="mt-1.5 text-xs text-danger">{errors.source}</p>}
            </div>
            {(sourceAnswer === "friend" || sourceAnswer === "other") && (
              <input
                type="text"
                maxLength={80}
                value={sourceNote}
                onChange={(event) => setSourceNote(event.target.value)}
                aria-label={t("auth.sourceQuestion")}
                placeholder={pick({
                  tr: sourceAnswer === "friend" ? "Arkadaşınızın adı veya kullanıcı adı (isteğe bağlı)" : "Nereden duydunuz? (isteğe bağlı)",
                  en: sourceAnswer === "friend" ? "Your friend's name or handle (optional)" : "Where did you hear about us? (optional)",
                  de: sourceAnswer === "friend" ? "Name oder Benutzername Ihres Freundes (optional)" : "Details (optional)",
                  fr: sourceAnswer === "friend" ? "Nom ou pseudo de votre ami (facultatif)" : "Précision (facultatif)",
                  zh: sourceAnswer === "friend" ? "推荐您的朋友姓名或用户名（选填）" : "请补充具体渠道（选填）",
                })}
                className="w-full rounded-xl border border-line bg-elev px-4 py-2.5 text-sm text-fg outline-none placeholder:text-fg-subtle focus:border-brand"
              />
            )}
          </div>}

          <div>
            <Field
              label={internalMode ? t("auth.phone") : `${t("auth.phone")} (${t("auth.optional")})`}
              name="phone"
              type="tel"
              autoComplete="tel"
              inputMode="tel"
              maxLength={20}
              placeholder={t("auth.phonePlaceholder")}
              value={phone}
              onChange={(event) => setPhone(event.target.value.replace(/[^\d+\s]/g, "").slice(0, 20))}
              error={errors.phone}
            />
            {!errors.phone && (
              <p className="mt-1.5 text-xs text-fg-subtle">{t("auth.phoneHint")}</p>
            )}
            {internalMode && !errors.phone && (
              <p className="mt-1.5 text-xs text-fg-subtle">Doğrulama kodu bu numaraya SMS ile gönderilir.</p>
            )}
          </div>
        </div>}

        {(internalMode || step === 3) && <div className="space-y-5">
          {!internalMode && <div><LegalConsent context="REGISTER" accepted={acceptedTerms} onAcceptedChange={setAcceptedTerms} privacyAcknowledged={privacyAcknowledged} onPrivacyChange={setPrivacyAcknowledged}/>{errors.terms&&<p className="mt-2 text-xs text-danger">{errors.terms}</p>}</div>}

          {!internalMode && <label className="flex items-start gap-2.5 text-xs text-fg-muted cursor-pointer leading-relaxed">
            <input
              type="checkbox"
              name="marketingConsent"
              checked={marketingConsent}
              onChange={(event) => setMarketingConsent(event.target.checked)}
              className="mt-0.5 w-4 h-4 shrink-0 rounded border-line bg-elev accent-brand"
            />
            <span>{t("auth.marketingConsent")}</span>
          </label>}

          <TurnstileWidget ref={captcha} onToken={setTurnstileToken} />
        </div>}

        {formError && (
          <p role="alert" className="text-xs text-danger">
            {t(formError.key, formError.vars)}
          </p>
        )}

        <div className="flex items-stretch gap-3">
          {!internalMode && step > 1 && (
            <button type="button" onClick={goBack} disabled={pending} className="min-h-12 shrink-0 rounded-xl border border-line px-5 text-sm font-medium text-fg transition hover:border-brand/50 disabled:opacity-60">
              {t("auth.back")}
            </button>
          )}
          <div className="min-w-0 flex-1">
            <SubmitButton pending={pending}>{step < lastStep ? t("auth.continue") : t("auth.registerButton")}</SubmitButton>
          </div>
        </div>
        {!internalMode && <details className="rounded-xl border border-line px-4 py-3">
          <summary className="cursor-pointer text-sm font-medium text-fg">{t("auth.frictionPrompt")}</summary>
          <p className="mt-2 text-xs leading-relaxed text-fg-subtle">{t("auth.frictionPrivacy")}</p>
          <div className="mt-3 flex flex-col gap-3 sm:flex-row">
            <select value={frictionReason} onChange={(event) => setFrictionReason(event.target.value as RegistrationFeedbackReason | "")} className="min-h-11 flex-1 rounded-xl border border-line bg-elev px-3 text-sm text-fg outline-none focus:border-brand">
              <option value="">{t("auth.frictionChoose")}</option>
              {(["price", "unclear", "trust", "missing_feature", "technical", "not_ready", "other"] as const).map((value) => <option key={value} value={value}>{t(`auth.friction.${value}`)}</option>)}
            </select>
            <button type="button" disabled={!frictionReason || feedbackPending || feedbackSent} onClick={() => void sendFrictionFeedback()} className="min-h-11 rounded-xl border border-line px-4 text-sm font-medium text-fg transition hover:border-brand/50 disabled:opacity-50">{feedbackSent ? t("auth.frictionSent") : feedbackPending ? t("auth.frictionSending") : t("auth.frictionSend")}</button>
          </div>
          {feedbackFailed && <p role="alert" className="mt-2 text-xs text-red-400">{t("auth.frictionError")}</p>}
        </details>}
      </form>
    </AuthShell>
  );
}
