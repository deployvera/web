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
  details: { tr: "Tüm ayrıntılar", en: "All details", de: "Alle Details", fr: "Tous les détails", zh: "全部详情" },
};

/** Ana ekranın iki sade bölümü: projeler ve hazır uygulamalar. */
export function ProjectGrid({ deployments }: { deployments: ApiDeployment[] }) {
  const { pick } = usePreferences();
  return (
    <>
      <section data-tour="deployments" aria-labelledby="dash-projects">
          {deployments.slice(0, 5).map((item) => (
              <div className="flex items-start justify-between gap-3">
                <h3 className="min-w-0 flex-1 truncate text-base font-medium text-fg">{item.name}</h3>
                <DeployStatus status={item.status} lastError={item.last_error} compact />
              </div>
              {item.status === "FAILED" && item.last_error && <p className="mt-3 line-clamp-2 text-xs text-danger">{item.last_error}</p>}
              {item.domain && <p className="mt-3 truncate font-mono text-xs text-panel-muted">{item.domain.replace(/^https?:\/\//, "")}</p>}
            </Link>
          ))}
          <Link to="/clientarea/deployments/new" className="flex min-h-24 items-center justify-center gap-2 rounded-[1.25rem] border border-dashed border-panel-border text-sm text-panel-muted transition-colors hover:border-accent/50 hover:text-fg">
          </Link>
        </div>
        {deployments.length > 5 && <Link to="/clientarea/deployments" className="mt-4 inline-block text-sm text-panel-muted transition-colors hover:text-fg">{pick(copy.all)} ({deployments.length}) →</Link>}
      </section>
      <section aria-labelledby="dash-apps">
        <AppTemplatesPanel compact />
      </section>
    </>
  );
}

export const detailsLabel = copy.details;
