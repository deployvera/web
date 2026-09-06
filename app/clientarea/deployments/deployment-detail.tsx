import { useCallback, useEffect, useRef, useState } from "react";
import type { Route } from "./+types/deployment-detail";
import { langFromMatches, metaFor } from "../../i18n/meta";
import { useApi, usePolling } from "../../api/use-api";
import { apiMessage, type ApiMessage } from "../../api/errors";
import { usePreferences } from "../../i18n/context";

export function meta({ matches }: Route.MetaArgs) {
  return metaFor("deployments", langFromMatches(matches));
}

}

export default function DeploymentDetail() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const state = useApi(() => api.deployment(id).then((r) => r.deployment), [id]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ApiMessage | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const deployment = state.data;

  // Yeni oluşturulan dağıtımın ilk derlemesi bir kez tetiklenir.
  const triggered = useRef(false);
  useEffect(() => {
    if (triggered.current || !deployment || searchParams.get("deploy") !== "1") return;
    triggered.current = true;

    void (async () => {
      try {
        await api.redeploy(deployment.id);
        setNotice(t("dp.deployStarted"));
        await state.reload();
      } catch (caught) {
        setError(apiMessage(caught));
      } finally {
        // Sayfa yenilenince derleme tekrar tetiklenmesin.
        searchParams.delete("deploy");
        setSearchParams(searchParams, { replace: true });
      }
    })();
  }, [deployment, searchParams, setSearchParams, state, t]);

  }, [id, state]);

  const run = async (task: () => Promise<{ deployment: ApiDeployment }>, message?: string) => {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const { deployment: updated } = await task();
      state.setData(updated);
      if (message) setNotice(message);
    } catch (caught) {
      setError(apiMessage(caught));
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    setBusy(true);
    try {
      navigate("/clientarea/deployments");
    } catch (caught) {
      setError(apiMessage(caught));
      setBusy(false);
    }
  };


      <AsyncSection state={state}>


      </AsyncSection>
    </div>
  );
}
