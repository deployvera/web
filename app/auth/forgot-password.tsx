import { useState } from "react";
import { Link } from "react-router";
import { MailCheck } from "lucide-react";
import type { Route } from "./+types/forgot-password";
import AuthShell from "./auth-shell";
import { Field, SubmitButton } from "./form-fields";

}

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | undefined>();
  const [sent, setSent] = useState(false);

    event.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      return;
    }
    setError(undefined);
    setSent(true);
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
      {sent ? (
          <button
            type="button"
            onClick={() => setSent(false)}
            className="mt-4 text-xs text-fg-muted hover:text-fg transition-colors"
          >
          </button>
        </div>
      ) : (
          <Field
            name="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            error={error}
          />
        </form>
      )}
    </AuthShell>
  );
}
