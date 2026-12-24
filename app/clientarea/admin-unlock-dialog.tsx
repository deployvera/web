import { useEffect, useId, useRef, useState } from "react";
import { Link } from "react-router";
import { LoaderCircle, Lock } from "lucide-react";
import { api, hasAdminUnlock, subscribeAdminSecurity } from "../api/client";
import { unlockAdminArea } from "../api/admin-unlock";
import { canSubmitUnlock, normalizeUnlockCredential, unlockLeavesDialogOpen } from "../api/admin-unlock-logic";
import { apiMessage, type ApiMessage } from "../api/errors";
import { Modal } from "../components/confirmation-dialog";
import OtpInput, { EMPTY_OTP } from "../auth/otp-input";
import { internalMode as buildTimeInternalMode } from "../lib/internal-mode";
import { usePreferences } from "../i18n/context";

type Mode = "code" | "password" | "setup";

/**
 * Müşteri panelinden çıkmadan yönetim kilidini açan pencere.
 *
 * Yönetim sayfasındaki formla aynı uçları (`/admin/session`, `/admin/unlock`),
 * aynı doğrulama kurallarını ve aynı jeton saklamasını kullanır; yeni bir yol
 * ya da bypass yoktur. Doğrulama kodu yalnız bu bileşenin yerel durumunda
 * yaşar: gönderilir gönderilmez temizlenir, URL'e/depoya/log'a yazılmaz.
 *
 * `onDone(true)` kilit açıldığında, `onDone(false)` vazgeçildiğinde ya da
 * kilit açılamayacak durumlarda (oturum bitti, yönetici değil) çağrılır.
 */
export function AdminUnlockDialog({ onDone }: { onDone: (unlocked: boolean) => void }) {
  const { t } = usePreferences();
  const [mode, setMode] = useState<Mode>(buildTimeInternalMode ? "password" : "code");
  const [checked, setChecked] = useState(false);
  const [value, setValue] = useState("");
  const [digits, setDigits] = useState(EMPTY_OTP);
  const [recoveryMode, setRecoveryMode] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ApiMessage | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const busyRef = useRef(false);
  const leadId = useId();
  const errorId = useId();

  const passwordMode = mode === "password";
  // Kutular yalnız 6 haneli kodu alır; kurtarma kodu ve parola düz alanda.
  const boxes = mode === "code" && !recoveryMode;
  const current = boxes ? digits.join("") : value;

  // Pencere açılırken sunucudan durumu öğren: zaten açık mı, parola mı kod mu,
  // MFA kurulu mu? Yönetici olmayan hesap 404 alır ve pencere kapanır.
  useEffect(() => {
    let alive = true;
    void api.adminSession().then(
      (session) => {
        if (!alive) return;
        if (session.unlocked) { onDone(true); return; }
        setMode(session.internalMode ? "password" : session.mfaSetupRequired ? "setup" : "code");
        setChecked(true);
      },
      (caught) => {
        if (!alive) return;
        if (!unlockLeavesDialogOpen(caught)) { onDone(false); return; }
        setError(apiMessage(caught));
        setChecked(true);
      },
    );
    return () => { alive = false; };
    // onDone sağlayıcıdan gelen sabit bir işlev; yalnız açılışta bir kez sorulur.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Başka bir sekme kilidi açtıysa bu pencere gereksiz: kapat ve devam ettir.
  useEffect(() => subscribeAdminSecurity((event) => { if (event === "unlocked" && hasAdminUnlock()) onDone(true); }), [onDone]);

  // Alan her görünür olduğunda (açılış, mod değişimi, hatadan sonra) odaklan.
  useEffect(() => {
    if (mode !== "setup") inputRef.current?.focus();
  }, [mode, checked, recoveryMode]);

  const submit = async (raw: string) => {
    const credential = normalizeUnlockCredential(raw, passwordMode);
    if (busyRef.current || !checked || !canSubmitUnlock(credential, passwordMode, false)) return;
    busyRef.current = true;
    setBusy(true);
    setError(null);
    // Gönderilen kod/parola artık durumda tutulmaz.
    setValue("");
    setDigits(EMPTY_OTP);
    try {
      await unlockAdminArea(credential, passwordMode);
      onDone(true);
    } catch (caught) {
      if (!unlockLeavesDialogOpen(caught)) { onDone(false); return; }
      setError(apiMessage(caught));
      busyRef.current = false;
      setBusy(false);
      window.setTimeout(() => inputRef.current?.focus(), 0);
    }
  };

  // Sunucu yanıtı beklenirken kapatmak sonucu belirsiz bırakırdı.
  const close = () => { if (!busyRef.current) onDone(false); };
  const describedBy = error ? `${leadId} ${errorId}` : leadId;

  return (
    <Modal title={t("unl.title")} onClose={close} descriptionId={leadId}>
      {mode === "setup" ? (
        <div className="space-y-4">
          <p id={leadId} className="text-sm leading-relaxed text-fg-muted">{t("ad.setupLead")}</p>
          <Link to="/clientarea/settings" onClick={() => onDone(false)} className="nv-btn nv-btn-primary w-full">{t("mfa.start")}</Link>
        </div>
      ) : (
        <form onSubmit={(event) => { event.preventDefault(); void submit(current); }} method="post" className="space-y-4" aria-busy={busy}>
          <p id={leadId} className="flex gap-2 text-sm leading-relaxed text-fg-muted">
            <Lock size={16} aria-hidden="true" className="mt-1 shrink-0 text-accent" />
            <span>{passwordMode ? t("unl.leadPassword") : t("unl.lead")}</span>
          </p>
          <div>
            {!boxes && <label htmlFor={`${leadId}-field`} className="block text-xs font-medium text-panel-muted">
              {passwordMode ? t("pc.current") : t("unl.codeLabel")}
            </label>}
            {boxes ? (
              <OtpInput
                digits={digits}
                onChange={setDigits}
                onComplete={(code) => void submit(code)}
                disabled={busy || !checked}
                invalid={Boolean(error)}
                label={t("unl.codeLabel")}
              />
            ) : passwordMode ? (
              <input
                key="password"
                id={`${leadId}-field`}
                ref={inputRef}
                type="password"
                autoComplete="current-password"
                data-dialog-focus=""
                value={value}
                readOnly={busy}
                aria-describedby={describedBy}
                aria-invalid={error ? true : undefined}
                onChange={(event) => setValue(event.target.value)}
                className="mt-1.5 w-full rounded-xl border border-panel-border bg-panel-bg px-4 py-3 text-sm text-fg outline-none focus:border-accent"
              />
            ) : (
              <input
                key="code"
                id={`${leadId}-field`}
                ref={inputRef}
                inputMode="numeric"
                autoComplete="one-time-code"
                autoCapitalize="off"
                spellCheck={false}
                data-dialog-focus=""
                value={value}
                readOnly={busy}
                placeholder="xxxxx-xxxxx"
                aria-describedby={describedBy}
                aria-invalid={error ? true : undefined}
                onChange={(event) => setValue(normalizeUnlockCredential(event.target.value, false))}
                className="mt-1.5 w-full rounded-xl border border-panel-border bg-panel-bg px-4 py-3 text-center font-mono text-lg tracking-[0.3em] text-fg outline-none focus:border-accent"
              />
            )}
            {!passwordMode && <p className="mt-1.5 text-xs text-panel-muted">{t("unl.codeHint")}</p>}
            {!passwordMode && (
              <button
                type="button"
                onClick={() => { setRecoveryMode((on) => !on); setValue(""); setDigits(EMPTY_OTP); }}
                className="mt-1 text-xs text-panel-muted underline underline-offset-4 hover:text-fg"
              >
                {recoveryMode ? t("mfa.backToCode") : t("mfa.useRecovery")}
              </button>
            )}
          </div>

          <div id={errorId} aria-live="assertive">
            {error && <p role="alert" className="text-xs text-danger">{t(error.key, error.vars)}</p>}
          </div>
          {!checked && !error && <p role="status" className="text-xs text-panel-muted">{t("unl.checking")}</p>}

          <button
            type="submit"
            disabled={busy || !checked || !canSubmitUnlock(normalizeUnlockCredential(current, passwordMode), passwordMode, busy)}
            className="nv-btn nv-btn-primary w-full disabled:cursor-not-allowed disabled:opacity-50"
          >
            {busy && <LoaderCircle size={16} aria-hidden="true" className="motion-safe:animate-spin" />}
            {t("ad.unlock")}
          </button>
        </form>
      )}
      <Link
        to="/tiramisu"
        onClick={() => { if (!busyRef.current) onDone(false); }}
        className="mt-4 block text-center text-xs text-panel-muted underline underline-offset-4 hover:text-fg"
      >
        {t("unl.openAdmin")}
      </Link>
    </Modal>
  );
}
