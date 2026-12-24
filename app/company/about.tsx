import { ArrowRight, Compass, GitBranch, Rocket } from "lucide-react";
import { Link } from "react-router";
import type { Route } from "./+types/about";
import PageShell from "../components/page-shell";
import { usePreferences } from "../i18n/context";
import { canonicalTag, ogTags, langFromMatches } from "../i18n/meta";

const META_TITLE: Record<keyof typeof copy, string> = { tr: "Docker Hosting Platformumuz Hakkında", en: "About Our Docker Hosting Platform", de: "Über unsere Docker-Hosting-Plattform", fr: "À propos de notre hébergement Docker", zh: "关于我们的 Docker 托管平台" };

export function meta({ matches }: Route.MetaArgs) {
  const lang = langFromMatches(matches);
  const title = `${META_TITLE[lang]} — DeployVera`;
  const description = copy[lang].lead;
  return [{ title }, { name: "description", content: description }, canonicalTag("/about"), ...ogTags({ title, description, path: "/about", lang })];
}

const copy = {
  tr: {
    kicker: "TARİHÇEMİZ",
    title: "DeployVera, dağıtımı daha anlaşılır kılma fikriyle başladı.",
    lead:
      "Neden yola çıktığımız, hangi problemi gördüğümüz ve nereye doğru ilerlediğimiz.",
    timeline: [
      {
        year: "2026 · Başlangıç",
        title: "Tekrarlanan altyapı işlerini fark ettik.",
        body: "Projeler büyümeden önce bile sunucu kurulumu, Docker, alan adı, TLS ve log yönetimi için gereğinden fazla zaman harcanıyordu.",
      },
      {
        year: "2026 · İlk ürün",
        title: "Docker dağıtımını tek akışta topladık.",
        body: "Kod deposunu bağlama, kaynak seçme ve yayına çıkma deneyimini mümkün olduğunca açık ve izlenebilir hâle getirmeye odaklandık.",
      },
      {
        year: "Şimdi",
        title: "Geri bildirimle daha iyi bir platform inşa ediyoruz.",
        body: "İlk kullanıcıların gerçek projelerinden öğreniyor; ne geliştireceğimize insanların ürünü nasıl kullandığına bakarak karar veriyoruz.",
      },
    ],
    noteTitle: "Açık bir yolculuk.",
    noteBody:
      "DeployVera Türkiye'de, Yusuf Celal Çelik tarafından geliştirilmektedir. Ticari işletme ve vergi kayıt süreci devam etmektedir; resmî bilgiler tamamlandıkça ilgili sayfalarda güncellenecektir.",
    landingLink: "Platform yaklaşımını ana sayfada gör",
    dockerLink: "Docker'ı keşfet",
  },
  en: {
    kicker: "OUR HISTORY",
    title: "DeployVera began with the idea of making deployment easier to understand.",
    lead:
      "Why we started, the problem we saw and where we are heading.",
    timeline: [
      { year: "2026 · The beginning", title: "We noticed the repeated infrastructure work.", body: "Even before projects grew, server setup, Docker, domains, TLS, and logs were taking too much time." },
      { year: "2026 · The first product", title: "We brought Docker deployment into one flow.", body: "We focused on making repository connection, resource selection, and going live as clear and observable as possible." },
      { year: "Now", title: "We are building a better platform with feedback.", body: "We learn from early users' real projects and decide what to build from how people use it." },
    ],
    noteTitle: "An open journey.",
    noteBody:
      "DeployVera is developed in Türkiye by Yusuf Celal Çelik. Business and tax registration is in progress; official information will be updated on the relevant pages as it is completed.",
    landingLink: "See the platform approach on the homepage",
    dockerLink: "Explore Docker",
  },
 de: {
    kicker: "UNSERE GESCHICHTE",
    title: "Am Anfang von DeployVera stand die Idee, Deployments verständlicher zu machen.",
    lead:
      "Warum wir angefangen haben, welches Problem wir gesehen haben und wohin wir wollen.",
    timeline: [
      { year: "2026 · Der Anfang", title: "Immer wieder dieselbe Infrastrukturarbeit", body: "Schon bevor ein Projekt gewachsen war, kosteten Server, Docker, Domain, TLS und Logs zu viel Zeit." },
      { year: "2026 · Das erste Produkt", title: "Docker-Deployment in einem Durchgang", body: "Repository verbinden, Ressourcen wählen, live gehen: Jeder Schritt sollte klar und nachvollziehbar sein." },
      { year: "Heute", title: "Mit Feedback wird die Plattform besser.", body: "Wir lernen aus den Projekten der ersten Nutzer. Was wir als Nächstes bauen, richtet sich danach, wie sie das Produkt wirklich verwenden." },
    ],
    noteTitle: "Wir sind unterwegs.",
    noteBody:
      "Yusuf Celal Çelik entwickelt DeployVera in der Türkei. Die Gewerbe- und Steueranmeldung läuft; sobald sie abgeschlossen ist, ergänzen wir die amtlichen Angaben auf den jeweiligen Seiten.",
    landingLink: "So arbeitet die Plattform: zur Startseite",
    dockerLink: "Docker erkunden",
  },
 fr: {
    kicker: "NOTRE HISTOIRE",
    title: "DeployVera est né d’une idée : rendre le déploiement plus compréhensible.",
    lead:
      "Pourquoi nous avons commencé, le problème que nous avons vu et où nous allons.",
    timeline: [
      { year: "2026 · Le début", title: "Toujours les mêmes tâches d’infrastructure", body: "Avant même qu’un projet ne grandisse, le serveur, Docker, le domaine, TLS et les journaux prenaient trop de temps." },
      { year: "2026 · Le premier produit", title: "Le déploiement Docker en un seul parcours", body: "Connecter le dépôt, choisir les ressources, mettre en ligne : nous avons voulu que chaque étape soit claire et suivie." },
      { year: "Aujourd’hui", title: "La plateforme progresse avec vos retours.", body: "Nous apprenons des projets des premiers utilisateurs et choisissons la suite d’après leur usage." },
    ],
    noteTitle: "Le chemin continue.",
    noteBody:
      "DeployVera est développé en Turquie par Yusuf Celal Çelik. L’immatriculation de l’entreprise et l’enregistrement fiscal sont en cours ; les mentions officielles seront ajoutées aux pages concernées une fois les démarches terminées.",
    landingLink: "Voir notre approche sur la page d’accueil",
    dockerLink: "Découvrir Docker",
  },
  zh: {
    kicker: "我们的历程",
    title: "DeployVera 始于让部署流程更易理解的想法。",
    lead: "我们为何起步、发现了什么问题，以及接下来要去哪里。",
    timeline: [
      { year: "2026 · 起点", title: "同样的基础设施活儿，一遍又一遍。", body: "项目还很小，服务器、Docker、域名、TLS 和日志就已经占掉太多时间。" },
      { year: "2026 · 首个产品", title: "我们将 Docker 部署整合为一个流程。", body: "从连接仓库、选择资源到上线，我们尽量让每一步都清楚、看得见。" },
      { year: "现在", title: "我们根据反馈打造更好的平台。", body: "我们从早期用户的真实项目中学习，让使用需求而非假设驱动产品决策。" },
    ],
    noteTitle: "一段公开的旅程。",
    noteBody: "DeployVera 由 Yusuf Celal Çelik 在土耳其开发。商业和税务登记仍在办理中，完成后将在相关页面更新正式信息。",
    landingLink: "在首页了解平台理念",
    dockerLink: "探索 Docker",
  },
} as const;

const timelineIcons = [Compass, GitBranch, Rocket];

export default function AboutPage() {
  const { lang } = usePreferences();
  const t = copy[lang];

  return (
    <PageShell>
      <main className="overflow-hidden bg-bg text-fg">
        <section className="relative border-b border-line px-5 pb-20 pt-24 sm:px-8 sm:pb-28 sm:pt-32">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_72%_16%,color-mix(in_srgb,var(--color-blue)_16%,transparent),transparent_38%)]" />
          <div className="relative mx-auto max-w-6xl">
            <p className="text-xs font-semibold tracking-[0.28em] text-accent">{t.kicker}</p>
            <h1 className="mt-6 max-w-5xl text-5xl font-medium leading-[0.98] tracking-[-0.055em] sm:text-7xl">{t.title}</h1>
            <p className="mt-8 max-w-3xl text-lg leading-8 text-fg-muted sm:text-xl">{t.lead}</p>
          </div>
        </section>

        <section className="px-5 py-20 sm:px-8 sm:py-28">
          <div className="mx-auto max-w-6xl">
            <div className="grid gap-px overflow-hidden rounded-3xl border border-line bg-line lg:grid-cols-3">
              {t.timeline.map((item, index) => {
                const Icon = timelineIcons[index];
                return (
                  <article key={item.year} className="bg-bg p-8 sm:p-10">
                    <Icon className="text-accent" size={25} strokeWidth={1.7} />
                    <p className="mt-12 text-sm font-semibold text-accent">{item.year}</p>
                    <h2 className="mt-4 text-2xl font-semibold tracking-[-0.03em]">{item.title}</h2>
                    <p className="mt-4 leading-7 text-fg-muted">{item.body}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section className="border-y border-line bg-elev px-5 py-20 sm:px-8 sm:py-28">
          <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
            <h2 className="text-3xl font-medium tracking-[-0.04em] sm:text-5xl">{t.noteTitle}</h2>
            <p className="text-lg leading-8 text-fg-muted">{t.noteBody}</p>
          </div>
        </section>

        <section className="px-5 py-20 sm:px-8 sm:py-28">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-4">
            <Link viewTransition to="/" className="nv-btn nv-btn-ghost inline-flex items-center gap-2">
              {t.landingLink} <ArrowRight size={17} />
            </Link>
            <Link viewTransition to="/docker" className="nv-btn nv-btn-primary inline-flex items-center gap-2">
              {t.dockerLink} <ArrowRight size={17} />
            </Link>
          </div>
        </section>
      </main>
    </PageShell>
  );
}
