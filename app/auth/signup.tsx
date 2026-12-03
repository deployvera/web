import {billingCurrency,currencyForLanguage} from "../data/currency";
import LegalConsent, { legalAcceptance } from "../legal/consent";
import { freePlanCopy } from "../data/free-plan";
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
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
>;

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

    }
    }
    setErrors(nextErrors);
    setFormError(null);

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
                <label
                      ? "border-accent/70 bg-accent/10"
                      : "border-line bg-elev hover:border-line-strong"
                  }`}
                >
                  <input
                    type="radio"
                    name="plan"
                    className="sr-only"
                  />
                  </span>
                </label>

          />

          <Field
          />

        </div>}



            <input
            />
        </div>}

        {formError && (
          <p role="alert" className="text-xs text-danger">
            {t(formError.key, formError.vars)}
          </p>
        )}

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
