import { useEffect, useRef, useState } from "react";
import { internalMode } from "../../lib/internal-mode";
import { UpgradeLink } from "../upgrade-link";
import { Link, useSearchParams } from "react-router";
import { ArrowLeft, Check, CheckCircle2, FolderGit2, Layers, Link2 } from "lucide-react";
import type { Route } from "./+types/domain-connect";
import { api, HostingApiError, type DomainCandidate, type DomainVerification } from "../../api/client";
import { useApi } from "../../api/use-api";
import { apiMessage, type ApiMessage } from "../../api/errors";
import { ApiErrorText } from "../../api/error-text";
import { confirmAction } from "../../components/confirmation-dialog";
import { langFromMatches, metaFor } from "../../i18n/meta";
import { usePreferences } from "../../i18n/context";
import { AsyncSection, Card, EmptyState, PageHeader } from "../ui";
import { AccountDomainFlow } from "./account-domain-flow";
import { inheritedAccountDomain } from "./account-domains";
import { OwnershipInheritedNote, isApexVerification } from "./dns-records";
import { DnsSetup, type FinishResult } from "./dns-setup";
import { isFinishNotReady } from "./dns-setup-helpers";
import { StepTransition } from "./motion";

export function meta({ matches }: Route.MetaArgs) {
  return metaFor("domainConnect", langFromMatches(matches));
}

type Step = 1 | 2 | 3 | 4;
type Busy = "prepare" | "www" | "verify" | null;

const STEP_KEYS_PROJECT = ["dm.wiz.step1", "dm.wiz.step2", "dm.wiz.step3"] as const;
const inputClass =
  "w-full rounded-xl border border-panel-border bg-panel-bg px-4 py-3 font-mono text-sm text-fg outline-none transition-colors placeholder:text-fg-subtle focus:border-accent";

const ACCOUNT_STEP_KEYS = ["dm.wiz.step2", "dm.wiz.step3", "acd.wiz.stepDone"] as const;

function ModeChoice({ mode, onChange }: { mode: "project" | "all"; onChange: (mode: "project" | "all") => void }) {
  const { t } = usePreferences();
  const options = [
    { value: "project" as const, icon: Link2, title: t("acd.wiz.modeProject"), lead: t("acd.wiz.modeProjectLead") },
    { value: "all" as const, icon: Layers, title: t("acd.wiz.modeAll"), lead: t("acd.wiz.modeAllLead") },
  ];
  return (
    <fieldset className="space-y-3">
      <legend className="text-base font-medium text-fg">{t("acd.wiz.modeQuestion")}</legend>
      <div className="grid gap-3 sm:grid-cols-2">
        {options.map(({ value, icon: Icon, title, lead }) => (
          <label
            key={value}
            className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors duration-200 hover:bg-panel-hover has-[:checked]:border-accent has-[:checked]:bg-accent/5 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent ${
              mode === value ? "border-accent" : "border-panel-border"
            }`}
          >
            <input
              type="radio"
              name="dm-mode"
              value={value}
              checked={mode === value}
              onChange={() => onChange(value)}
              className="mt-1 size-4 shrink-0 accent-[var(--color-accent)]"
            />
            <span className="min-w-0">
              <span className="flex items-center gap-2 text-sm font-medium text-fg">
                <Icon size={15} className="shrink-0 text-fg-subtle" aria-hidden="true" />
                <span className="min-w-0 break-words">{title}</span>
              </span>
              <span className="mt-1 block text-xs leading-relaxed text-panel-muted">{lead}</span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Stepper({ step, mode }: { step: Step; mode: "project" | "all" }) {
  const { t } = usePreferences();
  // Hesap yolunda adımlar 2–4'tür (1 = yöntem seçimi sayfanın üstünde); gösterge 1–3'e kaydırılır.
  const shown = mode === "all" ? Math.max(step, 2) - 1 : step;
  const STEP_KEYS = mode === "all" ? ACCOUNT_STEP_KEYS : STEP_KEYS_PROJECT;
  return (
    <nav aria-label={t("dm.wiz.stepsLabel")}>
      <ol className="flex flex-wrap gap-x-6 gap-y-2">
        {STEP_KEYS.map((key, index) => {
          const number = index + 1;
          const done = shown > number;
          const current = shown === number;
          return (
            <li key={key} aria-current={current ? "step" : undefined} className="flex items-center gap-2.5 text-sm">
              <span
                className={`flex size-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold transition-[background-color,border-color,color] duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:duration-100 ${
                  current
                    ? "border-transparent bg-brand text-brand-ink"
                    : done
                      ? "border-accent text-accent"
                      : "border-panel-border text-fg-subtle"
                }`}
              >
                {done ? <Check size={14} aria-hidden="true" /> : number}
              </span>
              <span className={`transition-colors duration-200 ${current ? "font-medium text-fg" : "text-panel-muted"}`}>{t(key)}</span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

function CandidateOption({
  candidate,
  checked,
  onSelect,
}: {
  candidate: DomainCandidate;
  checked: boolean;
  onSelect: () => void;
}) {
  const { t } = usePreferences();
  const reasonId = `dm-reason-${candidate.deploymentId}`;
  return (
    <label
      className={`flex items-start gap-3 rounded-xl border p-4 transition-colors ${
        candidate.eligible
          ? "cursor-pointer hover:bg-panel-hover has-[:checked]:border-accent has-[:checked]:bg-accent/5 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent"
          : "cursor-not-allowed opacity-70"
      } ${checked ? "border-accent" : "border-panel-border"}`}
    >
      <input
        type="radio"
        name="dm-project"
        value={candidate.deploymentId}
        checked={checked}
        disabled={!candidate.eligible}
        onChange={onSelect}
        aria-describedby={reasonId}
        className="mt-1 size-4 shrink-0 accent-[var(--color-accent)]"
      />
      <span className="min-w-0">
        <span className="flex items-center gap-2 text-sm font-medium text-fg">
          <FolderGit2 size={15} className="shrink-0 text-fg-subtle" aria-hidden="true" />
          <span className="min-w-0 break-words">{candidate.deploymentName}</span>
        </span>
        <span id={reasonId} className="mt-1 block text-xs leading-relaxed text-panel-muted">
          {!candidate.eligible && candidate.reason
            ? t(`dm.reason.${candidate.reason}` as "dm.reason.TRIAL")
            : candidate.customDomain
              ? t("dm.wiz.hasDomain", { hostname: candidate.customDomain })
              : null}
        </span>
        {!internalMode && !candidate.eligible && candidate.reason === "FREE_PLAN" && (
          <UpgradeLink
            onClick={(event) => event.stopPropagation()}
            className="mt-1.5 inline-block text-xs font-medium text-brand hover:underline"
          >
            {t("dm.reason.upgradeStarter")} →
          </UpgradeLink>
        )}
      </span>
    </label>
  );
}

export default function DomainConnect() {
  const { t } = usePreferences();
  const [searchParams, setSearchParams] = useSearchParams();
  const mode: "project" | "all" = searchParams.get("mode") === "all" ? "all" : "project";
  const resumeId = mode === "all" ? searchParams.get("domain") : null;
  const state = useApi(() => api.domainConnections(), []);
  const [step, setStep] = useState<Step>(1);
  const [deploymentId, setDeploymentId] = useState<string>("");
  const [hostname, setHostname] = useState("");
  const [verification, setVerification] = useState<DomainVerification | null>(null);
  const [busy, setBusy] = useState<Busy>(null);
  // Anahtar, API yanıtını beklerken seçilen değeri hemen gösterir.
  const [wwwPending, setWwwPending] = useState<boolean | null>(null);
  const [error, setError] = useState<ApiMessage | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);

  const candidates = state.data?.candidates ?? [];
  const selected = candidates.find((item) => item.deploymentId === deploymentId);

  // `?deployment=` yalnızca uygun bir proje için ön seçim yapar. Projede henüz alan adı yoksa
  // (değiştirme onayı gerekmez) proje adımı atlanır ve doğrudan alan adı girişine geçilir.
  const requested = searchParams.get("deployment");
  useEffect(() => {
    if (mode === "all" || !requested || deploymentId) return;
    const match = candidates.find((item) => item.deploymentId === requested && item.eligible);
    if (!match) return;
    setDeploymentId(requested);
    if (!match.customDomain) setStep(2);
  }, [mode, requested, candidates, deploymentId]);

  // Adım değişince odak yeni başlığa taşınır; ilk açılışta sayfayı çalmaz.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus();
  }, [step]);

  const prepare = async (includeWww: boolean | undefined, mode: Exclude<Busy, "verify" | null>) => {
    if (!selected) return;
    const host = (mode === "www" && verification ? verification.domain : hostname).trim();
    if (!host) return;
    setBusy(mode);
    setError(null);
    try {
      const { verification: next } = await api.prepareCustomDomain(selected.deploymentId, host, includeWww);
      setVerification(next);
      if (mode === "prepare") setStep(3);
    } catch (caught) {
      setError(apiMessage(caught));
    } finally {
      setWwwPending(null);
      setBusy(null);
    }
  };

  const verify = async () => {
    if (!selected || !verification) return;
    setBusy("verify");
    setError(null);
    try {
      await api.setCustomDomain(selected.deploymentId, verification.domain, verification.includeWww);
      setStep(4);
    } catch (caught) {
      setError(apiMessage(caught));
    } finally {
      setBusy(null);
    }
  };

  /** Canlı izleme DNS'i görünce çağrılır: "Doğrula ve bağla" ile aynı PATCH; yayılım eksikse "waiting". */
  const finishWatch = async (): Promise<FinishResult> => {
    if (!selected || !verification) throw new HostingApiError({ httpStatus: 0, code: "NETWORK", message: "No selection" });
    try {
      await api.setCustomDomain(selected.deploymentId, verification.domain, verification.includeWww);
      return "done";
    } catch (caught) {
      if (caught instanceof HostingApiError && isFinishNotReady(caught.code)) return "waiting";
      throw caught;
    }
  };

  const continueFromProject = async () => {
    if (!selected) return;
    if (
      selected.customDomain &&
      !(await confirmAction(t("dm.wiz.replaceConfirm", { project: selected.deploymentName, hostname: selected.customDomain })))
    ) {
      return;
    }
    setError(null);
    setStep(2);
  };

  const changeMode = (next: "project" | "all") => {
    setError(null);
    setStep(1);
    setSearchParams(
      (current) => {
        const params = new URLSearchParams(current);
        if (next === "all") params.set("mode", "all");
        else {
          params.delete("mode");
          params.delete("domain");
        }
        return params;
      },
      { replace: true },
    );
  };

  const apex = verification ? isApexVerification(verification) : false;
  // Yöntem sorusu yalnızca yol henüz başlamamışken sorulur; yarım kalan kurulum (`?domain=`) doğrudan sürer.
  const showModeChoice = !resumeId && step <= (mode === "all" ? 2 : 1);
  const stepHeading = (text: string) => (
    <h2 ref={headingRef} tabIndex={-1} className="text-lg font-medium text-fg outline-none">
      {text}
    </h2>
  );

  const renderStep = () => {
          if (mode === "all") {
            return (
              <AccountDomainFlow
                step={Math.max(step, 2) as Step}
                setStep={setStep}
                headingRef={headingRef}
                resumeId={resumeId}
                onCreated={(id) =>
                  setSearchParams((current) => { const params = new URLSearchParams(current); params.set("domain", id); return params; }, { replace: true })
                }
              />
            );
          }

          if (candidates.length === 0) {
            return (
              <EmptyState
                title={t("dm.wiz.noCandidatesTitle")}
                description={t("dm.wiz.noCandidatesLead")}
                action={
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <Link to="/clientarea/deployments/new" className="nv-btn nv-btn-primary">{t("dm.wiz.createProject")}</Link>
                    <Link to="/clientarea/domains/connect?mode=all" className="nv-btn nv-btn-ghost">{t("acd.wiz.modeAll")}</Link>
                  </div>
                }
              />
            );
          }

          if (step === 1) {
            return (
              <Card className="p-5 sm:p-6">
                <form
                  className="space-y-5"
                  onSubmit={(event) => {
                    event.preventDefault();
                    void continueFromProject();
                  }}
                >
                  <div>
                    {stepHeading(t("dm.wiz.step1Title"))}
                    <p className="mt-1 text-sm text-panel-muted">{t("dm.wiz.step1Lead")}</p>
                  </div>
                  <fieldset className="space-y-2.5">
                    <legend className="sr-only">{t("dm.wiz.projectsLabel")}</legend>
                    {candidates.map((candidate) => (
                      <CandidateOption
                        key={candidate.deploymentId}
                        candidate={candidate}
                        checked={deploymentId === candidate.deploymentId}
                        onSelect={() => setDeploymentId(candidate.deploymentId)}
                      />
                    ))}
                  </fieldset>
                  <div className="flex justify-end">
                    <button type="submit" disabled={!selected} className="nv-btn nv-btn-primary disabled:opacity-50">
                      {t("dm.wiz.continue")}
                    </button>
                  </div>
                </form>
              </Card>
            );
          }

          if (step === 2) {
            return (
              <Card className="p-5 sm:p-6">
                <form
                  className="space-y-5"
                  onSubmit={(event) => {
                    event.preventDefault();
                    void prepare(undefined, "prepare");
                  }}
                >
                  <div>
                    {stepHeading(t("dm.wiz.step2Title"))}
                    <p className="mt-1 text-sm text-panel-muted">{t("dm.wiz.step2Lead")}</p>
                  </div>
                  <div>
                    <label htmlFor="dm-hostname" className="text-sm font-medium text-fg">{t("dm.wiz.hostnameLabel")}</label>
                    <input
                      id="dm-hostname"
                      type="text"
                      inputMode="url"
                      autoCapitalize="none"
                      autoCorrect="off"
                      spellCheck={false}
                      autoComplete="off"
                      value={hostname}
                      onChange={(event) => setHostname(event.currentTarget.value)}
                      placeholder="example.com"
                      aria-describedby="dm-hostname-hint"
                      className={`${inputClass} mt-2`}
                    />
                    <p id="dm-hostname-hint" className="mt-2 text-xs text-panel-muted">{t("dm.wiz.hostnameHint")}</p>
                  </div>
                  {error && <p role="alert" className="text-sm text-danger"><ApiErrorText error={error} /></p>}
                  <div className="flex flex-wrap justify-between gap-2">
                    <button type="button" onClick={() => { setError(null); setStep(1); }} className="nv-btn nv-btn-ghost">
                      {t("dm.wiz.back")}
                    </button>
                    <button type="submit" disabled={busy !== null || !hostname.trim()} className="nv-btn nv-btn-primary disabled:opacity-50">
                      {busy === "prepare" ? t("dm.wiz.preparing") : t("dm.wiz.prepare")}
                    </button>
                  </div>
                </form>
              </Card>
            );
          }

          if (step === 3 && verification) {
            return (
              <Card className="space-y-5 p-5 sm:p-6">
                <div>
                  {stepHeading(t("dm.wiz.step3Title"))}
                  <p className="mt-1 break-words text-sm text-panel-muted">
                    {t("dm.wiz.step3Lead", { hostname: verification.domain })}
                  </p>
                </div>

                {apex && (
                  <label className="flex min-h-11 cursor-pointer items-start gap-3 rounded-xl border border-panel-border p-3.5">
                    <input
                      type="checkbox"
                      checked={wwwPending ?? verification.includeWww}
                      disabled={busy !== null}
                      onChange={(event) => {
                        setWwwPending(event.currentTarget.checked);
                        void prepare(event.currentTarget.checked, "www");
                      }}
                      className="mt-0.5 size-4 shrink-0 accent-[var(--color-accent)]"
                    />
                    <span className="min-w-0 text-sm">
                      <span className="font-medium text-fg">{t("dm.wiz.wwwLabel")}</span>
                      <span className="mt-0.5 block break-all text-xs text-panel-muted">
                        {busy === "www" ? t("dm.wiz.refreshing") : t("dm.wiz.wwwHint", { hostname: verification.domain })}
                      </span>
                    </span>
                  </label>
                )}

                {verification.ownershipInherited && (
                  <OwnershipInheritedNote domain={inheritedAccountDomain(verification.domain, state.data?.accountDomains ?? [])} />
                )}
                <DnsSetup
                  domain={verification.domain}
                  target={{ kind: "DEPLOYMENT", deploymentId: selected?.deploymentId ?? "", domain: verification.domain, includeWww: verification.includeWww }}
                  records={verification.records}
                  finish={finishWatch}
                  onDone={() => setStep(4)}
                  onPrepareAgain={() => { setError(null); setStep(2); }}
                  paused={busy !== null}
                  expiresInSeconds={verification.expiresInSeconds}
                  alreadyVerified={verification.alreadyVerified}
                />

                {error && <p role="alert" className="text-sm text-danger"><ApiErrorText error={error} /></p>}
                <p className="text-xs leading-relaxed text-panel-muted">{t("dm.wiz.verifyHint")}</p>
                <div className="flex flex-wrap justify-between gap-2">
                  <button type="button" onClick={() => { setError(null); setStep(2); }} disabled={busy !== null} className="nv-btn nv-btn-ghost disabled:opacity-50">
                    {t("dm.wiz.back")}
                  </button>
                  <button type="button" onClick={() => void verify()} disabled={busy !== null} className="nv-btn nv-btn-primary disabled:opacity-50">
                    {busy === "verify" ? t("dm.wiz.verifying") : t("dm.wiz.verify")}
                  </button>
                </div>
              </Card>
            );
          }

          if (step === 4 && verification && selected) {
            return (
              <Card className="mx-auto max-w-xl space-y-6 p-8 text-center sm:p-10">
                <span className="mx-auto flex size-14 items-center justify-center rounded-full border border-success/25 bg-success/12">
                  <CheckCircle2 size={28} className="text-success" aria-hidden="true" />
                </span>
                <div>
                  <h2 ref={headingRef} tabIndex={-1} className="text-xl font-medium text-fg outline-none">{t("dm.wiz.doneTitle")}</h2>
                  <p className="mt-2 break-words text-sm leading-relaxed text-panel-muted">
                    {t("dm.wiz.doneLead", { hostnames: verification.hostnames.join(", "), project: selected.deploymentName })}
                  </p>
                </div>
                <div className="flex flex-col justify-center gap-2 sm:flex-row">
                  <Link to={`/clientarea/deployments/${selected.deploymentId}`} className="nv-btn nv-btn-primary">{t("dm.wiz.openProject")}</Link>
                  <Link to="/clientarea/domains" className="nv-btn nv-btn-ghost">{t("dm.wiz.backToDomains")}</Link>
                </div>
              </Card>
            );
          }

          return null;
  };

  return (
    <div className="space-y-8">
      <div>
        <Link
          to="/clientarea/domains"
          className="inline-flex items-center gap-1.5 text-sm text-panel-muted transition-colors hover:text-fg"
        >
          <ArrowLeft size={15} aria-hidden="true" />
          {t("dm.wiz.backToDomains")}
        </Link>
        <div className="mt-4">
          <PageHeader title={t("dm.wiz.title")} description={t(mode === "all" ? "acd.wiz.lead" : "dm.wiz.lead")} />
        </div>
      </div>

      {showModeChoice && <ModeChoice mode={mode} onChange={changeMode} />}

      {(mode === "all" || step < 4) && (
        <StepTransition id={mode} order={mode === "all" ? 1 : 0}>
          <Stepper step={step} mode={mode} />
        </StepTransition>
      )}

      <AsyncSection state={state}>
        {() => (
          <StepTransition id={`${mode}:${step}`} order={(mode === "all" ? 10 : 0) + step}>
            {renderStep()}
          </StepTransition>
        )}
      </AsyncSection>
    </div>
  );
}
