import { useState } from "react";
import { ShieldCheck } from "lucide-react";
import { Field, SubmitButton } from "./form-fields";
import OtpInput, { EMPTY_OTP } from "./otp-input";
import { usePreferences } from "../i18n/context";
import type { ApiMessage } from "../api/errors";

/**
 * Girişin ikinci adımı.
 *
 * Bu ekran göründüğünde oturum HENÜZ açılmamıştır — sunucu parolayı
 * doğruladı ama erişim jetonu vermedi. Kodu doğru girene kadar elde
 * yalnızca kısa ömürlü bir ara jeton var.
 */
export default function MfaStep({
  onSubmit,
  pending,
  error,
}: {
  onSubmit: (code: string) => void;
  pending: boolean;
  error: ApiMessage | null;
}) {
  const { t } = usePreferences();
  const [code, setCode] = useState("");
  const [digits, setDigits] = useState(EMPTY_OTP);
  const [recoveryMode, setRecoveryMode] = useState(false);

  const send = (value: string) => {
    if (pending || !value) return;
    onSubmit(value);
    setCode("");
    setDigits(EMPTY_OTP);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    send(recoveryMode ? code.trim() : digits.join(""));
  };

  return (
    <form method="post" onSubmit={handleSubmit} noValidate className="space-y-5">
      <p className="flex items-start gap-2.5 rounded-xl border border-line bg-elev px-4 py-3 text-xs leading-relaxed text-fg-muted">
        <ShieldCheck size={15} className="mt-px shrink-0 text-accent" />
        {recoveryMode ? t("mfa.recoveryHint") : t("mfa.lead")}
      </p>

      {recoveryMode ? (
        // Kurtarma kodu harf içerir; kutular yalnız rakam alır.
        <Field
          label={t("mfa.code")}
          name="code"
          autoComplete="one-time-code"
          placeholder="xxxxx-xxxxx"
          value={code}
          onChange={(event) => setCode(event.target.value)}
        />
      ) : (
        <OtpInput
          digits={digits}
          onChange={setDigits}
          onComplete={send}
          disabled={pending}
          invalid={Boolean(error)}
          label={t("mfa.code")}
        />
      )}

      {error && (
        <p role="alert" className="text-xs text-danger">
          {t(error.key, error.vars)}
        </p>
      )}

      <SubmitButton pending={pending}>{t("mfa.verify")}</SubmitButton>

      <button
        type="button"
        onClick={() => {
          setRecoveryMode((value) => !value);
          setCode("");
          setDigits(EMPTY_OTP);
        }}
        className="w-full text-center text-xs text-fg-muted transition-colors hover:text-fg"
      >
        {recoveryMode ? t("mfa.backToCode") : t("mfa.useRecovery")}
      </button>
    </form>
  );
}
