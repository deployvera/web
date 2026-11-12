import {billingCurrency,currencyForLanguage} from "../data/currency";
import LegalConsent, { legalAcceptance } from "../legal/consent";
import { freePlanCopy } from "../data/free-plan";
import { Link, useNavigate, useSearchParams } from "react-router";
import type { Route } from "./+types/signup";
import { langFromMatches, metaFor } from "../i18n/meta";
import AuthShell from "./auth-shell";
import { Field, PasswordField, SubmitButton } from "./form-fields";
import PasswordStrength from "./password-strength";
import { formatPrice } from "../data/plans";
import { availableTrialPlan, isFreePlan, directPurchaseOffer, offerCopy, planPrice } from "../data/offer-copy";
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
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<ApiMessage | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!catalog.data || !planId) return;
    if (!signupPlans.some((plan) => plan.id === planId)) setPlanId(NO_PLAN);
  }, [catalog.data, planId, signupPlans]);

  const intendedNext = authDestination(searchParams, planId);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setErrors(nextErrors);
    setFormError(null);

    setPending(true);
    trackJourney("registration_submit", "attempted");

    try {
      const { name, surname } = splitName(fullName);
      const response = await api.register({
        email,
        password,
        name,
        surname,
        phone: phone || undefined,
        marketingConsent,
        legalAcceptance: internalMode ? undefined : legalAcceptance(acceptedTerms,privacyAcknowledged),
        lang,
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
          </div>}

          />

          <Field
          />
        </div>}

        </div>}



        {formError && (
          <p role="alert" className="text-xs text-danger">
            {t(formError.key, formError.vars)}
          </p>
        )}

      </form>
    </AuthShell>
  );
}
