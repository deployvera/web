import { Link } from "react-router";
import { usePreferences } from "../../i18n/context";
import { noticeProvider, sourceErrorNotice, sourceNoticeText, sourceActionText } from "./commit-source-notice";
import { refreshCommitFreshness } from "./commit-freshness-refresh";

/** Commit karşılaştırması başarısız olduğunda nedene uygun, ölçülü bir ipucu ve çözüm eylemleri. */
export function GitSourceNotice({
  deploymentId,
  sourceError,
  sourceProvider,
  repoUrl,
  linkClassName,
}: {
  deploymentId?: string;
  sourceError?: string | null;
  sourceProvider?: string | null;
  repoUrl?: string | null;
  linkClassName: string;
}) {
  const { pick } = usePreferences();
  const notice = sourceErrorNotice(sourceError);
  const provider = noticeProvider(sourceProvider, repoUrl);
  if (notice.kind === "none") return null;
  return (
    <>
      {notice.kind === "link" ? (
        <Link to="/clientarea/settings" className={linkClassName}>
          {pick(sourceNoticeText(notice.action, provider))}
        </Link>
      ) : (
        <span className="block">{pick(sourceNoticeText("rateLimited", provider))}</span>
      )}
      <span className="mt-1 flex flex-wrap gap-x-3 gap-y-1">
        <button type="button" data-git-refresh onClick={refreshCommitFreshness} className="underline underline-offset-4">
          {pick(sourceActionText("refresh"))}
        </button>
        {deploymentId && notice.kind === "link" && (
          <Link to={`/clientarea/deployments/${encodeURIComponent(deploymentId)}#deployment-settings`} data-git-change-link className="underline underline-offset-4">
            {pick(sourceActionText("changeLink"))}
          </Link>
        )}
      </span>
    </>
  );
}
