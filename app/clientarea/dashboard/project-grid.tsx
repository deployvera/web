import { Link } from "react-router";
import { Plus } from "lucide-react";
import type { ApiDeployment } from "../../api/client";
import { usePreferences } from "../../i18n/context";
import { DeployStatus } from "../deployments/status";
import { AppTemplatesPanel } from "../app-templates-panel";

const copy = {
  projects: { tr: "Projelerin", en: "Your projects", de: "Deine Projekte", fr: "Vos projets", zh: "你的项目" },
  newProject: { tr: "Yeni proje", en: "New project", de: "Neues Projekt", fr: "Nouveau projet", zh: "新项目" },
  apps: { tr: "Hazır uygulamalar", en: "Ready-made apps", de: "Fertige Apps", fr: "Applications prêtes", zh: "现成应用" },
  all: { tr: "Tüm projeler", en: "All projects", de: "Alle Projekte", fr: "Tous les projets", zh: "全部项目" },
  projectsLead: { tr: "Yayındaki uygulamaların. Birine tıklayarak günlüklere, ayarlara ve yeniden dağıtıma ulaşırsın.", en: "Your live apps. Open one for logs, settings and redeploys.", de: "Deine laufenden Apps. Öffne eine für Logs, Einstellungen und neue Deployments.", fr: "Vos applications en ligne. Ouvrez-en une pour les journaux, les réglages et les redéploiements.", zh: "你的在线应用。点击任一应用即可查看日志、设置并重新部署。" },
  newProjectLead: { tr: "GitHub deposundan birkaç adımda yayına al.", en: "Deploy from a GitHub repository in a few steps.", de: "Aus einem GitHub-Repository in wenigen Schritten live bringen.", fr: "Déployez depuis un dépôt GitHub en quelques étapes.", zh: "几步即可从 GitHub 仓库部署上线。" },
  open: { tr: "Aç", en: "Open", de: "Öffnen", fr: "Ouvrir", zh: "打开" },
  appsLead: { tr: "Depo bağlamadan tek tıkla kurulan uygulamalar.", en: "Apps that install in one click, no repository needed.", de: "Apps mit Ein-Klick-Installation, ohne Repository.", fr: "Applications installables en un clic, sans dépôt.", zh: "无需仓库、一键安装的应用。" },
  details: { tr: "Tüm ayrıntılar", en: "All details", de: "Alle Details", fr: "Tous les détails", zh: "全部详情" },
};

/** Ana ekranın iki sade bölümü: projeler ve hazır uygulamalar. */
export function ProjectGrid({ deployments }: { deployments: ApiDeployment[] }) {
  const { pick } = usePreferences();
  return (
    <>
      <section data-tour="deployments" aria-labelledby="dash-projects">
        <h2 id="dash-projects" className="text-xl font-semibold tracking-[-0.025em] text-fg">{pick(copy.projects)}</h2>
        <p className="mb-4 mt-1 text-sm text-panel-muted">{pick(copy.projectsLead)}</p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {deployments.slice(0, 5).map((item) => (
            <Link key={item.id} to={`/clientarea/deployments/${item.id}`} className="panel-glass-card block min-w-0 p-5">
              <div className="flex items-start justify-between gap-3">
                <h3 className="min-w-0 flex-1 truncate text-base font-medium text-fg">{item.name}</h3>
                <DeployStatus status={item.status} lastError={item.last_error} compact />
              </div>
              {item.status === "FAILED" && item.last_error && <p className="mt-3 line-clamp-2 text-xs text-danger">{item.last_error}</p>}
              {item.domain && <p className="mt-3 truncate font-mono text-xs text-panel-muted">{item.domain.replace(/^https?:\/\//, "")}</p>}
              <p className="mt-4 text-sm font-medium text-accent">{pick(copy.open)} →</p>
            </Link>
          ))}
          <Link to="/clientarea/deployments/new" className="flex min-h-24 items-center justify-center gap-2 rounded-[1.25rem] border border-dashed border-panel-border text-sm text-panel-muted transition-colors hover:border-accent/50 hover:text-fg">
            <span className="flex flex-col items-center gap-1 px-4 text-center"><span className="inline-flex items-center gap-2 text-base font-medium"><Plus size={16} aria-hidden="true" />{pick(copy.newProject)}</span><span className="text-sm font-normal text-panel-muted">{pick(copy.newProjectLead)}</span></span>
          </Link>
        </div>
        {deployments.length > 5 && <Link to="/clientarea/deployments" className="mt-4 inline-block text-sm text-panel-muted transition-colors hover:text-fg">{pick(copy.all)} ({deployments.length}) →</Link>}
      </section>
      <section aria-labelledby="dash-apps">
        <h2 id="dash-apps" className="text-xl font-semibold tracking-[-0.025em] text-fg">{pick(copy.apps)}</h2>
        <p className="mb-4 mt-1 text-sm text-panel-muted">{pick(copy.appsLead)}</p>
        <AppTemplatesPanel compact />
      </section>
    </>
  );
}

export const detailsLabel = copy.details;
