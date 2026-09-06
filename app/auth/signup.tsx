import { Link, useNavigate, useSearchParams } from "react-router";
import type { Route } from "./+types/signup";
import { langFromMatches, metaFor } from "../i18n/meta";
import AuthShell from "./auth-shell";
import { Field, PasswordField, SubmitButton } from "./form-fields";
import { usePreferences } from "../i18n/context";

export function meta({ matches }: Route.MetaArgs) {
  return metaFor("register", langFromMatches(matches));
}


/** Kullanıcı henüz bir paket seçmek istemediğinde kullanılan işaret değer. */
const NO_PLAN = "";

export default function Signup() {
  const { t, pick, lang } = usePreferences();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const requestedPlan = searchParams.get("plan");

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [pending, setPending] = useState(false);




    event.preventDefault();

    setErrors(nextErrors);

    setPending(true);
  };

  return (
    <AuthShell
      title={
        <>
          {t("auth.registerTitleA")}{" "}
        </>
      }
      subtitle={t("auth.registerSubtitle")}
      footer={
        <>
          {t("auth.hasAccount")}{" "}
            {t("auth.doLogin")}
          </Link>
        </>
      }
    >
                <label
                      : "border-line bg-elev hover:border-line-strong"
                  }`}
                >
                  <input
                    type="radio"
                    name="plan"
                    className="sr-only"
                  />
                  <span className="block text-xs text-fg-subtle mt-0.5">
                  </span>
                </label>

              <input
              />
          </div>


            <input
              type="checkbox"
              className="mt-0.5 w-4 h-4 shrink-0 rounded border-line bg-elev accent-brand"
            />

      </form>
    </AuthShell>
  );
}
