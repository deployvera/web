import { internalMode } from "../../../lib/internal-mode";
import { usePreferences } from "../../../i18n/context";
import type { DeploymentForm } from "./use-deployment-form";

/**
 * Start-command note from the repository inspection. A missing or development start no longer asks the user
 * anything: the API picks a production command at build time and reports it ("Ne yaptık"). The plain-HTML
 * guidance for repositories without a package.json stays. Shown for the automatic method only.
 */
export function StartupNotes({ form }: { form: DeploymentForm }) {
  const { pick, lang } = usePreferences();
  const inspection = form.inspection;
  if (!inspection || !["nixpacks", "railpack"].includes(form.values.buildPack) || form.values.isStatic) return null;
  const { warning, startScript, suggestedStartCommand } = inspection;

  // Başlatma komutu artık derlemede otomatik seçilir (API build-preflight.js): soru/düğme yerine bilgi satırı.
  let body: React.ReactNode = null;
  let tone = "border-panel-border bg-panel-subtle";
  if (warning === "missing_start" || warning === "development_only" || warning === "development_start") {
    body = (
      <p>{pick({
        tr: `${warning === "development_start" && startScript ? `scripts.start bir geliştirme komutu (${startScript}). ` : "package.json içinde scripts.start yok. "}Sorun değil: derlemede üretim için uygun başlatma komutunu (ör. next start, node server.js, npm run start:prod) otomatik seçeceğiz ve proje sayfasında "Ne yaptık" altında göstereceğiz. Kendi komutunuzu kullanmak isterseniz Gelişmiş ayarlardan girin; girdiğiniz komutu değiştirmeyiz.`,
        en: `${warning === "development_start" && startScript ? `scripts.start is a development command (${startScript}). ` : "package.json has no scripts.start. "}That's fine: during the build we pick a production start command automatically (for example next start, node server.js, npm run start:prod) and show it under "What we did" on the project page. To use your own command, set it in Advanced settings; we never change a command you set.`,
        de: `${warning === "development_start" && startScript ? `scripts.start ist ein Entwicklungsbefehl (${startScript}). ` : "package.json hat kein scripts.start. "}Kein Problem: Beim Build wählen wir automatisch einen passenden Produktions-Startbefehl (z. B. next start, node server.js, npm run start:prod) und zeigen ihn auf der Projektseite unter „Was wir getan haben“. Einen eigenen Befehl können Sie in den erweiterten Einstellungen festlegen; den ändern wir nie.`,
        fr: `${warning === "development_start" && startScript ? `scripts.start est une commande de développement (${startScript}). ` : "package.json n’a pas de scripts.start. "}Pas de souci : pendant le build, nous choisissons automatiquement une commande de démarrage de production (par ex. next start, node server.js, npm run start:prod) et l’affichons sur la page du projet sous « Ce que nous avons fait ». Pour utiliser votre propre commande, saisissez-la dans les paramètres avancés ; nous ne la modifions jamais.`,
        zh: `${warning === "development_start" && startScript ? `scripts.start 是开发命令（${startScript}）。` : "package.json 中没有 scripts.start。"}没关系：构建时我们会自动选择合适的生产启动命令（例如 next start、node server.js、npm run start:prod），并在项目页面的“我们做了什么”中显示。如需使用自己的命令，请在高级设置中填写；我们不会更改您设置的命令。`,
      })}</p>
    );
  } else if (suggestedStartCommand) {
    body = <p>{pick({ tr: `scripts.start bulundu (${startScript}); uygulama bununla başlatılacak.`, en: `Found scripts.start (${startScript}); the app will start with it.`, de: `scripts.start gefunden (${startScript}); die App startet damit.`, fr: `scripts.start trouvé (${startScript}) ; l’application démarrera avec.`, zh: `已找到 scripts.start（${startScript}）；应用将用它启动。` })}</p>;
  } else if (warning === "manifest_missing") {
    tone = "border-warning/30 bg-warning/5";
    body = (
      <>
        <p>{pick({ tr: "package.json bulunamadı. Python, PHP veya Docker projesi olabilir; doğru çalışma komutunu Gelişmiş ayarlardaki alana girin.", en: "No package.json was found. This may be a Python, PHP, or Docker project; enter its correct run command in Advanced settings.", de: "Kein package.json gefunden. Dies kann ein Python-, PHP- oder Docker-Projekt sein; geben Sie in den erweiterten Einstellungen den passenden Startbefehl ein.", fr: "Aucun package.json trouvé. Il peut s’agir d’un projet Python, PHP ou Docker ; saisissez la commande adaptée dans les paramètres avancés.", zh: "未找到 package.json。项目可能使用 Python、PHP 或 Docker；请在高级设置中填写对应启动命令。" })}</p>
        <p className="mt-1">{pick({ tr: "Yalnız index.html içeren, derleme adımı olmayan bir HTML sitesi mi? HTML, CSS ve görsel dosyalarını /public klasörüne taşıyın, yöntem olarak statik siteyi seçin ve yayın klasörüne /public yazın. Depo kökü (/) güvenlik nedeniyle yayınlanamaz; nginx imajı kullanan bir Dockerfile da seçebilirsiniz.", en: "Is this a plain HTML site with just index.html and no build step? Move your HTML, CSS and image files into /public, choose the static site method and set the publish directory to /public. The repository root (/) cannot be published for security reasons; a Dockerfile based on the nginx image also works.", de: "Eine reine HTML-Website mit index.html ohne Build-Schritt? Verschieben Sie HTML-, CSS- und Bilddateien nach /public, wählen Sie die Methode statische Website und tragen Sie /public als Ausgabeverzeichnis ein. Das Repository-Stammverzeichnis (/) kann aus Sicherheitsgründen nicht veröffentlicht werden; alternativ funktioniert ein Dockerfile auf Basis des nginx-Images.", fr: "Un site HTML simple avec seulement index.html et sans étape de build ? Déplacez vos fichiers HTML, CSS et images dans /public, choisissez la méthode site statique et indiquez /public comme répertoire de publication. La racine du dépôt (/) ne peut pas être publiée pour des raisons de sécurité ; un Dockerfile basé sur l’image nginx fonctionne aussi.", zh: "这是只有 index.html、没有构建步骤的纯 HTML 网站吗？请将 HTML、CSS 和图片文件移到 /public，选择静态网站方式，并将发布目录设为 /public。出于安全原因不能发布仓库根目录（/）；也可以使用基于 nginx 镜像的 Dockerfile。" })}</p>
        {!internalMode && <a href={`/docs/${lang === "tr" ? "tr" : "en"}/static-html`} target="_blank" rel="noreferrer" className="mt-1 inline-block text-accent underline-offset-2 hover:underline">{pick({ tr: "Düz HTML sitesi rehberi", en: "Plain HTML site guide", de: "Anleitung für reine HTML-Websites (Englisch)", fr: "Guide pour site HTML simple (en anglais)", zh: "纯 HTML 网站指南（英文）" })}</a>}
      </>
    );
  }
  if (!body) return null;
  return <div role="note" data-testid="startup-notes" className={`rounded-xl border p-4 text-xs leading-relaxed text-panel-muted ${tone}`}>{body}</div>;
}
