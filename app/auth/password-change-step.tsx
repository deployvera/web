import { useState } from "react";
import { KeyRound } from "lucide-react";
import { PasswordField, SubmitButton } from "./form-fields";
import PasswordStrength from "./password-strength";
import { usePreferences } from "../i18n/context";
import type { ApiMessage } from "../api/errors";

/**
 * Girişin zorunlu şifre değiştirme adımı.
 *
 * Bu ekran göründüğünde oturum HENÜZ açılmamıştır: sunucu parolayı (ve
 * varsa ikinci faktörü) doğruladı ama şifre süresi dolduğu ya da yönetici
 * sıfırladığı için erişim jetonu vermedi.
 */
export default function PasswordChangeStep({
  reason,
  onSubmit,
  pending,
  error,
}: {
  reason: "EXPIRED" | "ADMIN_RESET";
  onSubmit: (password: string) => void;
  pending: boolean;
  error: ApiMessage | null;
}) {
  const { t } = usePreferences();
  const [password, setPassword] = useState("");
  const [again, setAgain] = useState("");
  const [mismatch, setMismatch] = useState<string | undefined>();

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (password !== again) {
      setMismatch(t("rs.mismatch"));
      return;
    }
    setMismatch(undefined);
    onSubmit(password);
  };

  return (
    <form method="post" onSubmit={handleSubmit} noValidate className="space-y-5">
        {reason === "ADMIN_RESET" ? t("pc.leadAdmin") : t("pc.leadExpired")}
      </p>

      <div>
        <PasswordField
          label={t("pc.new")}
          name="password"
          autoComplete="new-password"
          placeholder={t("auth.passwordPlaceholder")}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        <PasswordStrength
          password={password}
          onSuggest={(value) => {
            setPassword(value);
            setAgain(value);
          }}
        />
      </div>

      <PasswordField
        label={t("pc.again")}
        name="passwordAgain"
        autoComplete="new-password"
        placeholder={t("auth.passwordPlaceholder")}
        value={again}
        onChange={(event) => setAgain(event.target.value)}
        error={mismatch}
      />

      {error && (
          {t(error.key, error.vars)}
        </p>
      )}

      <SubmitButton pending={pending}>{t("pc.submit")}</SubmitButton>
    </form>
  );
}
