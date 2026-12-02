import { brandText } from "../../lib/brand";
import { internalMode } from "../../lib/internal-mode";
import { Link } from "react-router";
import { Check, ArrowRight } from "lucide-react";
import type { ApiService, ApiDeployment } from "../../api/client";
import { usePreferences } from "../../i18n/context";
import { Card } from "../ui";
/** Dahili kurulumda paket/plan kavramı yoktur; ilk adım proje oluşturmaktır. */
const INTERNAL_FIRST_STEP: Record<string, string> = {
  tr: "Projeni oluştur",
  en: "Create your project",
  de: "Projekt erstellen",
  fr: "Créer votre projet",
  zh: "创建项目",
};
  tr: {
    lead: "Bir sonraki adımı buradan takip edebilirsin.",
    steps: ["Paketini etkinleştir", "Uygulamanı ekle", "İlk dağıtımını izle"],
    next: "Sıradaki adım",
  },
  en: {
    lead: "Follow your next step here.",
    steps: [
      "Activate a plan",
      "Add your application",
      "Follow the first deployment",
    ],
    next: "Next step",
  },
  de: {
    lead: "Hier findest du den nächsten Schritt.",
    steps: [
      "Tarif aktivieren",
      "Anwendung hinzufügen",
      "Erstes Deployment verfolgen",
    ],
    next: "Nächster Schritt",
  },
  fr: {
    lead: "Retrouvez ici votre prochaine étape.",
    steps: [
      "Activer un forfait",
      "Ajouter une application",
      "Suivre le premier déploiement",
    ],
    next: "Prochaine étape",
  },
  zh: {
    lead: "在这里找到下一步。",
    steps: ["启用套餐", "添加应用", "跟踪首次部署"],
    next: "下一步",
  },
};
export default function GettingStarted({
  services,
  deployments,
}: {
  services: ApiService[];
  deployments: ApiDeployment[];
}) {
  const c = internalMode
    ? { ...base, steps: [INTERNAL_FIRST_STEP[lang] ?? INTERNAL_FIRST_STEP.en, base.steps[1], base.steps[2]] }
    : base;
  if (deployments.some((d) => d.status === "LIVE")) return null;
  return (
    <Card className="getting-started p-5 sm:p-6">
      <details open>
        <summary className="flex cursor-pointer list-none items-center gap-3">
          {!internalMode && <img src={sculpture} alt="" width="72" height="48" loading="lazy" className="vera-portrait h-12 w-18 shrink-0 object-contain"/>}
          <span>
            <strong className="block text-sm font-semibold text-fg">
              {brandText(c.title)}
            </strong>
            <span className="mt-1 block text-xs text-panel-muted">
              {brandText(c.lead)}
            </span>
          </span>
        </summary>
        <ol className="mt-5 grid gap-2 sm:grid-cols-3">
          {c.steps.map((raw, i) => (
            <li
              key={raw}
              className={i === step ? "is-next" : i < step ? "is-done" : ""}
            >
              <Link
                to={paths[i]}
                className="flex items-center gap-3 rounded-xl border border-panel-border px-4 py-3 text-sm"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-panel-border text-xs">
                  {i < step ? <Check size={13} /> : i + 1}
                </span>
                <span className="min-w-0 flex-1">
                  {i === step && (
                    <span className="mb-1 block text-[11px] text-accent">
                      {c.next}
                    </span>
                  )}
                  {brandText(raw)}
                </span>
                {i === step && <ArrowRight size={15} />}
              </Link>
            </li>
          ))}
        </ol>
      </details>
    </Card>
  );
}
