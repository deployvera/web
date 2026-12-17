import { useEffect, useRef, useState } from "react";
import { Check, GitCommitHorizontal, LoaderCircle } from "lucide-react";
import { api, type ApiDeployment } from "../../api/client";
import { useApi, usePolling } from "../../api/use-api";
import { isQuietBackgroundError } from "../../api/quiet-errors";
import { cachedRead } from "../../api/read-cache";
import { usePreferences } from "../../i18n/context";
import { GitSourceNotice } from "./git-source-notice";
import { AdminUnlockAction, useAdminUnlock, useOnAdminUnlocked } from "../admin-unlock-context";

import { REFRESH_EVENT, refreshCommitFreshness } from "./commit-freshness-refresh";

export { refreshCommitFreshness };

/** Whether the API can compare this project's live commit with its branch. */
export const commitFreshnessSupported = (deployment: ApiDeployment) => Boolean(
  deployment.repo_url && deployment.commit_deploy_supported !== false && deployment.coolify_resource_kind !== "SERVICE",
);

/** Read-cache key shared by every reader of one project's commit status, so they cost one request. */
export const commitFreshnessKey = (deployment: ApiDeployment) => `commit-freshness:${JSON.stringify([deployment.id,
  deployment.last_deployed_at, deployment.branch, deployment.repo_url, deployment.source_provider,
  deployment.latest_build?.id, deployment.latest_build?.status, deployment.latest_build?.commit])}`;

export function CommitFreshnessBadge({
  deployment,
  compact = false,
}: {
  deployment: ApiDeployment;
  /** One line: the label only, without the live/branch commit lines (the caller shows the commit). */
  compact?: boolean;
}) {
  const { pick, t } = usePreferences();
  const ref = useRef<HTMLSpanElement>(null);
  const [visible, setVisible] = useState(false);
  const [refreshVersion, setRefreshVersion] = useState(0);
  const forceRead = useRef(false);
  useEffect(() => {
    const refresh = () => { forceRead.current = true; setRefreshVersion(value => value + 1); };
    window.addEventListener(REFRESH_EVENT, refresh);
    return () => window.removeEventListener(REFRESH_EVENT, refresh);
  }, []);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setVisible(true); observer.disconnect(); }
    });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  const supported = commitFreshnessSupported(deployment);
  const active = ["QUEUED", "BUILDING", "STARTING"].includes(deployment.status);
  const enabled = visible && supported && deployment.status === "LIVE";
  const cacheKey = commitFreshnessKey(deployment);
  const state = useApi(
    () => {
      if (!enabled) return Promise.resolve(null);
      const force = forceRead.current;
      forceRead.current = false;
      return cachedRead(cacheKey, 180_000,
        () => api.deploymentCommitStatus(deployment.id, force));
    },
    [enabled, cacheKey, refreshVersion],
  );
  usePolling(() => void state.refresh(), 180_000, enabled);
  const locked = state.error?.code === "ADMIN_UNLOCK_REQUIRED";
  // Kilit bu pencereden ya da başka bir sekmeden açılınca okuma kendiliğinden
  // yeniden denenir (salt okunur istek; zorla tazeler).
  const unlockCtx = useAdminUnlock();
  useOnAdminUnlocked(() => { forceRead.current = true; setRefreshVersion((value) => value + 1); }, locked);
  const recorded = deployment.latest_build?.status === "finished" && /^[a-f\d]{7,40}$/i.test(deployment.latest_build.commit ?? "") ? deployment.latest_build.commit : null;
  const deployed = state.data?.deployed ?? recorded;
  const result = state.error
    ? "unknown"
    : state.data?.state ?? "unknown";
  const checking =
    supported &&
    deployment.status === "LIVE" &&
    (!visible || (state.loading && !state.data));
  const label = active
    ? pick({
        tr: "Dağıtım sürüyor",
        en: "Deployment in progress",
        de: "Deployment läuft",
        fr: "Déploiement en cours",
        zh: "部署进行中",
      })
    : locked ? pick({tr:"Commit bilgisi için yönetim kilidini aç",en:"Unlock administration to check commits",de:"Für Commits Verwaltung entsperren",fr:"Déverrouillez l’administration pour les commits",zh:"解锁管理以检查提交"})
    : state.error && !isQuietBackgroundError(state.error) ? t(state.error.key, state.error.vars)
    : checking
      ? pick({
          tr: "Commit kontrol ediliyor",
          en: "Checking commit",
          de: "Commit wird geprüft",
          fr: "Vérification du commit",
          zh: "正在检查提交",
        })
      : result === "current"
        ? pick({
            tr: "Son commit yayında",
            en: "Latest commit live",
            de: "Neuester Commit live",
            fr: "Dernier commit en ligne",
            zh: "最新提交已上线",
          })
        : result === "behind"
          ? pick({
              tr: "Canlı sürüm geride",
              en: "Live version behind branch",
              de: "Neuer Commit verfügbar",
              fr: "Nouveau commit disponible",
              zh: "有新提交",
            })
          : result === "ahead" ? pick({tr:"Canlı sürüm dalın ilerisinde",en:"Live version ahead of branch",de:"Live-Version vor dem Branch",fr:"Version en avance sur la branche",zh:"线上版本领先分支"})
          : result === "different" ? pick({tr:"Canlı sürüm farklı bir commit’te",en:"Live version uses a different commit",de:"Live-Version auf anderem Commit",fr:"Version sur un commit différent",zh:"线上版本使用不同提交"})
          : pick({
              tr: "Commit karşılaştırması yapılamıyor",
              en: "Commit comparison unavailable",
              de: "Commit nicht verifiziert",
              fr: "Commit non vérifié",
              zh: "提交未验证",
            });
  const Icon =
    checking || active
      ? LoaderCircle
      : result === "current"
        ? Check
        : GitCommitHorizontal;
  const tone =
    active || checking
      ? "text-blue"
      : result === "current"
        ? "text-success"
        : result === "behind"
          ? "text-warning"
          : "text-panel-muted";
  if (!supported && !active) return null;
  return (
    <span
      ref={ref}
      data-commit-freshness={locked ? "locked" : active ? "active" : checking ? "checking" : result}
      title={
        state.data
          ? `Live: ${state.data.deployed ?? "—"} · Git: ${state.data.latest ?? "—"}`
          : label
      }
      className={`${compact ? "" : "mt-1 "}inline-flex max-w-full items-center gap-1.5 text-xs ${tone}`}
    >
      <Icon
        size={12}
        className={active ? "motion-safe:animate-spin shrink-0" : "shrink-0"}
      />
      <span className="min-w-0">
        {locked && unlockCtx?.canUnlock
          ? <AdminUnlockAction className="block max-w-full text-left underline underline-offset-4">{label}</AdminUnlockAction>
          : <span className="block truncate">{label}</span>}
        {!compact && deployed && <span className="mt-0.5 block truncate font-mono text-[11px]" title={deployed}>{deployment.status === "LIVE" ? "Live" : "Commit"}: {deployed.slice(0,7)}</span>}
        {!compact && state.data?.latest && <span className="block truncate font-mono text-[11px] text-panel-muted" title={state.data.latest}>{deployment.branch}: {state.data.latest.slice(0,7)}</span>}
        <GitSourceNotice
          deploymentId={deployment.id}
          sourceError={state.data?.sourceError}
          sourceProvider={deployment.source_provider}
          repoUrl={deployment.repo_url}
          linkClassName="block underline underline-offset-4"
        />
        {!compact && active && deployment.latest_build?.commit && <span className="block font-mono text-[11px]">{deployment.latest_build.commit.slice(0,7)}</span>}
      </span>
    </span>
  );
}
