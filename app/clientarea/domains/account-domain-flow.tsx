import { useEffect, useRef, useState, type RefObject } from "react";
import { Link } from "react-router";
import { CheckCircle2, Loader2, RefreshCw } from "lucide-react";
import { api, HostingApiError, type AccountDomain } from "../../api/client";
import { apiMessage, type ApiMessage } from "../../api/errors";
import { ApiErrorText } from "../../api/error-text";
import { usePreferences } from "../../i18n/context";
import { Card } from "../ui";
import { BasePlacementField, DefaultToggle, WildcardStatus } from "./account-domain-parts";
import { DEFAULT_BASE_LABEL, accountZone, isValidBaseLabel, needsRecords, normalizeLabel } from "./account-domains";
import { DnsSetup, type FinishResult } from "./dns-setup";
import { isFinishNotReady } from "./dns-setup-helpers";
import { ENTER_MESSAGE } from "./motion";

type Step = 1 | 2 | 3 | 4;

const inputClass =
  "w-full rounded-xl border border-panel-border bg-panel-bg px-4 py-3 font-mono text-sm text-fg outline-none transition-colors placeholder:text-fg-subtle focus:border-accent";

/**
 * Sihirbazın "tüm projelerim için" yolu: alan adı, DNS kayıtları + doğrulama,
 * ardından varsayılan anahtarı. Adım ve `?domain=` kimliği URL ile taşınır; sayfa
 * yenilenirse yarım kalan kurulum kaldığı yerden sürer.
 */
export function AccountDomainFlow({
  step,
  setStep,
  headingRef,
  resumeId,
  onCreated,
}: {
  step: Step;
  setStep: (step: Step) => void;
  headingRef: RefObject<HTMLHeadingElement | null>;
  resumeId: string | null;
  onCreated: (id: string) => void;
}) {
  const { t } = usePreferences();
  const [input, setInput] = useState("");
  const [placement, setPlacement] = useState<"direct" | "sub">("direct");
  const [baseInput, setBaseInput] = useState(DEFAULT_BASE_LABEL);
  const [account, setAccount] = useState<AccountDomain | null>(null);
  const [busy, setBusy] = useState<"create" | "verify" | "toggle" | null>(null);
  const [resuming, setResuming] = useState(Boolean(resumeId));
  const [error, setError] = useState<ApiMessage | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!resumeId || account) {
      setResuming(false);
      return;
    }
    let alive = true;
    setResuming(true);
    api
      .accountDomains()
      .then(({ domains }) => {
        if (!alive) return;
        const found = domains.find((item) => item.id === resumeId);
        if (found) {
          setAccount(found);
          setStep(found.status === "VERIFIED" ? 4 : 3);
        } else setStep(2);
      })
      .catch((caught) => alive && setError(apiMessage(caught)))
      .finally(() => alive && setResuming(false));
    return () => {
      alive = false;
    };
    // Yalnızca ilk açılışta: sonraki durum değişimleri bu bileşenin kendi state'indedir.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resumeId]);

  // Hesap, adım değişiminden sonra gelebilir (oluşturma yanıtı); odak her durumda gerçek başlıkta kalır.
  const accountId = account?.id ?? null;
  const focusedFor = useRef<string | null>(null);
  useEffect(() => {
    if (!accountId || step < 3 || focusedFor.current === `${accountId}:${step}`) return;
    focusedFor.current = `${accountId}:${step}`;
    headingRef.current?.focus();
  }, [accountId, step, headingRef]);

  const typedDomain = input.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/.*$/, "");
  const baseValid = placement === "direct" || isValidBaseLabel(baseInput);

  const heading = (text: string) => (
    <h2 ref={headingRef} tabIndex={-1} className="text-lg font-medium text-fg outline-none">
      {text}
    </h2>
  );

  const create = async () => {
    const value = input.trim();
    if (!value || !baseValid) return;
    setBusy("create");
    setError(null);
    try {
      const { domain } = await api.createAccountDomain(value, placement === "sub" ? normalizeLabel(baseInput) : null);
      setAccount(domain);
      onCreated(domain.id);
      setStep(domain.status === "VERIFIED" ? 4 : 3);
    } catch (caught) {
      setError(apiMessage(caught));
    } finally {
      setBusy(null);
    }
  };

  const verify = async () => {
    if (!account) return;
    setBusy("verify");
    setError(null);
    setNotice(null);
    try {
      const { domain } = await api.verifyAccountDomain(account.id);
      setAccount(domain);
      if (step === 3) setStep(4);
      else setNotice(domain.wildcardReady === true ? t("acd.checkReady", { domain: domain.domain }) : t("acd.checkWaiting", { domain: domain.domain }));
    } catch (caught) {
      setError(apiMessage(caught));
    } finally {
      setBusy(null);
    }
  };

  /** Canlı izleme DNS'i görünce çağrılır: mevcut doğrulama ucu; `settled` hangi durumun "tamam" sayılacağıdır. */
  const finishWatch = (settled: "ownership" | "routing") => async (): Promise<FinishResult> => {
    if (!account) throw new HostingApiError({ httpStatus: 0, code: "NETWORK", message: "No domain" });
    try {
      const { domain } = await api.verifyAccountDomain(account.id);
      setAccount(domain);
      const ready = domain.status === "VERIFIED" && (settled === "ownership" || domain.wildcardReady === true);
      if (ready && settled === "routing") setNotice(t("acd.checkReady", { domain: domain.domain }));
      return ready ? "done" : "waiting";
    } catch (caught) {
      if (caught instanceof HostingApiError && isFinishNotReady(caught.code)) return "waiting";
      throw caught;
    }
  };

  const toggle = async (next: boolean) => {
    if (!account) return;
    setBusy("toggle");
    setError(null);
    try {
      const { domain } = await api.setAccountDomainAutoAssign(account.id, next);
      setAccount(domain);
    } catch (caught) {
      setError(apiMessage(caught));
    } finally {
      setBusy(null);
    }
  };

  if (resuming) {
    return <div className="h-56 animate-pulse rounded-2xl border border-panel-border bg-panel-card motion-reduce:animate-none" aria-hidden="true" />;
  }

  if (step === 2 || !account) {
    return (
      <Card className="p-5 sm:p-6">
        <form
          className="space-y-5"
          onSubmit={(event) => {
            event.preventDefault();
            void create();
          }}
        >
          <div>
            {heading(t("acd.wiz.step2Title"))}
            <p className="mt-1 text-sm text-panel-muted">{t("acd.wiz.step2Lead")}</p>
          </div>
          <div>
            <label htmlFor="acd-domain" className="text-sm font-medium text-fg">{t("dm.wiz.hostnameLabel")}</label>
            <input
              id="acd-domain"
              type="text"
              inputMode="url"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              autoComplete="off"
              value={input}
              onChange={(event) => setInput(event.currentTarget.value)}
              placeholder="ajans.com"
              aria-describedby="acd-domain-hint"
              className={`${inputClass} mt-2`}
            />
            <p id="acd-domain-hint" className="mt-2 text-xs text-panel-muted">
              {input.trim() ? t("acd.wiz.example", { domain: accountZone(typedDomain || "ajans.com", placement === "sub" && baseValid ? normalizeLabel(baseInput) : null) }) : t("dm.wiz.hostnameHint")}
            </p>
          </div>
          <BasePlacementField
            domain={typedDomain}
            placement={placement}
            onPlacement={setPlacement}
            baseLabel={baseInput}
            onBaseLabel={setBaseInput}
            disabled={busy !== null}
          />
          {error && <p role="alert" className="text-sm text-danger"><ApiErrorText error={error} /></p>}
          <div className="flex justify-end">
            <button type="submit" disabled={busy !== null || !input.trim() || !baseValid} className="nv-btn nv-btn-primary disabled:opacity-50">
              {busy === "create" ? t("dm.wiz.preparing") : t("dm.wiz.prepare")}
            </button>
          </div>
        </form>
      </Card>
    );
  }

  if (step === 3) {
    return (
      <Card className="space-y-5 p-5 sm:p-6">
        <div>
          {heading(t("dm.wiz.step3Title"))}
          <p className="mt-1 break-words text-sm text-panel-muted">{t("acd.wiz.step3Lead", { domain: account.domain })}</p>
        </div>
        <DnsSetup
          domain={account.domain}
          target={{ kind: "ACCOUNT_DOMAIN", accountDomainId: account.id }}
          records={account.records}
          baseLabel={account.baseLabel}
          finish={finishWatch("ownership")}
          onDone={() => setStep(4)}
          paused={busy !== null}
        />
        {error && <p role="alert" className="text-sm text-danger"><ApiErrorText error={error} /></p>}
        <p className="text-xs leading-relaxed text-panel-muted">{t("dm.wiz.verifyHint")}</p>
        <div className="flex flex-wrap justify-between gap-2">
          <Link to="/clientarea/domains" className="nv-btn nv-btn-ghost">{t("acd.wiz.finishLater")}</Link>
          <button type="button" onClick={() => void verify()} disabled={busy !== null} className="nv-btn nv-btn-primary disabled:opacity-50">
            {busy === "verify" && <Loader2 size={16} aria-hidden="true" className="animate-spin motion-reduce:animate-none" />}
            {busy === "verify" ? t("acd.verifying") : t("acd.verify")}
          </button>
        </div>
      </Card>
    );
  }

  return (
    <Card className="mx-auto max-w-2xl space-y-6 p-6 sm:p-8">
      <div className="flex items-start gap-4">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-full border border-success/25 bg-success/12">
          <CheckCircle2 size={24} className="text-success" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 ref={headingRef} tabIndex={-1} className="text-xl font-medium text-fg outline-none">{t("acd.wiz.doneTitle")}</h2>
          <p className="mt-2 break-words text-sm leading-relaxed text-panel-muted">{t("acd.wiz.doneLead", { domain: account.domain })}</p>
          <div className="mt-3"><WildcardStatus ready={account.wildcardReady} checkedAt={account.wildcardCheckedAt} /></div>
        </div>
      </div>

      {needsRecords(account) && (
        <section aria-label={t("acd.recordsTitle")} className="space-y-3">
          <p className="text-sm text-warning">{t("acd.wiz.wildcardPending")}</p>
          <DnsSetup
            domain={account.domain}
            target={{ kind: "ACCOUNT_DOMAIN", accountDomainId: account.id }}
            records={account.records}
          baseLabel={account.baseLabel}
            finish={finishWatch("routing")}
            onDone={() => undefined}
            paused={busy !== null}
          />
          <button type="button" onClick={() => void verify()} disabled={busy !== null} className="nv-btn nv-btn-ghost panel-btn-sm disabled:opacity-60">
            {busy === "verify" ? <Loader2 size={14} aria-hidden="true" className="animate-spin motion-reduce:animate-none" /> : <RefreshCw size={14} aria-hidden="true" />}
            {busy === "verify" ? t("acd.verifying") : t("acd.checkAgain")}
          </button>
        </section>
      )}
      <div aria-live="polite" className="empty:hidden">{notice && <p key={notice} className={`text-sm text-panel-muted ${ENTER_MESSAGE}`}>{notice}</p>}</div>

      <DefaultToggle checked={account.autoAssign} disabled={busy !== null} onChange={(next) => void toggle(next)} domain={accountZone(account.domain, account.baseLabel)} />
      {error && <p role="alert" className="text-sm text-danger"><ApiErrorText error={error} /></p>}

      <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
        <Link to="/clientarea/deployments/new" className="nv-btn nv-btn-ghost">{t("dm.wiz.createProject")}</Link>
        <Link to="/clientarea/domains" className="nv-btn nv-btn-primary">{t("dm.wiz.backToDomains")}</Link>
      </div>
    </Card>
  );
}
