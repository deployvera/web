import { internalMode } from "../../../lib/internal-mode";
import { usePreferences } from "../../../i18n/context";
import type { DeploymentForm } from "./use-deployment-form";

/**
 */
export function StartupNotes({ form }: { form: DeploymentForm }) {
  const { pick, lang } = usePreferences();
  const inspection = form.inspection;
  const { warning, startScript, suggestedStartCommand } = inspection;

  let body: React.ReactNode = null;
    body = (
    );
  } else if (suggestedStartCommand) {
  } else if (warning === "manifest_missing") {
    body = (
      <>
        <p>{pick({ tr: "package.json bulunamadı. Python, PHP veya Docker projesi olabilir; doğru çalışma komutunu Gelişmiş ayarlardaki alana girin.", en: "No package.json was found. This may be a Python, PHP, or Docker project; enter its correct run command in Advanced settings.", de: "Kein package.json gefunden. Dies kann ein Python-, PHP- oder Docker-Projekt sein; geben Sie in den erweiterten Einstellungen den passenden Startbefehl ein.", fr: "Aucun package.json trouvé. Il peut s’agir d’un projet Python, PHP ou Docker ; saisissez la commande adaptée dans les paramètres avancés.", zh: "未找到 package.json。项目可能使用 Python、PHP 或 Docker；请在高级设置中填写对应启动命令。" })}</p>
        <p className="mt-1">{pick({ tr: "Yalnız index.html içeren, derleme adımı olmayan bir HTML sitesi mi? HTML, CSS ve görsel dosyalarını /public klasörüne taşıyın, yöntem olarak statik siteyi seçin ve yayın klasörüne /public yazın. Depo kökü (/) güvenlik nedeniyle yayınlanamaz; nginx imajı kullanan bir Dockerfile da seçebilirsiniz.", en: "Is this a plain HTML site with just index.html and no build step? Move your HTML, CSS and image files into /public, choose the static site method and set the publish directory to /public. The repository root (/) cannot be published for security reasons; a Dockerfile based on the nginx image also works.", de: "Eine reine HTML-Website mit index.html ohne Build-Schritt? Verschieben Sie HTML-, CSS- und Bilddateien nach /public, wählen Sie die Methode statische Website und tragen Sie /public als Ausgabeverzeichnis ein. Das Repository-Stammverzeichnis (/) kann aus Sicherheitsgründen nicht veröffentlicht werden; alternativ funktioniert ein Dockerfile auf Basis des nginx-Images.", fr: "Un site HTML simple avec seulement index.html et sans étape de build ? Déplacez vos fichiers HTML, CSS et images dans /public, choisissez la méthode site statique et indiquez /public comme répertoire de publication. La racine du dépôt (/) ne peut pas être publiée pour des raisons de sécurité ; un Dockerfile basé sur l’image nginx fonctionne aussi.", zh: "这是只有 index.html、没有构建步骤的纯 HTML 网站吗？请将 HTML、CSS 和图片文件移到 /public，选择静态网站方式，并将发布目录设为 /public。出于安全原因不能发布仓库根目录（/）；也可以使用基于 nginx 镜像的 Dockerfile。" })}</p>
        {!internalMode && <a href={`/docs/${lang === "tr" ? "tr" : "en"}/static-html`} target="_blank" rel="noreferrer" className="mt-1 inline-block text-accent underline-offset-2 hover:underline">{pick({ tr: "Düz HTML sitesi rehberi", en: "Plain HTML site guide", de: "Anleitung für reine HTML-Websites (Englisch)", fr: "Guide pour site HTML simple (en anglais)", zh: "纯 HTML 网站指南（英文）" })}</a>}
      </>
    );
  }
  if (!body) return null;
}
