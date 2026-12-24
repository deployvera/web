import { useState } from "react";
import { Link } from "react-router";
import { ExternalLink } from "lucide-react";
import { api, type ApiDeployment } from "../../api/client";
import { useApi } from "../../api/use-api";
import { usePreferences } from "../../i18n/context";
import { formatDuration } from "../../i18n/datetime";
import { TimeAgo } from "../../components/datetime";
import { STOPPED_PENDING } from "../deployments/status";
import { CommitFreshnessBadge } from "../deployments/commit-freshness-badge";
import { hc } from "./copy";

export type Tone = "ok" | "busy" | "err" | "off";

const baseTone = (deployment: ApiDeployment): Tone =>
  deployment.status === "LIVE" ? "ok"
    : deployment.status === "FAILED" ? "err"
      : deployment.status === "STOPPED" ? "off"
        : "busy";

/** A newer build failed while the previous version keeps serving. */
export const failedOverLive = (deployment: ApiDeployment) =>
  deployment.status === "LIVE" && deployment.latest_build?.status?.toUpperCase() === "FAILED";

export const toneOf = (deployment: ApiDeployment): Tone => (failedOverLive(deployment) ? "err" : baseTone(deployment));

export const urlOf = (deployment: ApiDeployment) => {
  const host = deployment.custom_domain || deployment.public_domain || deployment.domain;
  return host ? (host.startsWith("http") ? host : `https://${host}`) : null;
};

const shortError = (text: string | null) => (text ?? "").split("\n").find((line) => line.trim())?.trim().slice(0, 160) ?? "";

/** Seconds the latest build ran (start, else queue time, to finish); null while running or unknown. */
export const buildSeconds = (deployment: ApiDeployment) => {
  const build = deployment.latest_build;
  const start = Date.parse(build?.startedAt ?? build?.createdAt ?? "");
  const end = Date.parse(build?.finishedAt ?? "");
  return Number.isFinite(start) && Number.isFinite(end) && end >= start ? (end - start) / 1000 : null;
};

/**
 * "Biz düzelttik": decisions the API applied at build time (preflight findings with severity "fix" and
 * applied). Read only for an opened row, so the list costs no extra requests.
 */
function FixedNotes({ deploymentId }: { deploymentId: string }) {
  const { lang, pick } = usePreferences();
  const preflight = useApi(() => api.deploymentPreflight(deploymentId).then((result) => result.preflight), [deploymentId]);
  const fixes = (preflight.data?.findings ?? []).filter((finding) => finding.severity === "fix" && finding.applied);
  if (fixes.length === 0) return null;
  return (
    <>
      {fixes.map((finding) => (
        <p key={finding.code} className="hm-note" data-tone="fix"><b>{pick(hc.weFixed)}.</b> {lang === "tr" ? finding.message.tr : finding.message.en}</p>
      ))}
    </>
  );
}

/** What the project is doing right now: its address, or the error/build/stop state instead. */
function StateText({ deployment }: { deployment: ApiDeployment }) {
  const { pick } = usePreferences();
  const tone = baseTone(deployment);
  if (failedOverLive(deployment)) return <span className="hm-st-txt" data-tone="err">✗ {pick(hc.failedLine)} · {pick(hc.failedKeep)}</span>;
  if (tone === "err") return <span className="hm-st-txt" data-tone="err">✗ {shortError(deployment.last_error) || pick(hc.failedLine)}</span>;
  if (tone === "busy") return <span className="hm-st-txt">{pick(hc.buildingLine)}</span>;
  if (tone === "off") return <span className="hm-st-txt">{pick(deployment.pending_commit_at ? STOPPED_PENDING : hc.stoppedLine)}</span>;
  if (deployment.exposure === "PRIVATE") return <span className="hm-st-txt">{pick(hc.privateLine)}</span>;
  const url = urlOf(deployment);
  return url ? <span className="hm-st-txt">{url.replace(/^https?:\/\//, "")}</span> : null;
}

/** Second line: state or address, then branch, short SHA and commit message. */
function MetaLine({ deployment }: { deployment: ApiDeployment }) {
  const build = deployment.latest_build;
  const sha = build?.commit?.slice(0, 7);
  return (
    <span className="hm-ln">
      <StateText deployment={deployment} />
      {(deployment.branch || sha) && (
        <span className="hm-git" title={build?.commitMessage ?? undefined}>
          {deployment.branch}{sha && <> · <b>{sha}</b></>}{build?.commitMessage && <> {build.commitMessage}</>}
        </span>
      )}
    </span>
  );
}

export function ProjectRow({ deployment, open, onToggle }: { deployment: ApiDeployment; open: boolean; onToggle: () => void }) {
  const { pick, lang } = usePreferences();
  const [details, setDetails] = useState(false);
  const tone = toneOf(deployment);
  const url = deployment.exposure === "PRIVATE" ? null : urlOf(deployment);
  const panelId = `hm-row-${deployment.id}`;
  const base = `/clientarea/deployments/${deployment.id}`;
  const when = deployment.latest_build?.finishedAt ?? deployment.latest_build?.createdAt ?? deployment.last_deployed_at ?? deployment.created_at;
  const error = shortError(deployment.last_error);
  const seconds = buildSeconds(deployment);

  return (
    <li>
      {/* The name button stretches over the row (::after), so the freshness badge's own controls stay usable. */}
      <div className="hm-r" data-s={tone} data-open={open ? "true" : undefined}>
        <span className="hm-dot" aria-hidden="true" />
        <span className="min-w-0">
          <span className="hm-nmline">
            <button type="button" className="hm-nm hm-hit" aria-expanded={open} aria-controls={panelId} onClick={onToggle}>{deployment.name}</button>
            {deployment.build_pack && <span className="hm-pack">{deployment.build_pack}</span>}
            {deployment.status === "LIVE" && <span className="hm-fresh"><CommitFreshnessBadge deployment={deployment} compact /></span>}
          </span>
          <MetaLine deployment={deployment} />
        </span>
        <span className="hm-rt" data-s={tone}>
          {pick(hc.st[deployment.status] ?? hc.st.QUEUED)}
          <small><TimeAgo value={when} />{seconds !== null && <span className="hm-dur" title={pick(hc.buildTime)}> · {formatDuration(seconds, lang)}</span>}</small>
        </span>
      </div>
      {open && (
        <div className="hm-open" id={panelId}>
          <FixedNotes deploymentId={deployment.id} />
          {tone === "err" ? (
            <p className="hm-note" data-tone="err">{pick(hc.failedNote)} {error || "—"}</p>
          ) : tone === "ok" ? (
            <p className="hm-note" data-tone="ok">{pick(deployment.auto_deploy ? hc.liveNote : hc.liveNoteManual)} {url && <a href={url} target="_blank" rel="noopener noreferrer">{url.replace(/^https?:\/\//, "")}</a>}</p>
          ) : null}
          <div className="hm-actions">
            {url && tone !== "err" && <a href={url} target="_blank" rel="noopener noreferrer" className="hm-btn hm-btn--sm hm-btn--pri">{pick(hc.open)}<ExternalLink aria-hidden="true" /></a>}
            {tone === "err" && <Link to={`${base}#tab=activity`} className="hm-btn hm-btn--sm hm-btn--pri">{pick(hc.seeLog)}</Link>}
            <Link to={`${base}#tab=settings`} className="hm-btn hm-btn--sm">{pick(hc.changeSettings)}</Link>
            <button type="button" className="hm-btn hm-btn--sm" aria-expanded={details} onClick={() => setDetails((value) => !value)}>{pick(details ? hc.hideDetails : hc.showDetails)}</button>
          </div>
          {details && (
            <>
              <dl className="hm-facts">
                {deployment.repo_url && <><dt>{pick(hc.repo)}</dt><dd>{deployment.repo_url.replace(/^https?:\/\//, "")}</dd></>}
                <dt>{pick(hc.branch)}</dt><dd>{deployment.branch || "—"}</dd>
                <dt>{pick(hc.method)}</dt><dd>{deployment.build_pack ?? "—"}</dd>
                <dt>{pick(hc.port)}</dt><dd>{deployment.port}</dd>
                {deployment.latest_build?.commit && <><dt>{pick(hc.commit)}</dt><dd>{deployment.latest_build.commit.slice(0, 7)}</dd></>}
                {url && <><dt>{pick(hc.address)}</dt><dd>{url}</dd></>}
              </dl>
              <p style={{ margin: "12px 0 0" }}><Link to={base} className="hm-link">{pick(hc.fullPage)} →</Link></p>
            </>
          )}
        </div>
      )}
    </li>
  );
}
