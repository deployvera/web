import { useState } from "react";
import { Link } from "react-router";
import { MailCheck } from "lucide-react";
import type { Route } from "./+types/forgot-password";
import { langFromMatches, metaFor } from "../i18n/meta";
import AuthShell from "./auth-shell";
import { Field, SubmitButton } from "./form-fields";
import { api, HostingApiError } from "../api/client";
import { apiMessage } from "../api/errors";
import { usePreferences } from "../i18n/context";

export function meta({ matches }: Route.MetaArgs) {
  return metaFor("forgot", langFromMatches(matches));
}

export default function ForgotPassword() {
  const { t } = usePreferences();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | undefined>();
  const [sent, setSent] = useState(false);
  const [pending, setPending] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setError(t("auth.emailError"));
      return;
    }
    setError(undefined);
    setPending(true);

    try {
      await api.forgotPassword(email);
    } catch (caught) {
      // Hız sınırı (429) hesap varlığını sızdırmaz: kayıtlı olsun olmasın aynı sayaç işler.
      // Bu yüzden yalnız bu durumda "gönderildi" yerine bekleme süresini gösteriyoruz;
      // diğer hatalar (ağ dahil) aynı ekrana düşer ki form hesap varlığını sızdırmasın.
      if (caught instanceof HostingApiError && caught.code === "RATE_LIMITED") {
        const message = apiMessage(caught);
        setError(t(message.key, message.vars));
        setPending(false);
        return;
      }
    }
    setPending(false);
    setSent(true);
  };

  return (
    <AuthShell
      titleAriaLabel={`${t("auth.forgotTitleA")} ${t("auth.forgotTitleB")}`}
      title={
        <>
          {t("auth.forgotTitleA")}{" "}
          <span>{t("auth.forgotTitleB")}</span>
        </>
      }
      subtitle={t("auth.forgotSubtitle")}
      footer={
        <>
          {t("auth.rememberedPassword")}{" "}
          <Link viewTransition to="/login" className="text-accent hover:text-accent transition-colors">
            {t("auth.doLogin")}
          </Link>
        </>
      }
    >
      {sent ? (
        <div className="rounded-2xl border border-accent/30 bg-accent/10 p-6">
          <MailCheck size={22} className="text-accent" />
          <p className="mt-3 text-sm text-fg leading-relaxed">{t("auth.resetSent", { email })}</p>
          <button
            type="button"
            onClick={() => setSent(false)}
            className="mt-4 text-xs text-fg-muted hover:text-fg transition-colors"
          >
            {t("auth.tryAnother")}
          </button>
        </div>
      ) : (
        <form method="post" onSubmit={(event) => void handleSubmit(event)} noValidate className="space-y-5">
          <Field
            label={t("auth.email")}
            name="email"
            type="email"
            autoComplete="email"
            placeholder={t("auth.emailPlaceholder")}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            error={error}
          />
          <SubmitButton pending={pending}>{t("auth.forgotButton")}</SubmitButton>
        </form>
      )}
    </AuthShell>
  );
}
