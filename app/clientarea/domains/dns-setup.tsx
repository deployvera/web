import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { AlertTriangle, ArrowUpRight, Eye, EyeOff, Loader2, RefreshCw, Zap } from "lucide-react";
import { api, HostingApiError, type DnsAutoSetupResult, type DnsAutoSetupTarget, type DnsCheckResult, type DnsConflict, type DnsProviderInfo, type DnsRecord } from "../../api/client";
import { apiMessage, type ApiMessage } from "../../api/errors";
import { ApiErrorText } from "../../api/error-text";
import { usePreferences } from "../../i18n/context";
import { DnsRecordsHelp, DnsRecordsTable } from "./dns-records";
import { ENTER_MESSAGE, ENTER_SWAP } from "./motion";
import {
  CLOUDFLARE_TOKENS_URL,
  formatConflict,
  guideFor,
  guidePath,
  isTransientWatchError,
  pickMethods,
  pollDelayAfter,
  resolveDashboardUrl,
  safeRedirectUrl,
  shouldRunFinish,
  watchSummary,
  type AutoMethod,
  type SetupTab,
} from "./dns-setup-helpers";

/**
 * "DNS kayıtlarını ekle" adımının ortak gövdesi (iki sihirbaz ve dağıtım
 * ayrıntısı): sağlayıcı tespiti, otomatik kurulum / elle kılavuz sekmeleri,
 * kayıt tablosu ve canlı DNS izleme. Fiyat ya da kayıt değeri üretmez; kayıtlar
 * ve sonuç API'den gelir.
 */

type WatchPhase = "watching" | "stalled" | "done" | "noChallenge";

/** Bitirme eyleminin sonucu: "done" kurulum tamam, "waiting" yayılım bu çözümleyicide henüz tamam değil. */
export type FinishResult = "done" | "waiting";

/**
 * Salt okunur `POST /dns/check` ucunu takvime göre yoklar (ilk 2 dk 10 sn, sonra 30 sn,
 * 10 dk'ya kadar; 429'da 60 sn); sekme gizliyken durur, başarıda ya da ayrılınca biter.
 * Yanıt `ready` olunca `finish` (PATCH / verify) bir kez çağrılır; "henüz hazır değil"
 * dönerse yoklama sürer ve en çok dakikada bir yeniden denenir. İlk yoklama 10 sn sonra olur.
 */
export function useDnsWatch({
  target,
  finish,
  onDone,
  paused = false,
}: {
  target: DnsAutoSetupTarget;
  finish: () => Promise<FinishResult>;
  onDone: () => void;
  paused?: boolean;
}) {
  const [check, setCheck] = useState<DnsCheckResult | null>(null);
  const [phase, setPhase] = useState<WatchPhase>("watching");
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState<ApiMessage | null>(null);
  const targetRef = useRef(target);
  const finishRef = useRef(finish);
  const doneRef = useRef(onDone);
  targetRef.current = target;
  finishRef.current = finish;
  doneRef.current = onDone;

  const timer = useRef<number | null>(null);
  const startedAt = useRef(0);
  const hiddenAt = useRef<number | null>(null);
  const inFlight = useRef(false);
  const alive = useRef(true);
  const finished = useRef(false);
  const lastFinish = useRef<number | null>(null);
  const rateLimited = useRef(false);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const runRef = useRef<() => void>(() => {});

  const clear = () => {
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = null;
  };

  const schedule = useCallback(() => {
    clear();
    if (!alive.current || finished.current || pausedRef.current || document.hidden) return;
    const delay = pollDelayAfter(Date.now() - startedAt.current, rateLimited.current);
    rateLimited.current = false;
    if (delay === null) {
      setPhase("stalled");
      return;
    }
    timer.current = window.setTimeout(() => runRef.current(), delay);
  }, []);

  const stop = (next: WatchPhase) => {
    finished.current = true;
    setPhase(next);
  };

  const run = useCallback(async () => {
    if (!alive.current || finished.current || inFlight.current) return;
    if (document.hidden || pausedRef.current) return;
    inFlight.current = true;
    setChecking(true);
    try {
      const result = await api.dnsCheck(targetRef.current);
      if (!alive.current) return;
      setError(null);
      setCheck(result);
      if (result.ready && shouldRunFinish(lastFinish.current, Date.now())) {
        lastFinish.current = Date.now();
        const outcome = await finishRef.current();
        if (!alive.current) return;
        if (outcome === "done") {
          stop("done");
          doneRef.current();
          return;
        }
      }
    } catch (caught) {
      if (!alive.current) return;
      const failure = caught instanceof HostingApiError ? caught : null;
      if (failure?.code === "DNS_CHECK_NO_CHALLENGE") {
        // Bekleyen doğrulama kaydı yok: izleme biter, kayıtlar yeniden hazırlanmalı.
        setError(apiMessage(caught));
        stop("noChallenge");
        return;
      }
      if (failure?.httpStatus === 429) rateLimited.current = true;
      else if (!isTransientWatchError(failure ?? { httpStatus: 0 })) {
        setError(apiMessage(caught));
        setPhase("stalled");
        return;
      }
    } finally {
      inFlight.current = false;
      if (alive.current) setChecking(false);
    }
    schedule();
  }, [schedule]);
  runRef.current = () => void run();

  /** Süreyi sıfırlayıp hemen yoklar (otomatik kurulumdan sonra ve "Tekrar kontrol et"). */
  const restart = useCallback(() => {
    if (!alive.current || finished.current) return;
    clear();
    startedAt.current = Date.now();
    setPhase("watching");
    setError(null);
    void run();
  }, [run]);

  useEffect(() => {
    alive.current = true;
    startedAt.current = Date.now();
    schedule();
    const onVisibility = () => {
      if (document.hidden) {
        hiddenAt.current = Date.now();
        clear();
        return;
      }
      // Gizli kalınan süre izleme süresinden sayılmaz; dönüşte hemen bir yoklama yapılır.
      if (hiddenAt.current !== null) startedAt.current += Date.now() - hiddenAt.current;
      hiddenAt.current = null;
      if (!finished.current) void run();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      alive.current = false;
      clear();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [run, schedule]);

  // Üst bileşen meşgulken (ör. www anahtarı) yoklama durur, bitince sürer.
  useEffect(() => {
    if (paused) clear();
    else if (!finished.current && phase === "watching" && !inFlight.current) schedule();
  }, [paused, phase, schedule]);

  return { check, phase, checking, error, restart };
}

// --- Küçük parçalar -------------------------------------------------------

function Step({ n, title, children }: { n: number; title: ReactNode; children?: ReactNode }) {
  return (
    <li className="flex gap-3">
      <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border border-panel-border text-xs font-semibold text-fg-muted" aria-hidden="true">
        {n}
      </span>
      <div className="min-w-0 flex-1 space-y-2 text-sm text-fg">
        <div className="leading-relaxed">{title}</div>
        {children}
      </div>
    </li>
  );
}

function PathChips({ text }: { text: string }) {
  return (
    <p className="flex flex-wrap items-center gap-1.5 text-xs">
      {text.split(" → ").map((part, index) => (
        <span key={`${part}-${index}`} className="inline-flex items-center gap-1.5">
          {index > 0 && <span aria-hidden="true" className="text-fg-subtle">→</span>}
          <span className="break-all rounded-md border border-panel-border bg-elev px-2 py-1 font-medium text-fg">{part}</span>
        </span>
      ))}
    </p>
  );
}

const externalButton = "nv-btn nv-btn-ghost panel-btn-sm inline-flex w-fit items-center gap-1.5";

function ProviderLine({ info, domain, loading, lookupFailed }: { info: DnsProviderInfo | null; domain: string; loading: boolean; lookupFailed: boolean }) {
  const { t } = usePreferences();
  const nameservers = info?.nameservers ?? [];
  return (
    <div className="space-y-1.5" aria-busy={loading}>
      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-panel-muted">
        {loading ? (
          <span className="h-5 w-56 animate-pulse rounded-md bg-elev motion-reduce:animate-none" aria-label={t("dns.provider.detecting")} />
        ) : (
          <>
            <span>{t("dns.provider.label")}</span>
            <span data-testid="dns-provider-name" className={`font-medium ${info?.provider ? "text-fg" : "text-panel-muted"} ${ENTER_SWAP}`}>
              {info?.provider ? info.provider.name : t("dns.provider.unknown")}
            </span>
            <span className="break-all font-mono text-[11px] text-fg-subtle">{domain}</span>
          </>
        )}
      </p>
      {lookupFailed && <p className="text-xs leading-relaxed text-panel-muted">{t("dns.provider.lookupFailed")}</p>}
      {nameservers.length > 0 && (
        <details className="group text-xs text-fg-subtle">
          <summary className="w-fit cursor-pointer select-none text-panel-muted marker:text-fg-subtle hover:text-fg">{t("dns.provider.nameservers")}</summary>
          <p className="mt-1.5 break-all font-mono leading-relaxed text-fg-subtle">{nameservers.join("  ·  ")}</p>
        </details>
      )}
    </div>
  );
}

function SetupTabs({ tab, onChange }: { tab: SetupTab; onChange: (tab: SetupTab) => void }) {
  const { t } = usePreferences();
  const id = useId();
  const tabs: SetupTab[] = ["auto", "manual"];
  const onKey = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const next: SetupTab = event.key === "ArrowLeft" || event.key === "Home" ? "auto" : "manual";
    onChange(next);
    document.getElementById(`${id}-${next}`)?.focus();
  };
  return (
    <div role="tablist" aria-label={t("dns.method.label")} onKeyDown={onKey} className="inline-grid w-full grid-cols-2 gap-1 rounded-xl border border-panel-border bg-elev p-1 sm:w-auto sm:min-w-[22rem]">
      {tabs.map((value) => (
        <button
          key={value}
          id={`${id}-${value}`}
          type="button"
          role="tab"
          aria-selected={tab === value}
          aria-controls={`${id}-panel`}
          tabIndex={tab === value ? 0 : -1}
          onClick={() => onChange(value)}
          className={`inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg px-3 text-sm font-medium transition-[background-color,color,box-shadow] duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:duration-100 ${
            tab === value ? "bg-panel-card text-fg shadow-sm" : "text-panel-muted hover:text-fg"
          }`}
        >
          {value === "auto" && <Zap size={14} aria-hidden="true" />}
          {t(value === "auto" ? "dns.method.auto" : "dns.method.manual")}
        </button>
      ))}
      <span id={`${id}-panel`} className="sr-only" />
    </div>
  );
}

function ConflictCard({ conflicts, busy, onReplace, onCancel }: { conflicts: DnsConflict[]; busy: boolean; onReplace: () => void; onCancel: () => void }) {
  const { t } = usePreferences();
  return (
    <section role="alert" data-testid="dns-conflict" className={`space-y-3 rounded-xl border border-warning/35 bg-warning/10 p-4 ${ENTER_MESSAGE}`}>
      <div className="flex items-start gap-2.5">
        <AlertTriangle size={16} className="mt-0.5 shrink-0 text-warning" aria-hidden="true" />
        <div className="min-w-0">
          <h3 className="text-sm font-medium text-fg">{t("dns.conflict.title")}</h3>
          <p className="mt-1 text-xs leading-relaxed text-panel-muted">{t("dns.conflict.lead")}</p>
        </div>
      </div>
      <ul className="space-y-2">
        {conflicts.map((conflict, index) => {
          const line = formatConflict(conflict);
          return (
            <li key={`${line.type}-${line.name}-${index}`} className="rounded-lg border border-panel-border bg-panel-bg px-3 py-2 text-xs leading-relaxed text-fg">
              <span className="break-all font-mono font-medium">{line.name}</span> <span className="nv-chip align-middle">{line.type}</span>
              <span className="mt-1 block text-panel-muted">
                {t("dns.conflict.existing")} <code className="break-all font-mono text-fg">{line.existing}</code> → {t("dns.conflict.wanted")}{" "}
                <code className="break-all font-mono text-fg">{line.wanted}</code>
              </span>
            </li>
          );
        })}
      </ul>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={onReplace} disabled={busy} className="nv-btn nv-btn-ghost panel-btn-sm !border-danger/60 !text-danger transition-colors hover:!border-danger hover:bg-danger/10 disabled:opacity-60">
          {busy && <Loader2 size={14} aria-hidden="true" className="animate-spin motion-reduce:animate-none" />}
          {t("dns.conflict.replace")}
        </button>
        <button type="button" onClick={onCancel} disabled={busy} className="nv-btn nv-btn-ghost panel-btn-sm disabled:opacity-60">
          {t("dns.conflict.cancel")}
        </button>
      </div>
    </section>
  );
}

// --- Otomatik kurulum -----------------------------------------------------

function AutoSetup({
  method,
  target,
  zone,
  provider,
  onApplied,
}: {
  method: AutoMethod;
  target: DnsAutoSetupTarget;
  zone: string;
  provider: DnsProviderInfo["provider"];
  onApplied: (result: DnsAutoSetupResult) => void;
}) {
  const { t } = usePreferences();
  const inputRef = useRef<HTMLInputElement>(null);
  // Token yalnızca istek sürerken ve çakışma kararı beklenirken bu ref'te durur; state'e girmez.
  const tokenRef = useRef("");
  const [hasToken, setHasToken] = useState(false);
  const [reveal, setReveal] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ApiMessage | null>(null);
  const [conflicts, setConflicts] = useState<DnsConflict[] | null>(null);
  const [applied, setApplied] = useState<DnsAutoSetupResult | null>(null);
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      tokenRef.current = "";
    };
  }, []);

  const clearToken = () => {
    tokenRef.current = "";
    if (inputRef.current) inputRef.current.value = "";
    setHasToken(false);
    setReveal(false);
  };

  const submit = async (replaceConflicts: boolean) => {
    const needsToken = method === "CLOUDFLARE_TOKEN";
    let token: string | undefined;
    if (needsToken) {
      token = replaceConflicts ? tokenRef.current : (inputRef.current?.value ?? "").trim();
      if (!token) {
        setConflicts(null);
        setError({ key: "dns.cf.tokenRequired" });
        return;
      }
      tokenRef.current = token;
      if (inputRef.current) inputRef.current.value = "";
      setHasToken(false);
    }
    setBusy(true);
    setError(null);
    try {
      const result = await api.dnsAutoSetup({
        target,
        method: method === "CLOUDFLARE_TOKEN" ? "CLOUDFLARE_TOKEN" : "REGISTRAR_OWNED",
        ...(token ? { cloudflareToken: token } : {}),
        ...(replaceConflicts ? { replaceConflicts: true } : {}),
      });
      token = undefined;
      clearToken();
      if (!alive.current) return;
      setConflicts(null);
      setApplied(result);
      onApplied(result);
    } catch (caught) {
      token = undefined;
      if (!alive.current) return;
      if (caught instanceof HostingApiError && caught.code === "DNS_RECORD_CONFLICT" && caught.conflicts?.length) {
        // Token, kullanıcının kararına kadar ref'te kalır (Değiştir ve kur ya da Vazgeç).
        setConflicts(caught.conflicts);
      } else {
        clearToken();
        setConflicts(null);
        setError(apiMessage(caught));
      }
    } finally {
      if (alive.current) setBusy(false);
    }
  };

  const startDomainConnect = async () => {
    setBusy(true);
    setError(null);
    try {
      const { url } = await api.domainConnectStart(target);
      const safe = safeRedirectUrl(url);
      if (!safe) throw new HostingApiError({ httpStatus: 502, code: "DNS_PROVIDER_ERROR", message: "Invalid redirect" });
      window.location.assign(safe);
    } catch (caught) {
      if (alive.current) {
        setError(apiMessage(caught));
        setBusy(false);
      }
    }
  };

  if (applied) {
    return (
      <p role="status" data-testid="dns-applied" className={`rounded-xl border border-success/25 bg-success/10 px-3.5 py-2.5 text-xs leading-relaxed text-fg ${ENTER_MESSAGE}`}>
        {t("dns.applied", { applied: applied.applied.length, skipped: applied.skipped.length })}
      </p>
    );
  }

  const runButton = (label: string, onClick: () => void, disabled = false) => (
    <button type="button" onClick={onClick} disabled={busy || disabled} className="nv-btn nv-btn-primary w-fit disabled:opacity-50">
      {busy && <Loader2 size={16} aria-hidden="true" className="animate-spin motion-reduce:animate-none" />}
      {busy ? t("dns.auto.running") : label}
    </button>
  );

  return (
    <div className="space-y-4">
      {method === "CLOUDFLARE_TOKEN" && !conflicts && (
        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            void submit(false);
          }}
        >
          <ol className="space-y-4">
            <Step n={1} title={t("dns.cf.step1")}>
              <a href={CLOUDFLARE_TOKENS_URL} target="_blank" rel="noopener noreferrer" className={externalButton}>
                {t("dns.cf.openTokens")}
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            </Step>
            <Step n={2} title={t("dns.cf.step2")}>
              <p className="break-all rounded-lg border border-panel-border bg-elev px-3 py-2 font-mono text-[13px] text-fg" data-testid="dns-cf-zone">{zone}</p>
              <p className="text-xs leading-relaxed text-panel-muted" data-testid="dns-cf-perm">{t("dns.cf.perm")}</p>
            </Step>
            <Step n={3} title={t("dns.cf.step3")}>
              <div className="flex max-w-md gap-2">
                <input
                  ref={inputRef}
                  id="dns-cf-token"
                  name="cloudflare-token"
                  type={reveal ? "text" : "password"}
                  autoComplete="off"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  data-1p-ignore
                  data-lpignore="true"
                  aria-label={t("dns.cf.tokenLabel")}
                  placeholder={t("dns.cf.tokenLabel")}
                  onChange={(event) => setHasToken(event.currentTarget.value.trim().length > 0)}
                  className="min-w-0 flex-1 rounded-xl border border-panel-border bg-panel-bg px-4 py-3 font-mono text-sm text-fg outline-none transition-colors placeholder:text-fg-subtle focus:border-accent"
                />
                <button
                  type="button"
                  onClick={() => setReveal((value) => !value)}
                  aria-label={t(reveal ? "dns.cf.hide" : "dns.cf.show")}
                  aria-pressed={reveal}
                  title={t(reveal ? "dns.cf.hide" : "dns.cf.show")}
                  className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl border border-panel-border text-fg-muted transition-colors hover:bg-panel-hover hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  {reveal ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
                </button>
              </div>
              <p className="text-xs leading-relaxed text-panel-muted">{t("dns.cf.once")}</p>
            </Step>
          </ol>
          <button type="submit" disabled={busy || !hasToken} className="nv-btn nv-btn-primary w-fit disabled:opacity-50">
            {busy && <Loader2 size={16} aria-hidden="true" className="animate-spin motion-reduce:animate-none" />}
            {busy ? t("dns.auto.running") : t("dns.auto.run")}
          </button>
        </form>
      )}

      {method === "REGISTRAR_OWNED" && !conflicts && (
        <div className="space-y-3">
          <p className="text-sm text-panel-muted">{t("dns.registrar.lead")}</p>
          {runButton(t("dns.auto.run"), () => void submit(false))}
        </div>
      )}

      {method === "DOMAIN_CONNECT" && (
        <div className="space-y-3">
          <p className="text-sm text-panel-muted">{t("dns.dc.lead")}</p>
          {runButton(t("dns.dc.button", { provider: provider?.name ?? "DNS" }), () => void startDomainConnect())}
        </div>
      )}

      {conflicts && <ConflictCard conflicts={conflicts} busy={busy} onReplace={() => void submit(true)} onCancel={() => { clearToken(); setConflicts(null); }} />}
      {error && <p role="alert" className="text-sm text-danger"><ApiErrorText error={error} /></p>}
    </div>
  );
}

// --- Elle kılavuz ---------------------------------------------------------

// Route 53 ve Cloud DNS TXT değerini tırnaklı ister; kendi ipuçları bunu söyler.
const QUOTED_TXT_GUIDES = new Set(["route53", "google"]);

function ManualGuide({ provider, domain }: { provider: DnsProviderInfo["provider"]; domain: string }) {
  const { t } = usePreferences();
  const guide = guideFor(provider);
  const name = provider?.name ?? "";
  const url = resolveDashboardUrl(provider?.dashboardUrl, domain);
  const generic = guide.id === "generic";
  return (
    <div className="space-y-4" data-testid="dns-manual-guide" data-guide={guide.id}>
      <h3 className="text-sm font-medium text-fg">{t(generic ? "dns.manual.titleGeneric" : "dns.manual.title", { provider: name })}</h3>
      <ol className="space-y-4">
        <Step n={1} title={t(generic ? "dns.guide.g1" : "dns.guide.s1", { provider: name })}>
          {url && (
            <a href={url} target="_blank" rel="noopener noreferrer" className={externalButton} data-testid="dns-open-panel">
              {t("dns.manual.open")}
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          )}
        </Step>
        <Step n={2} title={t(generic ? "dns.guide.g2" : "dns.guide.s2")}>{!generic && <PathChips text={guidePath(guide, domain)} />}</Step>
        <Step n={3} title={t(generic ? "dns.guide.g3" : "dns.guide.s3", { add: guide.add })} />
        <Step n={4} title={t(generic || !guide.save ? "dns.guide.g4" : "dns.guide.s4", { save: guide.save })} />
      </ol>
      {guide.tips.length > 0 && (
        <ul className="space-y-1.5 rounded-xl border border-panel-border bg-elev px-3.5 py-3 text-xs leading-relaxed text-panel-muted">
          {guide.tips.map((tip) => (
            <li key={tip} className="flex gap-2">
              <span aria-hidden="true" className="text-fg-subtle">•</span>
              <span className="min-w-0">{t(`dns.tip.${tip}` as "dns.tip.relative")}</span>
            </li>
          ))}
          {!QUOTED_TXT_GUIDES.has(guide.id) && (
            <li className="flex gap-2" data-testid="dns-txt-no-quotes">
              <span aria-hidden="true" className="text-fg-subtle">•</span>
              <span className="min-w-0">{t("dm.dns.txtNoQuotes")}</span>
            </li>
          )}
        </ul>
      )}
    </div>
  );
}

// --- Ana bileşen ----------------------------------------------------------

export function DnsSetup({
  domain,
  target,
  records,
  finish,
  onDone,
  onPrepareAgain,
  paused,
  expiresInSeconds,
  alreadyVerified,
  baseLabel,
}: {
  /** Sağlayıcı sorgusu için girilen alan adı. */
  domain: string;
  target: DnsAutoSetupTarget;
  records: DnsRecord[];
  /** Kayıtlar görülünce bir kez çağrılan mevcut bitirme eylemi (PATCH / verify); kalıcı hatayı fırlatır. */
  finish: () => Promise<FinishResult>;
  onDone: () => void;
  /** Bekleyen doğrulama kaydı kalmadıysa (DNS_CHECK_NO_CHALLENGE) kayıtları yeniden hazırlar. */
  onPrepareAgain?: () => void;
  paused?: boolean;
  expiresInSeconds?: number | null;
  alreadyVerified?: boolean;
  /** Hesap alan adının taban alt alan adı; doluysa Domain Connect sunulmaz. */
  baseLabel?: string | null;
}) {
  const { t } = usePreferences();
  const [info, setInfo] = useState<DnsProviderInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [lookupFailed, setLookupFailed] = useState(false);
  const [tab, setTab] = useState<SetupTab | null>(null);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setLookupFailed(false);
    setInfo(null);
    setTab(null);
    api
      .dnsProvider(domain)
      .then((result) => alive && setInfo(result))
      .catch(() => alive && setLookupFailed(true))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [domain]);

  const watch = useDnsWatch({ target, finish, onDone, paused });
  const methods = pickMethods(info?.methods, { domainConnect: !baseLabel });
  const activeTab: SetupTab = tab ?? methods.initial;
  const summary = watchSummary(records, watch.check, watch.phase === "done");

  return (
    <div className="space-y-5">
      <ProviderLine info={info} domain={domain} loading={loading} lookupFailed={lookupFailed} />

      {!loading && (
        <div className="space-y-4">
          {methods.tabs && <SetupTabs tab={activeTab} onChange={setTab} />}
          <div key={activeTab} className={ENTER_MESSAGE}>
            {activeTab === "auto" && methods.auto ? (
              <AutoSetup method={methods.auto} target={target} zone={info?.zone ?? domain} provider={info?.provider ?? null} onApplied={() => watch.restart()} />
            ) : (
              <ManualGuide provider={info?.provider ?? null} domain={info?.zone ?? domain} />
            )}
          </div>
        </div>
      )}

      <section aria-label={t("dns.watch.title")} className="space-y-2.5" data-testid="dns-watch">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <p role="status" aria-live="polite" className="flex items-center gap-2 text-xs font-medium text-fg" data-testid="dns-watch-summary">
            {watch.checking && <Loader2 size={12} aria-hidden="true" className="animate-spin text-fg-subtle motion-reduce:animate-none" />}
            <span>{summary.complete ? t("dns.watch.allSeen") : t("dns.watch.summary", { seen: summary.seen, total: summary.total })}</span>
          </p>
          {watch.phase === "watching" && <p className="text-[11px] text-fg-subtle">{t("dns.watch.hint")}</p>}
        </div>
        <DnsRecordsTable records={records} statuses={summary.statuses} />
        {watch.error && <p role="alert" className="text-sm text-danger"><ApiErrorText error={watch.error} /></p>}
        {watch.phase === "noChallenge" && onPrepareAgain && (
          <button type="button" onClick={onPrepareAgain} className={`nv-btn nv-btn-ghost panel-btn-sm w-fit ${ENTER_MESSAGE}`}>
            <RefreshCw size={14} aria-hidden="true" />
            {t("dm.wiz.prepare")}
          </button>
        )}
        {watch.phase === "stalled" && (
          <div className={`flex flex-wrap items-center gap-x-3 gap-y-2 ${ENTER_MESSAGE}`}>
            <p className="text-xs text-warning">{t("dns.watch.stalled")}</p>
            <button type="button" onClick={watch.restart} disabled={watch.checking} className="nv-btn nv-btn-ghost panel-btn-sm disabled:opacity-60">
              {watch.checking ? <Loader2 size={14} aria-hidden="true" className="animate-spin motion-reduce:animate-none" /> : <RefreshCw size={14} aria-hidden="true" />}
              {t("dns.watch.again")}
            </button>
          </div>
        )}
      </section>

      <DnsRecordsHelp records={records} expiresInSeconds={expiresInSeconds} alreadyVerified={alreadyVerified} />
    </div>
  );
}
