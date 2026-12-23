import { useState } from "react";
import { useNavigate } from "react-router";
import { Rocket } from "lucide-react";
import { api } from "../api/client";
import { apiMessage, type ApiMessage } from "../api/errors";
import { ApiErrorText } from "../api/error-text";
import { SAMPLE_APP, SAMPLE_APP_COPY } from "../data/app-templates";
import { usePreferences } from "../i18n/context";
import { trackJourney } from "../marketing/analytics";
import { buildDeploymentPayload, initialValues } from "./deployments/new/form-values";
import { deploymentDetailPath } from "./deployments/new/first-build";
import { templateValues } from "./deployments/new/template-values";

/** Deposu hazır olmayan yeni müşteri için: verilen hizmete örnek uygulamayı tek tıkla kurar. */
export function SampleAppCard({ serviceId }: { serviceId: string }) {
  const { pick } = usePreferences();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ApiMessage | null>(null);

  const install = async () => {
    setBusy(true);
    setError(null);
    trackJourney("deployment_creation", "attempted");
    try {
      const values = initialValues({ serviceId, name: SAMPLE_APP.id, ...templateValues(SAMPLE_APP, "") });
      const { deployment, buildStarted } = await api.createDeployment(serviceId, buildDeploymentPayload(values, []));
      trackJourney("deployment_creation", "completed");
      navigate(deploymentDetailPath(deployment.id, buildStarted));
    } catch (caught) {
      trackJourney("deployment_creation", "failed");
      setError(apiMessage(caught));
      setBusy(false);
    }
  };

  return (
    <div className="rounded-xl border border-dashed border-panel-border px-4 py-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0 flex-1 basis-64">
          <p className="text-sm font-medium text-fg">{pick(SAMPLE_APP_COPY.title)}</p>
          <p className="mt-1 text-xs leading-relaxed text-panel-muted">{pick(SAMPLE_APP_COPY.lead)}</p>
        </div>
        <button type="button" disabled={busy} onClick={() => void install()} className="nv-btn nv-btn-ghost panel-btn-sm inline-flex items-center gap-2 disabled:opacity-60">
          <Rocket size={14} aria-hidden="true" />
          {pick(busy ? SAMPLE_APP_COPY.installing : SAMPLE_APP_COPY.install)}
        </button>
      </div>
      {error && <p role="alert" className="mt-2 text-xs text-danger"><ApiErrorText error={error} /></p>}
    </div>
  );
}
