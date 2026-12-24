import { useEffect, useState } from "react";
import { Link } from "react-router";
import { api, type ApiDeployment, type DeploymentBuildSettings } from "../../api/client";
import { apiMessage, type ApiMessage } from "../../api/errors";
import { useApi, usePolling } from "../../api/use-api";
import { usePreferences } from "../../i18n/context";
import { Card } from "../ui";
import { ticketPrefillPath } from "../support/ticket-prefill";
import { STATIC_BUILD_PACKS, withStaticMode } from "./build-settings-static";
import { SourceLocationFields } from "./source-location-fields";
import { publishDirectoryProblem } from "./publish-directory";

const inputClass = "w-full min-w-0 rounded-xl border border-panel-border bg-panel-bg px-3 py-2.5 text-sm text-fg disabled:opacity-50";

type BuildSettingsDeployment = Pick<ApiDeployment, "id" | "status" | "coolify_resource_kind"> & { source_provider?: string | null };

export function BuildSettings({ deployment, disabled, onUpdated, admin }: {
  deployment: BuildSettingsDeployment;
  disabled: boolean;
  onUpdated: () => Promise<unknown>;
  admin?: { authorize: () => Promise<boolean> };
}) {
  const { t, pick } = usePreferences();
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
  usePolling(() => void state.refresh(), 15000, (state.error?.code === "DEPLOY_ENGINE_UNAVAILABLE" || state.error?.code === "COOLIFY_UNAVAILABLE") && !settings);
  const staticSupported = settings ? (STATIC_BUILD_PACKS as readonly string[]).includes(settings.buildPack) : false;
  const blocked = disabled || busy || ["BUILDING", "STARTING"].includes(deployment.status);
  const save = async (redeploy: boolean) => {
    if (!settings) return;
    const publishProblem = settings.isStatic ? publishDirectoryProblem(settings.publishDirectory || "", { allowRoot: deployment.source_provider === "PUBLIC" }) : null;
    if (publishProblem) { setNotice(null); setError({ key: publishProblem === "root" ? "dp.publishDirectoryRoot" : "err.publishDirectoryInvalid", code: "PUBLISH_DIRECTORY_INVALID" }); return; }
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
  return <Card id="build-settings" className={`scroll-mt-8 ${admin ? "p-5 sm:p-6" : "p-4 sm:p-5"}`}>
    <h2 className="text-sm font-medium text-fg">{t("bs.title")}</h2>
    {(admin || settings?.buildPack !== "dockercompose") && <p className="mt-2 text-xs leading-relaxed text-panel-muted">{t("bs.lead")}</p>}
    {(error || state.error) && <p role="alert" className="mt-3 text-xs text-danger">{t((error || state.error)!.key, (error || state.error)!.vars)}</p>}
    {!admin && (error || state.error)?.code === "SOURCE_LOCATION_DISABLED" && (
      <Link to={ticketPrefillPath({ department: "TECHNICAL", subject: t("bs.ticketSubject"), deploymentId: deployment.id })} className="nv-btn nv-btn-primary panel-btn-sm mt-3 inline-flex">{t("bs.openTicket")}</Link>
    )}
    {state.error && <button type="button" disabled={state.loading} onClick={() => void state.reload()} className="mt-3 rounded-full border border-panel-border px-4 py-2 text-xs text-fg disabled:opacity-50">{t("common.retry")}</button>}
    {notice && <p role="status" className="mt-3 text-xs text-success">{notice}</p>}
    {!settings && state.loading && <p className="mt-4 text-xs text-panel-muted">{t("auth.pending")}</p>}
    {settings?.buildPack === "dockercompose" && <div className="mt-3 space-y-2 text-sm text-fg">
      <p>Docker Compose · <code className="break-all">{settings.composeFile || "/docker-compose.yml"}</code></p>
      <p className="text-xs leading-relaxed text-panel-muted">{pick({tr:"Servisler, Python/Node.js/PHP sürümleri ve başlangıç komutları depodaki Compose ve Dockerfile dosyalarından uygulanır. Değişiklikleri depoya kaydedip yeniden dağıtın.",en:"Services, Python/Node.js/PHP versions and start commands come from the repository's Compose and Dockerfile files. Commit changes to the repository and redeploy.",de:"Dienste, Laufzeitversionen und Startbefehle stammen aus Compose und Dockerfile im Repository. Änderungen committen und erneut bereitstellen.",fr:"Les services, versions et commandes proviennent des fichiers Compose et Dockerfile du dépôt. Enregistrez les modifications puis redéployez.",zh:"服务、运行时版本和启动命令由仓库中的 Compose 和 Dockerfile 文件决定。提交修改后重新部署。"})}</p>
    </div>}
    {settings && settings.buildPack !== "dockercompose" && <form className="mt-5 space-y-5" onSubmit={event => { event.preventDefault(); void save(false); }}>
      {["nixpacks", "railpack", "dockerfile"].includes(settings.buildPack) && <div className="grid gap-1.5">
        <label className="grid gap-1.5 text-xs text-panel-muted">{t("bs.method")}<select aria-label={t("bs.method")} className={inputClass} disabled={blocked} value={settings.buildPack === "dockerfile" ? "dockerfile" : settings.buildPack}
          onChange={e => { const buildPack = e.target.value; setSettings(settings.isStatic && buildPack === "dockerfile" ? { ...withStaticMode(settings, false), buildPack, nodeVersion: "keep", phpVersion: "keep", pythonVersion: "keep" } : { ...settings, buildPack, ...(buildPack === "dockerfile" ? { nodeVersion: "keep", phpVersion: "keep", pythonVersion: "keep" } : {}) }); }}>
          <option value="railpack">Railpack</option>{settings.buildPack === "nixpacks" && <option value="nixpacks">Nixpacks ({t("bs.methodLegacy")})</option>}<option value="dockerfile">{t("bs.methodDockerfile")}</option>
        </select></label>
        <p className="text-xs leading-relaxed text-panel-muted">{t("bs.methodHint")}</p>
      </div>}
      <div className="grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(11rem,1fr))]">
        <label className="grid gap-1.5 text-xs text-panel-muted">{t("bs.node")}<select aria-label={t("bs.node")} className={inputClass} disabled={blocked || !["nixpacks", "railpack"].includes(settings.buildPack)} value={settings.nodeVersion} onChange={e => setSettings({...settings,nodeVersion:e.target.value})}>
          <option value="auto">{t("bs.auto")}</option><option value="20">Node.js 20</option><option value="22">Node.js 22</option>{settings.nodeVersion === "keep" && <option value="keep">{t("bs.keep")}</option>}
        </select></label>
        <label className="grid gap-1.5 text-xs text-panel-muted">{t("bs.php")}<select aria-label={t("bs.php")} className={inputClass} disabled={blocked || settings.buildPack !== "nixpacks" || settings.isStatic} value={settings.phpVersion} onChange={e => setSettings({...settings,phpVersion:e.target.value})}>
          <option value="auto">{t("bs.auto")}</option>{["8.2","8.3","8.4"].map(value => <option key={value} value={value}>PHP {value}</option>)}{settings.phpVersion === "keep" && <option value="keep">{t("bs.keep")}</option>}
        </select></label>
        <label className="grid gap-1.5 text-xs text-panel-muted">{t("bs.python")}<select aria-label={t("bs.python")} className={inputClass} disabled={blocked || !["nixpacks", "railpack"].includes(settings.buildPack)} value={settings.pythonVersion} onChange={e => setSettings({...settings,pythonVersion:e.target.value})}>
          <option value="auto">{t("bs.auto")}</option>{["3.10","3.11","3.12","3.13"].map(value => <option key={value} value={value}>Python {value}</option>)}{settings.pythonVersion === "keep" && <option value="keep">{t("bs.keep")}</option>}
        </select></label>
      </div>
      <p className="text-xs leading-relaxed text-panel-muted">{t("bs.versionHint")}</p>
      <label className="flex items-center gap-3 text-sm text-fg"><input type="checkbox" checked={settings.isStatic} disabled={blocked || !staticSupported} onChange={e => setSettings(withStaticMode(settings, e.target.checked))} />{t("dp.staticFrontend")}</label>
      <p className="text-xs leading-relaxed text-panel-muted">{t("dp.staticFrontendHint")}</p>
      {!staticSupported && <p role="note" className="text-xs leading-relaxed text-warning">{pick({tr:"Statik site modu yalnız otomatik derlemede (Nixpacks) kullanılabilir. Bu uygulama şu an başka bir yöntemle derleniyor; statik dosyaları Dockerfile’ınızın kendisi sunmalıdır.",en:"Static site mode is only available with automatic builds (Nixpacks). This application is built another way, so your Dockerfile must serve the static files itself.",de:"Der statische Modus ist nur beim automatischen Build (Nixpacks) verfügbar. Diese Anwendung wird anders gebaut; Ihr Dockerfile muss die statischen Dateien selbst ausliefern.",fr:"Le mode site statique n’est disponible qu’avec la compilation automatique (Nixpacks). Cette application est compilée autrement ; votre Dockerfile doit servir lui-même les fichiers statiques.",zh:"静态站点模式仅适用于自动构建（Nixpacks）。此应用使用其他方式构建，需由您的 Dockerfile 自行提供静态文件。"})}</p>}
      {settings.isStatic && <p className="text-xs leading-relaxed text-warning">{t("dp.staticFrontendWarning")}</p>}
      {settings.isStatic && <label className="grid gap-1.5 text-xs text-panel-muted">{t("dp.publishDirectory")}<input aria-label={t("dp.publishDirectory")} required className={`${inputClass} font-mono`} disabled={blocked} value={settings.publishDirectory ?? "/dist"} onChange={e => setSettings({...settings,publishDirectory:e.target.value})} />{(() => { const problem = publishDirectoryProblem(settings.publishDirectory ?? ""); return problem ? <span role="alert" className="text-danger">{t(problem === "root" ? "dp.publishDirectoryRoot" : "err.publishDirectoryInvalid")}</span> : <span>{t("dp.publishDirectoryHint")}</span>; })()}</label>}
      <SourceLocationFields leading={<label className="grid gap-1.5 text-xs text-panel-muted">{t("dp.port")}<input aria-label={t("dp.port")} required type="number" min={1} max={65535} step={1} value={settings.isStatic ? 80 : settings.port} disabled={blocked || settings.isStatic} className={inputClass} onChange={e => setSettings({...settings,port:Number(e.target.value)})} /><span>{t("bs.portHint")}</span></label>} baseDirectory={settings.baseDirectory ?? "/"} onBaseDirectory={value => setSettings({ ...settings, baseDirectory: value })} dockerfileLocation={settings.dockerfileLocation ?? "/Dockerfile"} onDockerfileLocation={value => setSettings({ ...settings, dockerfileLocation: value })} showDockerfile={settings.buildPack === "dockerfile"} disabled={blocked} />
      <details className="rounded-xl border border-panel-border p-3"><summary className="cursor-pointer text-sm text-accent">{t("bs.commands")}</summary><p className="mt-3 text-xs leading-relaxed text-panel-muted">{t("bs.commandHint")}</p><div className="mt-3 space-y-3">{([['installCommand','bs.install'],['buildCommand','bs.build'],['startCommand','bs.start']] as const).map(([key,label]) => <label key={key} className="grid gap-1.5 text-xs text-panel-muted">{t(label)}<input aria-label={t(label)} className={`${inputClass} font-mono`} disabled={blocked} maxLength={2000} value={settings[key]} onChange={e => setSettings({...settings,[key]:e.target.value})} /></label>)}</div></details>
      <div className="flex flex-wrap gap-3"><button type="submit" disabled={blocked} className="rounded-full border border-panel-border px-4 py-2.5 text-xs text-fg disabled:opacity-50">{t("common.save")}</button><button type="button" disabled={blocked} className="nv-btn nv-btn-ghost panel-btn-sm disabled:opacity-50" onClick={() => void save(true)}>{t("bs.redeploy")}</button></div>
    </form>}
  </Card>;
}
