import { useState } from "react";
import { KeyRound, ShieldAlert } from "lucide-react";
import { api } from "../../api/client";
import { useApi } from "../../api/use-api";
import { apiMessage, type ApiMessage } from "../../api/errors";
import { forgetSession } from "../../api/session";
import PasswordStrength from "../../auth/password-strength";
import { usePreferences } from "../../i18n/context";
import { Card } from "../ui";

const inputClass =
  "w-full rounded-xl border border-panel-border bg-panel-bg px-3.5 py-2.5 text-sm text-fg outline-none transition-colors placeholder:text-fg-subtle focus:border-accent/60";

function Field({
  label,
  value,
  onChange,
  error,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
}) {
  return (
    <div>
      <label className="block text-xs font-medium text-panel-muted">{label}</label>
      <input
        type="password"
        autoComplete="new-password"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={`${inputClass} mt-1.5`}
      />
      {error && <p className="mt-1.5 text-xs text-danger">{error}</p>}
    </div>
  );
}

/**
 * Şifre değiştirme ve yenileme politikası.
 *
 * Değiştirme, tüm cihazlardaki oturumları düşürüyor — bu oturum dahil.
 * Kullanıcıyı şaşırtmamak için önce uyarıyoruz, sonra giriş ekranına
 * yönlendiriyoruz.
 */
export default function PasswordCard() {
  const { t } = usePreferences();
  const policy = useApi(() => api.passwordPolicy(), []);
  const policyData = policy.data;
  const minLength = policy.data?.minLength ?? 8;

  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [again, setAgain] = useState("");
  const [mismatch, setMismatch] = useState<string | undefined>();
  const [error, setError] = useState<ApiMessage | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (next.length < minLength) {
      setMismatch(t("pc.tooShort", { min: minLength }));
      return;
    }
    if (next !== again) {
      setMismatch(t("rs.mismatch"));
      return;
    }
    setMismatch(undefined);
    setError(null);
    setBusy(true);

    try {
      await api.changePassword(current, next);
      setDone(true);
      // Sunucu oturumları düşürdü; yereldeki izleri de siliyoruz.
      forgetSession();
      setTimeout(() => {
        window.location.href = "/login";
      }, 2200);
    } catch (caught) {
      setError(apiMessage(caught));
      setBusy(false);
    }
  };

  const updateExpiry = async (enabled: boolean, days = policy.data?.selectedDays ?? policy.data?.maxAgeDays) => {
    try {
      await api.setPasswordPolicy(enabled, days);
      await policy.reload();
    } catch (caught) {
      setError(apiMessage(caught));
    }
  };

  if (done) {
    return (
      <Card className="p-5 sm:p-6">
        <p className="text-sm text-fg">{t("pc.changed")}</p>
      </Card>
    );
  }

  return (
    <Card className="p-5 sm:p-6">
      <div className="flex items-center gap-2.5">
        <KeyRound size={17} className="text-accent" />
        <h2 className="text-sm font-semibold text-fg">{t("pc.changeTitle")}</h2>
      </div>

      <form method="post" onSubmit={(event) => void submit(event)} className="mt-4 space-y-4">
        <Field label={t("pc.current")} value={current} onChange={setCurrent} />

        <div>
          <Field label={t("pc.new")} value={next} onChange={setNext} />
          <PasswordStrength
            password={next}
            onSuggest={(value) => {
              setNext(value);
              setAgain(value);
            }}
          />
        </div>

        <Field label={t("pc.again")} value={again} onChange={setAgain} error={mismatch} />

        <p className="text-xs text-fg-subtle">{t("pc.minHint", { min: minLength })}</p>
        <p className="text-xs text-fg-subtle">{t("pc.changeHint")}</p>

        {error && <p className="text-xs text-danger">{t(error.key, error.vars)}</p>}

        <button
          type="submit"
          disabled={busy || !current || next.length < minLength}
          className="nv-btn nv-btn-primary inline-flex items-center gap-2 disabled:opacity-50"
        >
          <KeyRound size={15} />
          {t("pa.changePassword")}
        </button>
      </form>

      {/* Yenileme hatırlatması. Internal kurulumunda API bunu kalıcı olarak kapatır. */}
      {policyData && !policyData.permanent && (
        <div className="mt-6 border-t border-panel-border pt-5">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <h3 className="text-xs font-medium text-fg">{t("pc.expiryTitle")}</h3>
              <p className="mt-1 text-xs text-panel-muted">
                {policyData.enabled
                  ? t("pc.expiryOn", { days: policyData.selectedDays ?? policyData.maxAgeDays })
                  : t("pc.expiryOff", { days: policyData.hardMaxAgeDays })}
              </p>
            </div>

            <label className="relative inline-flex shrink-0 cursor-pointer items-center">
              <input
                type="checkbox"
                checked={policyData.enabled}
                onChange={(event) => void updateExpiry(event.target.checked)}
                className="peer sr-only"
              />
              <span className="panel-toggle" />
            </label>
          </div>

          {policyData.enabled && policyData.hardMaxAgeDays > policyData.maxAgeDays && (
            <label className="mt-4 block text-xs text-panel-muted">
              Yenileme aralığı
              <select
                value={policyData.selectedDays ?? policyData.maxAgeDays}
                onChange={(event) => void updateExpiry(true, Number(event.target.value))}
                className="ml-2 rounded-lg border border-panel-border bg-panel-bg px-2 py-1 text-fg"
              >
                {Array.from(
                  { length: Math.floor((policyData.hardMaxAgeDays - policyData.maxAgeDays) / 30) + 1 },
                  (_, index) => policyData.maxAgeDays + index * 30,
                ).map((days) => <option key={days} value={days}>{days} gün</option>)}
              </select>
            </label>
          )}

          {/* Kapalıyken sorumluluğun kullanıcıda olduğunu açıkça yazıyoruz. */}
          {!policyData.enabled && (
            <p className="mt-3 flex items-start gap-2 rounded-xl border border-warning/25 bg-warning/[0.07] px-3.5 py-2.5 text-xs leading-relaxed text-fg-muted">
              <ShieldAlert size={14} className="mt-px shrink-0 text-warning" />
              {t("pc.expiryWarning")}
            </p>
          )}
        </div>
      )}
    </Card>
  );
}
