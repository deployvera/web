import { brandText } from "../../lib/brand";
import { internalMode } from "../../lib/internal-mode";
import { Link } from "react-router";
import { Check, ArrowRight } from "lucide-react";
import type { ApiService, ApiDeployment } from "../../api/client";
import { usePreferences } from "../../i18n/context";
import sculpture from "../../assets/glass-sculpture-480.webp?url";
import { Card } from "../ui";
/** Dahili kurulumda paket/plan kavramı yoktur; ilk adım proje oluşturmaktır. */
const INTERNAL_FIRST_STEP: Record<string, string> = {
  tr: "Projeni oluştur",
  en: "Create your project",
  de: "Projekt erstellen",
  fr: "Créer votre projet",
  zh: "创建项目",
};
import { ticketPrefillPath } from "../support/ticket-prefill";
import { ORDER_PATH, gettingStartedState } from "./getting-started-state";
import { SampleAppCard } from "../sample-app-card";
import { isDeployable } from "../deployments/new/use-deployment-form";
import { APP_TEMPLATES, APP_TEMPLATE_COPY, APP_TEMPLATES_ORDER_PATH } from "../../data/app-templates";
export const gettingStartedCopy = {
  tr: {
    title: "İlk adımlar",
    lead: "Bir sonraki adımı buradan takip edebilirsin.",
    steps: ["Paketini etkinleştir", "Uygulamanı ekle", "İlk dağıtımını izle"],
    next: "Sıradaki adım",
    help: "İlk dağıtımı seninle birlikte yapalım mı?",
    helpCta: "Yardım iste",
    helpSubject: "İlk dağıtımı birlikte yapalım",
  },
  en: {
    title: "First steps",
    lead: "Follow your next step here.",
    steps: [
      "Activate a plan",
      "Add your application",
      "Follow the first deployment",
    ],
    next: "Next step",
    help: "Want us to do the first deployment with you?",
    helpCta: "Ask for help",
    helpSubject: "First deployment together",
  },
  de: {
    title: "Erste Schritte",
    lead: "Hier findest du den nächsten Schritt.",
    steps: [
      "Tarif aktivieren",
      "Anwendung hinzufügen",
      "Erstes Deployment verfolgen",
    ],
    next: "Nächster Schritt",
    help: "Sollen wir das erste Deployment gemeinsam mit Ihnen machen?",
    helpCta: "Hilfe anfragen",
    helpSubject: "Erstes Deployment gemeinsam",
  },
  fr: {
    title: "Premiers pas",
    lead: "Retrouvez ici votre prochaine étape.",
    steps: [
      "Activer un forfait",
      "Ajouter une application",
      "Suivre le premier déploiement",
    ],
    next: "Prochaine étape",
    help: "On fait le premier déploiement avec vous ?",
    helpCta: "Demander de l’aide",
    helpSubject: "Premier déploiement ensemble",
  },
  zh: {
    title: "开始使用",
    lead: "在这里找到下一步。",
    steps: ["启用套餐", "添加应用", "跟踪首次部署"],
    next: "下一步",
    help: "需要我们陪您完成首次部署吗？",
    helpCta: "请求协助",
    helpSubject: "一起完成首次部署",
  },
};
export default function GettingStarted({
  services,
  deployments,
}: {
  services: ApiService[];
  deployments: ApiDeployment[];
}) {
  const { lang, pick } = usePreferences();
  const base = gettingStartedCopy[lang];
  const c = internalMode
    ? { ...base, steps: [INTERNAL_FIRST_STEP[lang] ?? INTERNAL_FIRST_STEP.en, base.steps[1], base.steps[2]] }
    : base;
  if (deployments.some((d) => d.status === "LIVE")) return null;
  const state = gettingStartedState(services, deployments);
  // Dahili kurulumda deneme/paket yoktur: sipariş sayfası kategorisiz açılır, ilk kurulum teklifi gösterilmez.
  const { step } = state;
  const paths = internalMode ? state.paths.map((path) => (path === ORDER_PATH ? "/clientarea/order" : path)) : state.paths;
  const sampleTarget = step === 1 && !internalMode ? services.find(isDeployable) : undefined;
  const offersFirstSetup = state.offersFirstSetup && !internalMode;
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
        {sampleTarget && <div className="mt-3"><SampleAppCard serviceId={sampleTarget.id} /></div>}
        {offersFirstSetup && (
          <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-panel-muted">
            <span>{c.help}</span>
            <Link
              to={ticketPrefillPath({ department: "TECHNICAL", subject: c.helpSubject })}
              className="nv-btn nv-btn-ghost panel-btn-sm"
            >
              {c.helpCta}
            </Link>
          </p>
        )}
        <Link
          to={APP_TEMPLATES_ORDER_PATH}
          className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-dashed border-panel-border px-4 py-3 text-sm text-fg"
        >
          <span>
            <strong className="block font-medium">{pick(APP_TEMPLATE_COPY.startFromTemplate)}</strong>
            <span className="text-xs text-panel-muted">{APP_TEMPLATES.filter((item) => item.available).map((item) => item.name).join(" · ")}</span>
          </span>
          <ArrowRight size={15} />
        </Link>
      </details>
    </Card>
  );
}
