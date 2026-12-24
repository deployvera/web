import { useState, type ReactNode } from "react";
import { usePreferences } from "../../../i18n/context";
import { PreviewCredentials, usePreviewCopy } from "../preview-credentials";
import { UpgradeLink } from "../../upgrade-link";
import { internalMode } from "../../../lib/internal-mode";
import { publishDirectoryProblem } from "../publish-directory";
import { SourceLocationFields } from "../source-location-fields";
import type { NodeVersion, PhpVersion, PythonVersion } from "./detection-defaults";
import { addableEnvNames, appendEnvNames } from "./env-names";
import { Field, inputClass } from "./form-field";
import type { DeploymentForm } from "./use-deployment-form";

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-4">
      <h4 className="text-sm font-medium text-fg">{title}</h4>
      {children}
    </section>
  );
}

function VersionFields({ form }: { form: DeploymentForm }) {
  const { pick } = usePreferences();
  const { values, update } = form;
  const auto = pick({ tr: "Otomatik algıla", en: "Detect automatically", de: "Automatisch erkennen", fr: "Détecter automatiquement", zh: "自动检测" });
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <Field
        label={pick({ tr: "Node.js sürümü", en: "Node.js version", de: "Node.js-Version", fr: "Version Node.js", zh: "Node.js 版本" })}
        hint={pick({ tr: "Otomatik seçim package.json ayarını izler. Belirli bir sürüm gerektiğinde burada sabitleyebilirsin.", en: "Automatic follows package.json. Choose a version only when your project requires one.", de: "Automatisch folgt package.json. Wählen Sie eine Version nur, wenn Ihr Projekt eine benötigt.", fr: "Automatique suit package.json. Choisissez une version seulement lorsque votre projet en a besoin.", zh: "自动模式遵循 package.json；仅在项目需要时固定版本。" })}
      >
        <select aria-label="Node.js" value={values.nodeVersion} onChange={(event) => update({ nodeVersion: event.target.value as NodeVersion })} className={inputClass}>
          <option value="auto">{auto}</option>
          <option value="20">Node.js 20</option>
          <option value="22">Node.js 22</option>
        </select>
      </Field>
      <Field
        label={pick({ tr: "Python sürümü", en: "Python version", de: "Python-Version", fr: "Version Python", zh: "Python 版本" })}
        hint={pick({ tr: "requirements.txt veya pyproject.toml içeren projeler için geçerlidir.", en: "Used for projects with requirements.txt or pyproject.toml.", de: "Für Projekte mit requirements.txt oder pyproject.toml.", fr: "Pour les projets avec requirements.txt ou pyproject.toml.", zh: "适用于包含 requirements.txt 或 pyproject.toml 的项目。" })}
      >
        <select aria-label="Python" value={values.pythonVersion} onChange={(event) => update({ pythonVersion: event.target.value as PythonVersion })} className={inputClass}>
          <option value="auto">{auto}</option>
          {["3.10", "3.11", "3.12", "3.13"].map((version) => <option key={version} value={version}>Python {version}</option>)}
        </select>
      </Field>
      {!values.isStatic && (
        <Field
          label={pick({ tr: "PHP sürümü", en: "PHP version", de: "PHP-Version", fr: "Version PHP", zh: "PHP 版本" })}
          hint={pick({
            tr: "Otomatik seçim composer.json ayarını izler. Sabit sürüm yalnız PHP projelerinde kullanılır; Composer gereksinimleriyle uyumlu olmalıdır.",
            en: "Automatic follows composer.json. A fixed version applies only to PHP projects and must satisfy Composer requirements.",
            de: "Automatisch folgt composer.json. Eine feste Version gilt nur für PHP-Projekte und muss die Composer-Anforderungen erfüllen.",
            fr: "Le mode automatique suit composer.json. Une version fixe concerne uniquement les projets PHP et doit respecter les exigences de Composer.",
            zh: "自动模式遵循 composer.json。固定版本仅适用于 PHP 项目，并且必须满足 Composer 要求。",
          })}
        >
          <select aria-label="PHP" value={values.phpVersion} onChange={(event) => update({ phpVersion: event.target.value as PhpVersion })} className={inputClass}>
            <option value="auto">{auto}</option>
            {["8.2", "8.3", "8.4"].map((version) => <option key={version} value={version}>PHP {version}</option>)}
          </select>
        </Field>
      )}
    </div>
  );
}

function CommandFields({ form }: { form: DeploymentForm }) {
  const { t, pick } = usePreferences();
  const { values, update } = form;
  const fields = [
    ["installCommand", { tr: "Kurulum komutu", en: "Install command", de: "Installationsbefehl", fr: "Commande d’installation", zh: "安装命令" }, "npm ci"],
    ["buildCommand", { tr: "Derleme komutu", en: "Build command", de: "Build-Befehl", fr: "Commande de build", zh: "构建命令" }, "npm run build"],
    ["startCommand", { tr: "Başlatma komutu", en: "Start command", de: "Startbefehl", fr: "Commande de démarrage", zh: "启动命令" }, "npm run start"],
  ] as const;
  return (
    <Group title={t("dw.advCommands")}>
      <p className="text-xs leading-5 text-panel-muted">
        {pick({ tr: "Boş bırakırsanız Railpack proje dosyalarından algılar. Komutları yalnızca otomatik algılama yeterli olmadığında girin.", en: "Leave these empty to let Railpack detect them from project files. Override only when automatic detection is not enough.", de: "Leer lassen, damit Railpack sie aus den Projektdateien erkennt. Nur überschreiben, wenn die automatische Erkennung nicht genügt.", fr: "Laissez vide pour que Railpack les détecte depuis les fichiers du projet. Remplacez-les uniquement si nécessaire.", zh: "留空以让 Railpack 根据项目文件自动检测。仅在自动检测不够时覆盖。" })}
      </p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {fields.map(([key, labels, placeholder]) => (
          <Field key={key} label={pick(labels)} hint={key === "startCommand" ? t("dp.startCommandHint") : undefined}>
            <input value={values[key]} onChange={(event) => update({ [key]: event.target.value })} maxLength={2000} placeholder={placeholder} className={`${inputClass} font-mono`} autoComplete="off" />
          </Field>
        ))}
      </div>
    </Group>
  );
}

/** Offers the variable NAMES found in the repository; adds empty `NAME=` lines only on click and never overwrites typed text. */
function EnvNamesAction({ form }: { form: DeploymentForm }) {
  const { t } = usePreferences();
  const { values, update, defaults } = form;
  const [added, setAdded] = useState(0);
  const names = defaults?.envNames ?? [];
  const addable = addableEnvNames(names, values.initialEnv);
  if (!names.length || (!addable.length && !added)) return null;
  const file = defaults?.envFile;
  const label = file ? t("dw.envAddFromFile", { file, count: addable.length }) : t("dw.envAddFromRepo", { count: addable.length });
  const addNames = () => {
    const result = appendEnvNames(values.initialEnv, names);
    update({ initialEnv: result.text });
    setAdded((count) => count + result.added.length);
  };
  return (
    <div data-testid="env-names-action" className="space-y-2">
      {addable.length > 0 && <button type="button" onClick={addNames} className="nv-btn inline-flex items-center gap-2 text-sm">{label}</button>}
      {added > 0 && <p role="status" className="text-xs text-fg-muted">{t("dw.envAdded", { count: added })}</p>}
      <p className="text-xs leading-5 text-panel-muted">{t("dw.envAddNote")}</p>
    </div>
  );
}

function AccessFields({ form }: { form: DeploymentForm }) {
  const { t, pick } = usePreferences();
  const previewCopy = usePreviewCopy();
  const { values, update, previewInvalid, freeTarget } = form;
  const gitea = form.connections.giteaState.data;
  return (
    <Group title={t("dw.advAccess")}>
      {values.source === "gitea" && gitea?.connected && (
        <div className="rounded-xl border border-panel-border bg-panel-subtle p-4">
        <label className="flex cursor-pointer items-start gap-3 text-sm text-fg">
          <input type="checkbox" checked={values.autoDeploy} disabled={freeTarget || !gitea.autoDeployAvailable} onChange={(event) => update({ autoDeploy: event.target.checked })} className="mt-0.5 h-4 w-4 rounded border-panel-border" />
          <span>
            <span className="font-medium">{pick({ tr: "Push ile otomatik dağıtım", en: "Deploy automatically on push", de: "Bei Push automatisch bereitstellen", fr: "Déployer automatiquement à chaque push", zh: "推送时自动部署" })}</span>
            <span className="mt-1 block text-xs leading-relaxed text-panel-muted">
              {!internalMode && freeTarget
                ? t("err.autoDeployFree")
                : gitea.autoDeployAvailable
                ? pick({ tr: "Varsayılan açık. Bu depoya imzalı, yalnız push olayını dinleyen DeployVera webhook’u eklenir. Gitea hesabınızda depo yöneticisi yetkisi gerekir; Gitea sunucu ayarları değiştirilmez.", en: "On by default. DeployVera adds a signed, push-only webhook to this repository. Your Gitea account needs repository admin access; server settings are not changed.", de: "Standardmäßig aktiviert. DeployVera fügt diesem Repository einen signierten Push-Webhook hinzu. Ihr Gitea-Konto benötigt Adminrechte für das Repository; Servereinstellungen bleiben unverändert.", fr: "Activé par défaut. DeployVera ajoute à ce dépôt un webhook signé limité aux pushs. Votre compte Gitea doit disposer des droits administrateur sur le dépôt ; les réglages du serveur restent inchangés.", zh: "默认开启。DeployVera 会为此仓库添加仅用于 push 的签名 webhook。您的 Gitea 帐户需要仓库管理员权限；不会更改服务器设置。" })
                : pick({ tr: "Sunucu webhook adresi veya imza anahtarı henüz yapılandırılmamış; otomatik dağıtım kullanılamıyor.", en: "The server webhook URL or signing secret is not configured yet, so automatic deploy is unavailable.", de: "Webhook-URL oder Signaturschlüssel ist auf dem Server noch nicht eingerichtet.", fr: "L’URL webhook ou la clé de signature n’est pas encore configurée sur le serveur.", zh: "服务器尚未配置 webhook 地址或签名密钥，暂时无法自动部署。" })}
            </span>
          </span>
        </label>
        {freeTarget && <UpgradeLink className="mt-2 inline-flex pl-7 text-xs font-medium text-brand hover:underline">{t("dp.domainCard.upgrade")} →</UpgradeLink>}
        </div>
      )}
      {values.exposure === "PUBLIC" && values.buildPack !== "dockercompose" && (
        <section aria-label={previewCopy.initial} className="space-y-4 rounded-xl border border-panel-border p-4 sm:p-5">
          <label className="flex cursor-pointer items-start gap-3 text-sm text-fg">
            <input type="checkbox" checked={values.previewEnabled} disabled={freeTarget} onChange={(event) => update({ previewEnabled: event.target.checked })} className="mt-1" />
            {previewCopy.initial}
          </label>
          <p className="text-xs leading-relaxed text-panel-muted">{freeTarget ? t("err.previewAuthFree") : previewCopy.initialHint}</p>
          {freeTarget && <UpgradeLink className="inline-flex text-xs font-medium text-brand hover:underline">{t("dp.domainCard.upgrade")} →</UpgradeLink>}
          {values.previewEnabled && <PreviewCredentials username={values.previewUsername} password={values.previewPassword} onUsername={(previewUsername) => update({ previewUsername })} onPassword={(previewPassword) => update({ previewPassword })} />}
          {previewInvalid && <p role="alert" className="text-sm text-warning">{previewCopy.invalid}</p>}
        </section>
      )}
      <Field
        label={pick({ tr: "Başlangıç ortam değişkenleri (.env)", en: "Initial environment variables (.env)", de: "Anfängliche Umgebungsvariablen (.env)", fr: "Variables d’environnement initiales (.env)", zh: "初始环境变量 (.env)" })}
        hint={pick({ tr: "İsteğe bağlı. KEY=value biçiminde yazın; ilk derlemeden önce kaydedilir. VITE_ ve NEXT_PUBLIC_ gibi önekli değerler tarayıcıya açık olabilir. Bu alan tarayıcıya kaydedilmez.", en: "Optional. Enter KEY=value pairs; saved before the first build. Prefixes such as VITE_ and NEXT_PUBLIC_ may expose values to the browser. This field is not stored in your browser.", de: "Optional: KEY=value, vor dem ersten Build gespeichert. Öffentliche Präfixe können Werte im Browser sichtbar machen.", fr: "Facultatif : KEY=value, enregistré avant le premier build. Les préfixes publics peuvent exposer les valeurs au navigateur.", zh: "可选。输入 KEY=value，首次构建前保存。公开前缀可能将值暴露给浏览器。" })}
      >
        <textarea value={values.initialEnv} onChange={(event) => update({ initialEnv: event.target.value })} rows={6} maxLength={65536} autoComplete="off" spellCheck={false} placeholder={"DATABASE_URL=\nAPI_KEY="} className={`${inputClass} font-mono`} />
      </Field>
      <EnvNamesAction form={form} />
    </Group>
  );
}

/** Everything beyond name, port and access: closed by default, opened automatically when it holds a validation problem. */
export function AdvancedSettings({ form }: { form: DeploymentForm }) {
  const { t, pick } = usePreferences();
  const { values, update, advancedOpen, setAdvancedOpen } = form;
  const nixpacks = values.buildPack === "nixpacks";
  const compose = values.buildPack === "dockercompose";
  const publishProblem = publishDirectoryProblem(values.publishDirectory, { allowRoot: values.source === "public" });
  return (
    <details data-testid="advanced-settings" open={advancedOpen} onToggle={(event) => setAdvancedOpen(event.currentTarget.open)} className="rounded-xl border border-panel-border">
      <summary className="cursor-pointer rounded-xl px-4 py-3 text-sm font-medium text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
        <span>{t("dw.advancedTitle")}</span>
        <span className="mt-0.5 block text-xs font-normal text-panel-muted">{t("dw.advancedLead")}</span>
      </summary>
      <div className="space-y-8 border-t border-panel-border p-4 sm:p-5">
        {nixpacks && <Group title={t("dw.advVersions")}><VersionFields form={form} /></Group>}
        {nixpacks && !values.isStatic && <CommandFields form={form} />}
        {nixpacks && (
          <p className="rounded-lg border border-panel-border bg-panel-subtle px-3 py-2 text-xs leading-5 text-panel-muted">
            {pick({
              tr: "Laravel için uygulama kökünü /app/public olarak ayarlayın ve APP_KEY ekleyin. Dockerfile kullanıyorsanız PHP sürümünü Dockerfile belirler.",
              en: "For Laravel, set the app root to /app/public and add APP_KEY. When using a Dockerfile, it determines the PHP version.",
              de: "Setzen Sie für Laravel das App-Stammverzeichnis auf /app/public und fügen Sie APP_KEY hinzu. Bei einem Dockerfile legt dieses die PHP-Version fest.",
              fr: "Pour Laravel, définissez la racine sur /app/public et ajoutez APP_KEY. Avec un Dockerfile, celui-ci détermine la version de PHP.",
              zh: "Laravel 的应用根目录应为 /app/public，并需添加 APP_KEY。使用 Dockerfile 时，由其决定 PHP 版本。",
            })}
          </p>
        )}
        {nixpacks && values.isStatic && (
          <Group title={t("dw.advPublish")}>
            <Field
              label={t("dp.publishDirectory")}
              hint={t("dp.publishDirectoryHint")}
              error={publishProblem === "root" ? t("dp.publishDirectoryRoot") : publishProblem === "invalid" ? t("err.publishDirectoryInvalid") : undefined}
            >
              <input value={values.publishDirectory} onChange={(event) => update({ publishDirectory: event.target.value })} placeholder="/dist" className={`${inputClass} font-mono`} autoComplete="off" />
            </Field>
          </Group>
        )}
        {!compose && <Group title={t("dw.advLocation")}>
          <SourceLocationFields baseDirectory={values.baseDirectory} onBaseDirectory={(baseDirectory) => update({ baseDirectory })} dockerfileLocation={values.dockerfileLocation} onDockerfileLocation={(dockerfileLocation) => update({ dockerfileLocation })} showDockerfile={values.buildPack === "dockerfile"} />
        </Group>}
        <AccessFields form={form} />
      </div>
    </details>
  );
}
