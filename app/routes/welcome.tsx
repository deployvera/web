import { Link } from "react-router";
import { ArrowRight, CheckCircle2, Rocket, Server } from "lucide-react";
import { usePreferences } from "../i18n/context";

export default function WelcomePage() {
  const { pick } = usePreferences();

  return (
    <main className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-6 py-20 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-full border border-success/30 bg-success/10">
        <CheckCircle2 size={32} className="text-success" />
      </span>
      <h1 className="mt-6 text-3xl font-semibold tracking-[-0.03em] text-fg sm:text-4xl">
        {pick({
          tr: "Ödemeniz alındı, hoş geldiniz",
          en: "Welcome to DeployVera",
          de: "Willkommen bei DeployVera",
          fr: "Bienvenue sur DeployVera",
          zh: "欢迎使用 DeployVera",
        })}
      </h1>
      <p className="mt-4 text-sm leading-relaxed text-panel-muted sm:text-base">
        {pick({
          tr: "Aboneliğiniz işleniyor ve hizmetiniz saniyeler içinde etkinleşir. Hemen ilk uygulamanızı yayına alabilirsiniz.",
          en: "Your subscription is being activated. You can inspect your services or deploy your first application right away.",
          de: "Ihr Abonnement wird aktiviert. Sie können sofort Ihren Dienst prüfen oder Ihre erste App bereitstellen.",
          fr: "Votre abonnement est en cours d'activation. Vous pouvez consulter vos services ou déployer dès maintenant.",
          zh: "您的订阅正在激活中，现在即可查看服务或部署首个应用。",
        })}
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link to="/clientarea/deployments/new" className="nv-btn nv-btn-primary inline-flex items-center gap-2">
          <Rocket size={15} />
          {pick({ tr: "Proje yayınla", en: "Deploy an app", de: "App bereitstellen", fr: "Déployer une app", zh: "部署应用" })}
          <ArrowRight size={15} />
        </Link>
        <Link to="/clientarea/services" className="nv-btn nv-btn-ghost inline-flex items-center gap-2">
          <Server size={15} />
          {pick({ tr: "Hizmetlerime git", en: "View services", de: "Dienste ansehen", fr: "Voir les services", zh: "查看我的服务" })}
        </Link>
      </div>
    </main>
  );
}
