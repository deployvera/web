import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import OtpInput, { EMPTY_OTP, OTP_LENGTH } from "../../auth/otp-input";
import { Check, Copy, ShieldCheck, ShieldOff } from "lucide-react";
import { api, databaseReauthIntent, type MfaState } from "../../api/client";
import { useApi } from "../../api/use-api";
import { apiMessage, type ApiMessage } from "../../api/errors";
import { useAuth } from "../../api/auth";
import { usePreferences } from "../../i18n/context";
import { Card } from "../ui";
import { DatabaseReauthDialog } from "../databases/database-reauth";

/** Kurulum QR'ı — otpauth adresini görsele çeviriyor. */
function SetupQr({ uri }: { uri: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!canvas.current) return;
    // Hata düzeltme seviyesi M: kod okunabilir kalırken görsel küçük.
    void QRCode.toCanvas(canvas.current, uri, {
      width: 180,
      margin: 1,
      errorCorrectionLevel: "M",
      color: { dark: "#0d0f12", light: "#ffffff" },
    });
  }, [uri]);

  return (
    <div className="inline-block rounded-xl bg-white p-3">
      <canvas ref={canvas} />
    </div>
  );
}

function CopyButton({ value, label }: { value: string; label: string }) {
  const { t } = usePreferences();
  const [copied, setCopied] = useState(false);

  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        } catch {
          // Pano izni yoksa kullanıcı elle seçebilir; sessizce geçiyoruz.
        }
      }}
      className="inline-flex items-center gap-1.5 rounded-full border border-panel-border px-3.5 py-1.5 text-xs text-fg transition-colors hover:bg-panel-hover"
    >
      {copied ? <Check size={13} /> : <Copy size={13} />}
      {copied ? t("mfa.copied") : label}
    </button>
  );
}

export default function MfaCard() {
  const { t } = usePreferences();
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const state = useApi(() => api.mfaState(), []);
  const [setup, setSetup] = useState<{ secret: string; uri: string } | null>(null);
  const [digits, setDigits] = useState(EMPTY_OTP);
  const code = digits.join("");
  const [recovery, setRecovery] = useState<string[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ApiMessage | null>(null);
  const [reauthOpen, setReauthOpen] = useState(false);

  const run = async (task: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await task();
    } catch (caught) {
      setError(apiMessage(caught));
    } finally {
      setBusy(false);
    }
  };

  const enabled = state.data?.enabled ?? false;

  const enable = (value: string) =>
    void run(async () => {
      setDigits(EMPTY_OTP);
      const result = await api.mfaEnable(value);
      setRecovery(result.recoveryCodes);
      setSetup(null);
      await state.reload();
    });

  const disable = (value: string) =>
    void run(async () => {
      setDigits(EMPTY_OTP);
      await api.mfaDisable(value);
      await state.reload();
    });

  return (
    <Card id="two-factor" data-tour="settings-security" className="p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-sm font-medium text-fg">
          {enabled ? (
            <ShieldCheck size={16} className="text-success" />
          ) : (
            <ShieldOff size={16} className="text-panel-muted" />
          )}
          {t("mfa.settingsTitle")}
        </h2>
        <span
          data-tone={enabled ? "green" : "neutral"}
          className="status-pill"
        >
          {enabled ? t("mfa.status.on") : t("mfa.status.off")}
        </span>
      </div>

      <p className="mt-2 text-xs leading-relaxed text-panel-muted">{t("mfa.settingsLead")}</p>

      {/* Kurtarma kodları yalnızca bir kez gösteriliyor. */}
      {recovery && (
        <div className="mt-5 rounded-xl border border-warning/30 bg-warning/[0.07] p-4">
          <h3 className="text-sm font-medium text-fg">{t("mfa.recoveryTitle")}</h3>
          <p className="mt-1.5 text-xs leading-relaxed text-fg-muted">{t("mfa.recoveryLead")}</p>
          <div className="mt-3 grid grid-cols-2 gap-x-6 gap-y-1.5 font-mono text-xs text-fg">
            {recovery.map((entry) => (
              <span key={entry}>{entry}</span>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <CopyButton value={recovery.join("\n")} label={t("mfa.copy")} />
            <button
              type="button"
              onClick={() => setRecovery(null)}
              className="nv-btn nv-btn-ghost panel-btn-sm"
            >
              {t("mfa.done")}
            </button>
          </div>
        </div>
      )}

      {/* Kurulum akışı */}
      {!enabled && setup && !recovery && (
        <div className="mt-5 space-y-4">
          <div className="flex flex-col items-start gap-4 sm:flex-row">
            <SetupQr uri={setup.uri} />
            <div className="min-w-0 flex-1">
              <p className="text-xs leading-relaxed text-panel-muted">{t("mfa.scanHint")}</p>
              <p className="mt-3 text-xs text-fg-subtle">{t("mfa.manualKey")}</p>
              <code className="mt-1 block break-all font-mono text-xs text-fg">
                {setup.secret}
              </code>
              <div className="mt-2">
                <CopyButton value={setup.secret} label={t("mfa.copy")} />
              </div>
            </div>
          </div>

          <div>
            <p className="text-xs text-panel-muted">{t("mfa.confirmHint")}</p>
            <div className="mt-2 max-w-sm space-y-3">
              <OtpInput
                digits={digits}
                onChange={setDigits}
                onComplete={enable}
                disabled={busy}
                invalid={Boolean(error)}
                label={t("mfa.code")}
              />
              <button
                type="button"
                disabled={busy || code.length !== OTP_LENGTH}
                onClick={() => enable(code)}
                className="nv-btn nv-btn-primary w-full disabled:opacity-50"
              >
                {t("mfa.enable")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Kapalıyken: kurulumu başlat */}
      {!enabled && !setup && !recovery && (
        <button
          type="button"
          disabled={busy}
          onClick={() => setReauthOpen(true)}
          className="nv-btn nv-btn-ghost panel-btn-sm mt-5 disabled:opacity-50"
        >
          {t("mfa.start")}
        </button>
      )}

      {reauthOpen && (
        <DatabaseReauthDialog
          purpose="security"
          intent={databaseReauthIntent.mfaSetup()}
          onClose={() => setReauthOpen(false)}
          onAuthorized={async (token) => {
            setSetup(await api.mfaSetup(token));
          }}
        />
      )}

      {/* Etkinken: durum ve kapatma */}
      {enabled && !recovery && (
        <div className="mt-5">
          <p className="text-xs text-panel-muted">
            {t("mfa.recoveryLeft", { count: state.data?.recoveryLeft ?? 0 })}
          </p>

          {isAdmin ? (
            // Yöneticide kapatma veritabanı seviyesinde engelli; düğmeyi
            // göstermek yerine nedenini söylüyoruz.
            <p className="mt-3 rounded-xl border border-warning/25 bg-warning/[0.07] px-4 py-3 text-xs text-fg-muted">
              {t("mfa.adminLocked")}
            </p>
          ) : (
            <div className="mt-3">
              <p className="text-xs text-fg-subtle">{t("mfa.disableHint")}</p>
              <div className="mt-2 max-w-sm space-y-3">
                <OtpInput
                  digits={digits}
                  onChange={setDigits}
                  onComplete={disable}
                  disabled={busy}
                  invalid={Boolean(error)}
                  autoFocus={false}
                  label={t("mfa.code")}
                />
                <button
                  type="button"
                  disabled={busy || code.length !== OTP_LENGTH}
                  onClick={() => disable(code)}
                  className="w-full rounded-xl border border-panel-border px-5 py-2 text-sm text-fg transition-colors hover:bg-panel-hover disabled:opacity-50"
                >
                  {t("mfa.disable")}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {error && <p className="mt-3 text-xs text-danger">{t(error.key, error.vars)}</p>}
    </Card>
  );
}

export type { MfaState };
