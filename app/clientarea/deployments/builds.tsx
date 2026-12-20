import BuildResourceUsage from './build-resource-usage';
import { ApiErrorText } from "../../api/error-text";
import { isQuietBackgroundError } from "../../api/quiet-errors";
import { useCallback, useEffect, useRef, useState } from "react";
import { Check, ChevronDown, ChevronRight, GitCommit, History, Square, X } from "lucide-react";
import { api, type ApiBuild, type ApiRepositoryCommit } from "../../api/client";
import { useApi, usePolling } from "../../api/use-api";
import { usePreferences } from "../../i18n/context";
import { formatDuration } from "../../i18n/datetime";
import { TimeAgo } from "../../components/datetime";
import type { TranslationKey } from "../../i18n/translations";
import { HistoryPager } from "./history-pager";
import { Card } from "../ui";
import { LogOutput } from "./log-output";
import { BuildFailureNotice } from "./build-failure";
import { GitSourceNotice } from "./git-source-notice";
import { sourceErrorNotice } from "./commit-source-notice";
import { buildProgress } from "./build-phases";
import { BuildProgressSteps } from "./build-progress";
import { RunningBuildSignals } from "./build-signals-notice";
import { DeployPhaseTimeline } from "./deploy-phase-timeline";
import { currentPhaseLabel, phaseRows } from "./deploy-phases";
import { cachedSavingsSeconds } from "./build-cache";

/** Coolify'ın derleme durumları — bizim dağıtım durumlarımızdan ayrı. */
const RUNNING = new Set(["in_progress", "queued", "running"]);

const TONES: Record<string, string> = {
  finished: "text-success",
  failed: "text-danger",
  in_progress: "text-blue",
  queued: "text-warning",
};

/**
 * Süren derlemenin geçen süresi.
 *
 * Sunucudan saniye başı veri çekmek anlamsız: başlangıç anı belli, gerisi
 * saymaca. Coolify'ın kendi arayüzündeki gibi akan bir sayaç.
 */
const LOG_UPDATED = {
  tr: (n: number) => `${n} sn önce güncellendi`,
  en: (n: number) => `Updated ${n} s ago`,
  de: (n: number) => `Vor ${n} Sek. aktualisiert`,
  fr: (n: number) => `Mis à jour il y a ${n} s`,
  zh: (n: number) => `${n} 秒前更新`,
};

/** Honest freshness of a polled log: seconds since the last successful fetch, no progress guess. */
function LogUpdatedAgo({ at }: { at: number }) {
  const { lang } = usePreferences();
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 5000);
    return () => window.clearInterval(timer);
  }, []);
  const seconds = Math.max(0, Math.round((now - at) / 1000));
  return <p role="status" className="mt-1.5 text-[11px] text-panel-muted">{(LOG_UPDATED[lang] ?? LOG_UPDATED.en)(seconds)}</p>;
}

function Elapsed({ startedAt }: { startedAt: string }) {
  const { lang } = usePreferences();
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const seconds = Math.max(0, Math.round((now - new Date(startedAt).getTime()) / 1000));
  return <span className="tabular-nums">{formatDuration(seconds, lang)}</span>;
}

function BuildRow({
  deploymentId,
  build,
  refreshVersion,
  canRollback,
  rollbackDisabled,
  onRollback,
  onRedeployCommit,
  onCancel,
  onRetry,
  cancelDisabled = false,
  sensitiveAccessToken,
  onRequestSensitiveAccess,
  openAfterAuthorization = false,
  onSensitiveAccessOpened,
  cachedSavedSeconds = null,
}: {
  deploymentId: string;
  build: ApiBuild;
  refreshVersion: number;
  cachedSavedSeconds?: number | null;
  canRollback: boolean;
  rollbackDisabled: boolean;
  onRollback?: (build: ApiBuild) => Promise<void>;
  /** Elde imajı kalmamış eski derlemenin commit'ini kaynaktan yeniden derleyip yayınlar. */
  onRedeployCommit?: (build: ApiBuild) => Promise<void>;
  onCancel?: (build: ApiBuild) => Promise<void>;
  onRetry?: () => Promise<void>;
  cancelDisabled?: boolean;
  sensitiveAccessToken?: string | null;
  onRequestSensitiveAccess?: (buildId: string) => void;
  openAfterAuthorization?: boolean;
  onSensitiveAccessOpened?: () => void;
}) {
  const { t, lang, pick } = usePreferences();
  const [open, setOpen] = useState(() => RUNNING.has(build.status) && Boolean(sensitiveAccessToken));
  const [log, setLog] = useState<string | null>(null);
  const [diagnosis, setDiagnosis] = useState<ApiBuild["failureDiagnosis"]>(null);
  const [loading, setLoading] = useState(false);
  const [logFailed, setLogFailed] = useState(false);
  const [logUpdatedAt, setLogUpdatedAt] = useState<number | null>(null);

  const running = RUNNING.has(build.status);
  // The row names the real phase instead of calling the whole deployment a build.
  const phaseLabel = running ? currentPhaseLabel(build.phases) : null;
  const hasPhases = phaseRows(build.phases) !== null;
  const commitMessage = build.commitMessage?.replace(/\s+/g, " ").trim() || null;

  useEffect(() => {
    if (!openAfterAuthorization) return;
    setOpen(true);
    onSensitiveAccessOpened?.();
  }, [openAfterAuthorization, onSensitiveAccessOpened]);

  const fetchLog = useCallback(async () => {
    try {
      if (!sensitiveAccessToken) return;
      const { build: full } = await api.build(deploymentId, build.id, sensitiveAccessToken);
      setLog(full.log ?? "");
      setDiagnosis(full.failureDiagnosis);
      setLogFailed(false);
      setLogUpdatedAt(Date.now());
    } catch (error) {
      setLogFailed(true);
      console.warn("[builds] kayıt alınamadı", error);
    }
  }, [deploymentId, build.id, sensitiveAccessToken]);

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    void fetchLog().finally(() => setLoading(false));
  }, [open, fetchLog, refreshVersion]);

  // Derleme sürerken açık kayıt kendiliğinden tazelensin — sayfa açık
  // dursa bile donmuş görünmesin. Bittiğinde son hâlini yakalamak için
  // bir kez daha çekiliyor (poll aralığını beklemeden).
  usePolling(() => void fetchLog(), 10000, open && running);

  const wasRunning = useRef(running);
  useEffect(() => {
    if (open && wasRunning.current && !running) void fetchLog();
    wasRunning.current = running;
  }, [running, open, fetchLog]);

  return (
    <div className="border-t border-panel-border py-3 first:border-t-0 first:pt-0">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-2">
        <button
          type="button"
          onClick={() => {
            if (!open && !sensitiveAccessToken) {
              onRequestSensitiveAccess?.(build.id);
              return;
            }
            setOpen((value) => !value);
          }}
          aria-expanded={open}
          className="flex min-w-[min(100%,20rem)] flex-1 items-center gap-3 text-left"
        >
          {open ? (
            <ChevronDown size={14} className="shrink-0 text-panel-muted" />
          ) : (
            <ChevronRight size={14} className="shrink-0 text-panel-muted" />
          )}

          <span
            className={`${phaseLabel ? "w-32 sm:w-44" : "w-20"} shrink-0 truncate text-xs font-medium ${TONES[build.status] ?? "text-panel-muted"}`}
          >
            {phaseLabel ? pick(phaseLabel) : t(`dp.build.${build.status}` as TranslationKey)}
          </span>

          <span className="min-w-0 flex-1 overflow-hidden">
            {(build.commit || commitMessage) && (
              <span className="flex min-w-0 items-center gap-1.5 overflow-hidden whitespace-nowrap text-xs">
                {build.commit && (
                  <span className="inline-flex min-w-0 max-w-full items-center gap-1 whitespace-nowrap font-mono text-fg sm:shrink-0">
                    <GitCommit size={12} className="shrink-0 text-panel-muted" />
                    <span className="min-w-0 truncate">{build.commit}</span>
                  </span>
                )}
                {build.commit && commitMessage && <span className="hidden text-fg-subtle sm:inline">—</span>}
                {commitMessage && (
                  <span className="hidden min-w-0 truncate text-panel-muted sm:block" title={commitMessage}>
                    <span className="font-medium">{t("bs.commitMessage")}:</span> {commitMessage}
                  </span>
                )}
              </span>
            )}
            <span className="block truncate text-[11px] text-panel-muted">
              {build.startedAt && <TimeAgo value={build.startedAt} />}
              <span className="mx-1.5 text-fg-subtle">·</span>
              {t(`dp.trigger.${build.trigger}` as TranslationKey)}
            </span>
          </span>

          <span className="shrink-0 whitespace-nowrap text-xs text-fg">
            {build.status === "queued" ? t("dp.queued") : running ? (
              build.startedAt ? <Elapsed startedAt={build.startedAt} /> : t("dp.preparing")
            ) : build.durationSeconds !== null ? (
              formatDuration(build.durationSeconds, lang)
            ) : (
              "—"
            )}
            {cachedSavedSeconds !== null && (
              <span className="block text-right text-[10px] font-normal text-panel-muted">
                {pick({
                  tr: `Önbellekten · ${cachedSavedSeconds} sn kazanıldı`,
                  en: `Cached · ${cachedSavedSeconds} s saved`,
                  de: `Aus Cache · ${cachedSavedSeconds} Sek. gespart`,
                  fr: `Depuis le cache · ${cachedSavedSeconds} s gagnées`,
                  zh: `来自缓存 · 节省 ${cachedSavedSeconds} 秒`,
                })}
              </span>
            )}
          </span>
        </button>

        {running && onCancel && (
          <button
            type="button"
            disabled={cancelDisabled}
            onClick={() => void onCancel(build)}
            className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border border-danger/30 px-3 py-2 text-xs font-medium text-danger transition-colors hover:bg-danger/10 disabled:opacity-50"
          >
            <Square size={13} />
            {t("dp.cancelBuild")}
          </button>
        )}

        {!canRollback && onRedeployCommit && (
          <button
            type="button"
            disabled={rollbackDisabled}
            onClick={() => void onRedeployCommit(build)}
            title={t("dp.buildAndDeploy")}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-accent/30 px-3 py-1.5 text-[11px] font-medium text-accent transition-colors hover:bg-accent/10 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <GitCommit size={13} />
            <span className="hidden sm:inline">{t("dp.buildAndDeploy")}</span>
          </button>
        )}

        {canRollback && onRollback && (
          <button
            type="button"
            disabled={rollbackDisabled}
            onClick={() => void onRollback(build)}
            title={t("dp.rollbackThis")}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-accent/30 px-3 py-1.5 text-[11px] font-medium text-accent transition-colors hover:bg-accent/10 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <History size={13} />
            <span className="hidden sm:inline">{t("dp.rollbackThis")}</span>
          </button>
        )}
      </div>

      {(build.status === "failed" || build.status === "error") && (
        <BuildFailureNotice
          diagnosis={diagnosis || build.failureDiagnosis || { code: "unknown", confidence: "possible" }}
          onRetry={onRetry ? () => void onRetry() : undefined}
          deploymentId={deploymentId}
        />
      )}

      {build.startupWarning && <p role="status" className="mt-2 text-xs leading-relaxed text-warning">{t(build.startupWarning === "missing_start" ? "dp.startCommandMissing" : "dp.startCommandDevelopment")}</p>}

      {(running || open) && hasPhases && <DeployPhaseTimeline phases={build.phases} />}

      {open && log !== null && !hasPhases && (
        <BuildProgressSteps progress={buildProgress({ status: build.status, log, diagnosisCode: (diagnosis ?? build.failureDiagnosis)?.code })} />
      )}

      {(running || open) && build.status !== "queued" && (
        <BuildResourceUsage deploymentId={deploymentId} buildId={build.id} active={running} />
      )}

      {open && (
        <LogOutput className="mt-3 max-h-80 overflow-auto rounded-xl bg-panel-bg p-4 font-mono text-[11px] leading-relaxed text-panel-muted">
          {log === null && !logFailed ? t("common.loading") : log?.trim() || t("dp.logsEmpty")}
        </LogOutput>
      )}
      {open && running && logUpdatedAt !== null && <LogUpdatedAgo at={logUpdatedAt} />}
    </div>
  );
}

export function BuildsSection({
  deploymentId,
  refreshVersion = 0,
  rollbackDisabled = false,
  onRollback,
  onCancel,
  onRetry,
  cancelDisabled = false,
  onDeployCommit,
  sensitiveAccessToken,
  onRequestSensitiveAccess,
  pendingLogBuildId,
  onSensitiveAccessOpened,
  sourceProvider,
  repoUrl,
}: {
  deploymentId: string;
  sourceProvider?: string | null;
  repoUrl?: string | null;
  refreshVersion?: number;
  rollbackDisabled?: boolean;
  onRollback?: (build: ApiBuild) => Promise<void>;
  onCancel?: (build: ApiBuild) => Promise<void>;
  onRetry?: () => Promise<void>;
  cancelDisabled?: boolean;
  onDeployCommit?: (commit: ApiRepositoryCommit) => Promise<void>;
  sensitiveAccessToken?: string | null;
  onRequestSensitiveAccess?: (buildId: string) => void;
  pendingLogBuildId?: string | null;
  onSensitiveAccessOpened?: () => void;
}) {
  const { t, pick } = usePreferences();
  const [commitPickerOpen, setCommitPickerOpen] = useState(false);
  const [commitRef, setCommitRef] = useState("");
  const [page,setPage] = useState(0);
  useEffect(()=>setPage(0),[deploymentId]);
  const state = useApi(() => api.builds(deploymentId,page).then((r) => r.builds), [deploymentId, refreshVersion, page]);
  const freshness = useApi(()=>onDeployCommit ? api.deploymentCommitStatus(deploymentId) : Promise.resolve(null),[deploymentId,refreshVersion,Boolean(onDeployCommit)]);
  usePolling(()=>void freshness.refresh(),60_000,Boolean(onDeployCommit));
  const rollbackState = useApi(
    () => api.rollbackOptions(deploymentId).then((r) => r.options),
    [deploymentId, refreshVersion],
  );
  const rollbackOptions = rollbackState.data ?? [];
  const commitsState = useApi(
    () =>
      onDeployCommit
        ? api.repositoryCommits(deploymentId).then((r) => r.commits)
        : Promise.resolve([] as ApiRepositoryCommit[]),
    [deploymentId, refreshVersion, Boolean(onDeployCommit)],
  );
  // Git sağlayıcısına sonradan gönderilen commitleri, sayfayı yeniletmeden
  // fark edebilmek için commit geçmişini de aralıklı tazele.
  usePolling(() => void commitsState.refresh(), 60000, Boolean(onDeployCommit));
  const latestCommit = commitsState.data?.[0];
  const activeBuild = page === 0 ? state.data?.find(build => RUNNING.has(build.status)) : undefined;
  const latestSuccessfulBuild = freshness.data?.deployed;
  const latestIsDeployed = freshness.data?.state === "current";
  const behind = freshness.data?.state === "behind";
  const selectedCommit = commitsState.data?.find(
    (commit) => commit.sha === commitRef || commit.shortSha === commitRef,
  ) ?? {
    sha: commitRef,
    shortSha: commitRef.slice(0, 7),
    message: "",
    authorName: null,
    authoredAt: null,
    url: null,
  };
  const commitRefValid = /^[0-9a-f]{7,40}$/i.test(commitRef);

  // Derleme sürerken hızlı, yoksa seyrek: boştaki sekme API'yi boşuna yormasın.
  usePolling(() => void state.refresh(), state.data?.some((build) => RUNNING.has(build.status)) ? 10_000 : 30_000);

  return (
    <Card className="p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-sm font-medium text-fg">{t("dp.builds")}</h2>
        {onDeployCommit && (
          <button
            type="button"
            onClick={() => setCommitPickerOpen((value) => !value)}
            className="inline-flex items-center gap-1.5 rounded-full border border-panel-border px-3 py-1.5 text-xs text-fg transition-colors hover:bg-panel-hover"
          >
            {commitPickerOpen ? <X size={13} /> : <GitCommit size={13} />}
            {commitPickerOpen ? t("common.cancel") : t("dp.chooseCommit")}
          </button>
        )}
      </div>
      <p className="mt-1 text-xs text-panel-muted">
        {pick({ tr: "Derleme sürerken liste ve açık log 10 saniyede bir, aksi halde 30 saniyede bir güncellenir.", en: "While a build runs the list and open log refresh every 10 seconds; otherwise every 30 seconds.",
 de: "Während ein Build läuft, aktualisieren sich Liste und offenes Protokoll alle 10 Sekunden, sonst alle 30 Sekunden.",
 fr: "Pendant un build, la liste et le journal ouvert se rafraîchissent toutes les 10 secondes, sinon toutes les 30 secondes.", zh: "构建进行时，列表和已打开的日志每 10 秒刷新一次，否则每 30 秒刷新一次。" })}
      </p>

      {onDeployCommit && ((freshness.error && !isQuietBackgroundError(freshness.error)) || sourceErrorNotice(freshness.data?.sourceError).kind !== "none") && <div role="status" className="mt-4 text-sm text-panel-muted">
        {freshness.error && !isQuietBackgroundError(freshness.error) && <ApiErrorText error={freshness.error} onUnlocked={() => void freshness.refresh()}/>}
        {freshness.data?.deployed && <p className="mt-1 font-mono text-xs">Live: {freshness.data.deployed.slice(0,7)}</p>}
        <GitSourceNotice
          deploymentId={deploymentId}
          sourceError={freshness.data?.sourceError}
          sourceProvider={sourceProvider}
          repoUrl={repoUrl}
          linkClassName="block text-accent underline"
        />
      </div>}

      {onDeployCommit && latestCommit && (latestSuccessfulBuild || activeBuild) && (
        <div className={`mt-4 flex flex-col gap-3 rounded-xl border p-3 sm:flex-row sm:items-center sm:justify-between ${activeBuild ? "border-blue/25 bg-blue/5" : latestIsDeployed ? "border-success/25 bg-success/5" : "border-warning/30 bg-warning/5"}`}>
          <div className="flex min-w-0 items-start gap-2.5">
            {latestIsDeployed ? (
              <Check size={15} className="mt-0.5 shrink-0 text-success" />
            ) : (
              <GitCommit size={15} className="mt-0.5 shrink-0 text-warning" />
            )}
            <div className="min-w-0">
              <p className={`text-xs font-medium ${activeBuild ? "text-blue" : latestIsDeployed ? "text-success" : "text-warning"}`}>
                {activeBuild ? pick(activeBuild.status === "queued" ? {tr:"Commit sırada; henüz yayına alınmadı.",en:"Commit queued; not published yet.",de:"Commit wartet; noch nicht veröffentlicht.",fr:"Commit en attente ; pas encore publié.",zh:"提交排队中，尚未发布。"} : {tr:"Commit derleniyor; henüz yayına alınmadı.",en:"Commit building; not published yet.",de:"Commit wird gebaut; noch nicht veröffentlicht.",fr:"Commit en construction ; pas encore publié.",zh:"提交构建中，尚未发布。"}) : latestIsDeployed ? t("dp.sourceUpToDate") : behind ? t("dp.sourceUpdateAvailable") : pick({tr:"Canlı sürüm farklı bir commit’te; dal yönünü kontrol edin.",en:"Live version uses a different commit; check the branch relationship.",de:"Live-Version auf anderem Commit; Branch-Verhältnis prüfen.",fr:"Version sur un autre commit ; vérifiez la branche.",zh:"线上版本使用不同提交，请检查分支关系。"})}
              </p>
              <p className="mt-1 truncate font-mono text-[11px] text-panel-muted" title={latestCommit.sha}>
                {activeBuild ? (activeBuild.commit ?? "—").slice(0,7) : `${latestCommit.shortSha} · ${latestCommit.message}`}
              </p>
            </div>
          </div>
          {!activeBuild && behind && (
            <button
              type="button"
              disabled={rollbackDisabled}
              onClick={() => void onDeployCommit(latestCommit)}
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full border border-warning/30 px-3 py-2 text-xs font-medium text-warning transition-colors hover:bg-warning/10 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <GitCommit size={13} />
              {t("dp.deployLatestCommit")}
            </button>
          )}
        </div>
      )}

      {activeBuild && activeBuild.status !== "queued" && (
        <RunningBuildSignals
          key={activeBuild.id}
          deploymentId={deploymentId}
          startedAt={activeBuild.startedAt ?? null}
          // Tek kayıt ve o da süren derleme: projenin ilk derlemesi.
          firstBuild={(state.data?.length ?? 0) === 1}
        />
      )}

      {onDeployCommit && commitsState.loading && (!latestCommit || !latestSuccessfulBuild) && (
        <div role="status" aria-label={t("common.loading")} className="mt-4 motion-safe:animate-pulse rounded-xl border border-panel-border bg-panel-bg/60 p-3">
          <div className="flex items-start gap-2.5">
            <div className="mt-0.5 h-4 w-4 shrink-0 rounded-full bg-panel-border" />
            <div className="min-w-0 flex-1 space-y-2">
              <div className="h-3 w-36 rounded bg-panel-border" />
              <div className="h-3 w-3/4 rounded bg-panel-border" />
            </div>
            <div className="h-8 w-32 shrink-0 rounded-full bg-panel-border" />
          </div>
        </div>
      )}

      {commitPickerOpen && onDeployCommit && (
        <div className="mt-4 rounded-xl border border-accent/25 bg-accent/5 p-4">
          <p className="text-xs font-medium text-fg">{t("dp.deployCommit")}</p>
          <p className="mt-1 text-[11px] leading-relaxed text-panel-muted">
            {t("dp.commitDeployHint")}
          </p>
          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <div className="min-w-0 flex-1">
              <input
                type="text"
                value={commitRef}
                onChange={(event) => setCommitRef(event.target.value.trim())}
                placeholder={t("dp.commitPlaceholder")}
                spellCheck={false}
                autoComplete="off"
                className="w-full rounded-xl border border-panel-border bg-panel-bg px-3.5 py-2 font-mono text-xs text-fg outline-none transition-colors placeholder:font-sans placeholder:text-fg-subtle focus:border-accent/60"
              />
            </div>
            <button
              type="button"
              disabled={rollbackDisabled || !commitRefValid}
              onClick={() => void onDeployCommit(selectedCommit)}
              className="nv-btn nv-btn-ghost panel-btn-sm inline-flex shrink-0 items-center justify-center gap-1.5 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <GitCommit size={13} />
              {t("dp.buildAndDeploy")}
            </button>
          </div>
          {(commitsState.data ?? []).length > 0 && (
            <ul data-testid="repository-commit-list" className="mt-3 max-h-72 divide-y divide-panel-border overflow-auto rounded-xl border border-panel-border bg-panel-bg">
              {(commitsState.data ?? []).map((commit) => (
                <li key={commit.sha} className="flex items-center gap-3 px-3 py-2">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs text-fg" title={commit.message}>{commit.message.split("\n")[0] || "—"}</span>
                    <span className="block truncate font-mono text-[11px] text-panel-muted">
                      {commit.shortSha}{commit.authorName ? ` · ${commit.authorName}` : ""}
                      {commit.authoredAt && <> · <TimeAgo value={commit.authoredAt} /></>}
                      {latestSuccessfulBuild && commit.sha.startsWith(latestSuccessfulBuild.slice(0, 7)) ? ` · ${t("dp.metricLive")}` : ""}
                    </span>
                  </span>
                  <button
                    type="button"
                    disabled={rollbackDisabled}
                    onClick={() => void onDeployCommit(commit)}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-accent/30 px-3 py-1.5 text-[11px] font-medium text-accent transition-colors hover:bg-accent/10 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <GitCommit size={13} />
                    {t("dp.buildAndDeploy")}
                  </button>
                </li>
              ))}
            </ul>
          )}
          {commitsState.loading && (
            <p className="mt-2 text-[11px] text-panel-muted">{t("common.loading")}</p>
          )}
          {commitsState.error && !isQuietBackgroundError(commitsState.error) && (
            <p className="mt-2 text-[11px] text-danger">{t("dp.commitLoadError")}</p>
          )}
        </div>
      )}

      {state.error && <div role="alert" className="mt-4 rounded-xl border border-warning/25 p-3 text-xs leading-6 text-panel-muted">
        <ApiErrorText error={state.error} />
        <button type="button" disabled={state.loading} onClick={() => void state.reload()} className="mt-2 block rounded-full border border-panel-border px-3 py-1 text-fg disabled:opacity-50">{t("common.retry")}</button>
      </div>}
      <div className="mt-4">
        {state.data && state.data.length > 0 ? (() => {
          const rollbackableId = state.data.find((b) =>
            b.status === "finished" &&
            Boolean(b.commit) &&
            rollbackOptions.some(
              (option) =>
                !option.isCurrent &&
                (option.commit === b.commit || option.shortCommit === b.commit),
            ),
          )?.id;
          return state.data
            .slice(0, 10)
            .map((build) => {
              const canRollback = build.id === rollbackableId;
              return (
                <BuildRow
                  key={build.id}
                  deploymentId={deploymentId}
                  build={build}
                  refreshVersion={refreshVersion}
                  canRollback={canRollback}
                  rollbackDisabled={rollbackDisabled}
                  onRollback={onRollback}
                  onRedeployCommit={
                    onDeployCommit && build.status === "finished" && build.commit &&
                    !(latestSuccessfulBuild && build.commit.toLowerCase().startsWith(latestSuccessfulBuild.slice(0, 7).toLowerCase()))
                      ? (item) => onDeployCommit({ sha: item.commit ?? "", shortSha: (item.commit ?? "").slice(0, 7), message: item.commitMessage ?? "", authorName: null, authoredAt: null, url: null })
                      : undefined
                  }
                  onCancel={onCancel}
                  onRetry={onRetry}
                  cancelDisabled={cancelDisabled}
                  sensitiveAccessToken={sensitiveAccessToken}
                  onRequestSensitiveAccess={onRequestSensitiveAccess}
                  openAfterAuthorization={pendingLogBuildId === build.id && Boolean(sensitiveAccessToken)}
                  onSensitiveAccessOpened={onSensitiveAccessOpened}
                  cachedSavedSeconds={cachedSavingsSeconds(build, state.data ?? [])}
                />
              );
            });
        })() : state.error ? null : (
          <p className="text-xs text-panel-muted">
            {state.loading ? t("common.loading") : t("dp.buildsEmpty")}
          </p>
        )}
      </div>
      <HistoryPager page={page} count={state.data?.length ?? 0} onChange={setPage}/>
      {rollbackOptions.some((option) => !option.isCurrent) && (
        <p className="mt-3 text-[11px] leading-relaxed text-panel-muted">{t("dp.rollbackHint")}</p>
      )}
    </Card>
  );
}
