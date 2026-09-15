import type { Route } from "./+types/deployments";
import { langFromMatches, metaFor } from "../../i18n/meta";
import { useApi, usePolling } from "../../api/use-api";
import { usePreferences } from "../../i18n/context";
import { TimeAgo } from "../../components/datetime";

export function meta({ matches }: Route.MetaArgs) {
  return metaFor("deployments", langFromMatches(matches));
}

export default function Deployments() {
  const [query, setQuery] = useState("");

  const refresh = useCallback(async () => {
    try {
    } catch (error) {
      console.warn("[deployments] tazeleme başarısız", error);
      throw error;
    }
  }, [state]);

  usePolling(refreshQuietly, busy ? 8000 : 30000);

  const filtered = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase();

  return (
    <div className="space-y-8">
      <PageHeader
        title={t("dp.title")}
        description={t("dp.lead")}
      />

      <AsyncSection
        state={state}
      >


                      <div className="min-w-0">
                        <dt className="text-xs text-panel-muted">{t("dp.domainLabel")}</dt>
                      </div>
                    </dl>
      </AsyncSection>
    </div>
  );
}
