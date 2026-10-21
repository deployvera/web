import { useEffect, useState } from "react";
import { api, type ApiDeployment, type DeploymentBuildSettings } from "../../api/client";
import { apiMessage, type ApiMessage } from "../../api/errors";
import { usePreferences } from "../../i18n/context";
import { Card } from "../ui";



export function BuildSettings({ deployment, disabled, onUpdated, admin }: {
  deployment: BuildSettingsDeployment;
  disabled: boolean;
  onUpdated: () => Promise<unknown>;
  admin?: { authorize: () => Promise<boolean> };
}) {
  const state = useApi(() => (admin
    ? api.adminDeploymentBuildSettings(deployment.id)
    : api.deploymentBuildSettings(deployment.id)).then(r => r.settings), [deployment.id, Boolean(admin)]);
  const [settings, setSettings] = useState<DeploymentBuildSettings | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ApiMessage | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  useEffect(() => { if (state.data) setSettings({ ...state.data,
    nodeVersion: ["auto", "20", "22"].includes(state.data.nodeVersion) ? state.data.nodeVersion : "keep",
    phpVersion: ["auto", "8.2", "8.3", "8.4"].includes(state.data.phpVersion) ? state.data.phpVersion : "keep",
    pythonVersion: ["auto", "3.10", "3.11", "3.12", "3.13"].includes(state.data.pythonVersion) ? state.data.pythonVersion : "keep",
  }); }, [state.data]);
  const blocked = disabled || busy || ["BUILDING", "STARTING"].includes(deployment.status);
  const save = async (redeploy: boolean) => {
    if (!settings) return;
    setBusy(true); setError(null); setNotice(null);
    try {
      if (admin && !await admin.authorize()) return;
      const result = admin
        ? await api.updateAdminDeploymentBuildSettings(deployment.id, settings, redeploy)
        : await api.updateDeploymentBuildSettings(deployment.id, settings);
      state.setData(result.settings);
      if (!admin && redeploy) await api.redeploy(deployment.id);
      setNotice(t(redeploy ? "bs.started" : "bs.saved"));
      await onUpdated();
    } catch (caught) { setError(apiMessage(caught)); }
    finally { setBusy(false); }
  };
  if (deployment.coolify_resource_kind === "SERVICE") return null;
    <h2 className="text-sm font-medium text-fg">{t("bs.title")}</h2>
    {!settings && state.loading && <p className="mt-4 text-xs text-panel-muted">{t("auth.pending")}</p>}
          <option value="auto">{t("bs.auto")}</option><option value="20">Node.js 20</option><option value="22">Node.js 22</option>{settings.nodeVersion === "keep" && <option value="keep">{t("bs.keep")}</option>}
        </select></label>
          <option value="auto">{t("bs.auto")}</option>{["8.2","8.3","8.4"].map(value => <option key={value} value={value}>PHP {value}</option>)}{settings.phpVersion === "keep" && <option value="keep">{t("bs.keep")}</option>}
        </select></label>
          <option value="auto">{t("bs.auto")}</option>{["3.10","3.11","3.12","3.13"].map(value => <option key={value} value={value}>Python {value}</option>)}{settings.pythonVersion === "keep" && <option value="keep">{t("bs.keep")}</option>}
        </select></label>
      </div>
      <p className="text-xs leading-relaxed text-panel-muted">{t("bs.versionHint")}</p>
      <p className="text-xs leading-relaxed text-panel-muted">{t("dp.staticFrontendHint")}</p>
    </form>}
  </Card>;
}
