import { useCallback, useEffect, useRef, useState } from "react";
import type { Route } from "./+types/deployment-detail";
import { langFromMatches, metaFor } from "../../i18n/meta";
import { useApi, usePolling } from "../../api/use-api";
import { apiMessage, type ApiMessage } from "../../api/errors";
import { usePreferences } from "../../i18n/context";
import { EnvSection } from "./env";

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

  /**
   * Coolify'daki gerçek durumu okuyup ekranı tazeler.
   *
   * Kaydımızdaki durum eskimiş olabilir: konteyner biz bakmıyorken çökmüş
   * olabilir ve veritabanı hâlâ "yayında" der. Bu yüzden sayfa açılışında
   * bir kez koşuluyor, sonra yalnızca hareket varken yoklanıyor.
   */
  const sync = useCallback(async () => {
    const { deployment: fresh } = await api.syncDeployment(id);
    state.setData(fresh);
  }, [id, state]);

  // Otomatik yoklama kullanıcı arayüzünü hata durumuna geçirmesin; elle
  // yenilemede ise hata RefreshButton'a ulaşsın ki düğme her zaman açılsın.
  const syncQuietly = useCallback(() => {
  }, [sync]);

  // Sayfa açılışında bir kez: kayıttaki durum eskimişse hemen düzelsin.
  const syncedOnMount = useRef(false);
  useEffect(() => {
    if (syncedOnMount.current || !deployment) return;
    syncedOnMount.current = true;
    syncQuietly();
  }, [deployment, syncQuietly]);

  /**
   * Derleme sürerken 6 saniyede bir, durum durulduğunda 30 saniyede bir.
   * Seyrek de olsa sürdürmek gerekiyor: konteyner çökerse ya da dışarıdan
   * bir dağıtım başlarsa ekran sessizce yanlış kalmasın.
   */
  const transitional = deployment ? isTransitional(deployment.status) : false;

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
        {(item: ApiDeployment) => {
          return (
            />
          );
        }}
      </AsyncSection>
    </div>
  );
}
