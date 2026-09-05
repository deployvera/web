import { Link, useNavigate, useSearchParams } from "react-router";
import type { Route } from "./+types/signup";
import AuthShell from "./auth-shell";
import { Field, PasswordField, SubmitButton } from "./form-fields";

}


export default function Signup() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();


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
        </>
      }
      footer={
        <>
          </Link>
        </>
      }
    >
                <label
                  }`}
                >
                  <input
                    type="radio"
                    name="plan"
                    className="sr-only"
                  />
                  </span>
                </label>
          </div>




            <input
              type="checkbox"
            />

      </form>
    </AuthShell>
  );
}
