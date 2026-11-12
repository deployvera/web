import { Link } from "react-router";
import { usePreferences } from "../../i18n/context";

export function GitSourceNotice({
  sourceError,
  sourceProvider,
  repoUrl,
  linkClassName,
}: {
  sourceError?: string | null;
  sourceProvider?: string | null;
  repoUrl?: string | null;
  linkClassName: string;
}) {
  const { pick } = usePreferences();
  const notice = sourceErrorNotice(sourceError);
  const provider = noticeProvider(sourceProvider, repoUrl);
}
