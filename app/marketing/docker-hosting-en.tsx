import { Check, Container, GitBranch, ListChecks, ScrollText } from "lucide-react";
import { Link, useLoaderData } from "react-router";
import type { Route } from "./+types/docker-hosting-en";
import PageShell from "../components/page-shell";
import StructuredData from "../components/structured-data";
import { api } from "../api/client";
import { useApi } from "../api/use-api";
import type { PlanCatalog } from "../catalog/plan-catalog";
import { softwareApplicationJsonLd } from "../catalog/plan-offers";
import { loadPlanCatalog } from "../catalog/plans.server";
import { formatPrice } from "../data/plans";
import SetupPackages from "../components/setup-packages";
import { formatPlanCpu, formatPlanMemory } from "../i18n/config";
import { canonicalTag, ogTags } from "../i18n/meta";
import RelatedLinks from "./related-links";
import { ENTRY_SIGNUP_PATH, platformOffer } from "../data/offer-copy";

const path = "/en/docker-hosting";
const title = "Docker Hosting from Git — Managed Containers — DeployVera";
const description = "Put your app online from GitHub or GitLab and keep it running day and night. Free start (no card required), fixed monthly plans, CPU and RAM limits up front.";
const offer = platformOffer("en");

export function meta(_: Route.MetaArgs) {
  return [
    { title }, { name: "description", content: description }, canonicalTag(path),
    { tagName: "link", rel: "alternate", hrefLang: "en", href: `https://deployvera.com${path}` },
    { tagName: "link", rel: "alternate", hrefLang: "tr", href: "https://deployvera.com/tr/docker-hosting" },
    ...ogTags({ title, description, path, lang: "en" }),
  ];
}

const benefits = [
  [GitBranch, "Connect your Git repository", "Select a GitHub or GitLab repository and branch."],
  [Container, "Build the container", "Use your Dockerfile or a supported automatic build flow."],
  [ScrollText, "Follow logs", "Inspect build progress and recent application logs from the panel."],
  [ListChecks, "See the limits", "Review CPU, memory, SSD storage and deployment allowance before ordering."],
] as const;

// English pages show the fixed USD prices from the catalog (api.plans falls back to TRY when no USD prices exist).
const PLAN_QUERY = { category: "container", currency: "USD" } as const;

export async function loader(_: Route.LoaderArgs) {
  return { catalog: await loadPlanCatalog(PLAN_QUERY) };
}

export default function DockerHostingEnglish() {
  const ssr = useLoaderData() as { catalog: PlanCatalog | null } | undefined;
  const catalog = useApi(() => api.plans(PLAN_QUERY), [], { initialData: ssr?.catalog, keepDataOnError: true });
  const plans = (catalog.data?.plans ?? []).filter((plan) => plan.active);
  const cta = ENTRY_SIGNUP_PATH;

  return (
    <PageShell>
      <StructuredData value={{ "@context": "https://schema.org", "@type": "WebPage", name: title, url: `https://deployvera.com${path}`, description, inLanguage: "en" }} />
      <StructuredData value={softwareApplicationJsonLd({ name: "DeployVera PaaS", url: `https://deployvera.com${path}`, description, plans, lang: "en" })} />
      <article>
        <header className="border-b border-line bg-bg-2">
          <div className="mx-auto max-w-5xl px-5 py-20 sm:px-6 sm:py-28">
            <p className="nv-mono font-medium text-accent">Docker hosting from Git</p>
            <h1 className="mt-5 max-w-4xl text-5xl leading-[1.02] tracking-[-0.055em] text-fg sm:text-7xl">Deploy your Docker project without managing the server</h1>
            <p className="mt-7 max-w-3xl text-lg leading-8 text-fg-muted">{description}</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link viewTransition to={cta} className="nv-btn nv-btn-primary">Start free</Link>
              <Link viewTransition to="/docker" className="nv-btn nv-btn-ghost">See current plans</Link>
            </div>
            <p className="mt-3 text-xs text-fg-subtle">{offer.trial}</p>
          </div>
        </header>
        <div className="mx-auto max-w-5xl px-5 py-20 sm:px-6 sm:py-28">
          <section>
            <h2 className="text-3xl tracking-[-0.04em] text-fg sm:text-5xl">From repository to a managed container</h2>
            <div className="mt-9 grid gap-4 md:grid-cols-2">
              {benefits.map(([Icon, heading, text]) => <article key={heading} className="rounded-2xl border border-line bg-surface p-6"><Icon className="text-accent" size={22} /><h3 className="mt-5 text-xl font-semibold text-fg">{heading}</h3><p className="mt-3 leading-7 text-fg-muted">{text}</p></article>)}
            </div>
          </section>
          <section className="mt-24">
            <h2 className="text-3xl tracking-[-0.04em] text-fg sm:text-5xl">Current container plans</h2>
            <p className="mt-5 max-w-3xl leading-7 text-fg-muted">Prices and limits below come from the live public plan catalog.</p>
            <div className="mt-9 grid gap-4 md:grid-cols-3">
              {plans.map((plan) => <article key={plan.id} className="rounded-2xl border border-line bg-surface p-6"><h3 className="text-xl font-semibold text-fg">{plan.name.en}</h3><p className="mt-3 text-3xl font-semibold text-fg">{formatPrice(Number(plan.monthly_price), "en", plan.currency)}<span className="text-sm font-normal text-fg-muted"> / month</span></p><ul className="mt-6 space-y-3 text-sm text-fg-muted"><li className="flex gap-2"><Check className="text-accent" size={17} />{formatPlanCpu(plan.cpu_limit ?? 0, "en")} vCPU</li><li className="flex gap-2"><Check className="text-accent" size={17} />{formatPlanMemory(plan.memory_mb ?? 0, "en")} RAM</li><li className="flex gap-2"><Check className="text-accent" size={17} />{plan.disk_gb} GB SSD storage</li><li className="flex gap-2"><Check className="text-accent" size={17} />{plan.app_quota} deployment{plan.app_quota === 1 ? "" : "s"}</li></ul></article>)}
            </div>
            <SetupPackages currency="USD" />
          </section>
          <aside className="mt-16 rounded-2xl border border-warning/30 bg-warning/5 p-6">
            <h2 className="font-semibold text-fg">Limits</h2>
            <p className="mt-3 text-sm leading-7 text-fg-muted">{offer.sources} are supported. {offer.databases} can be added from the panel. {offer.backups} {offer.compose} Rollback covers only successful application versions whose images are kept on the server; databases and persistent files are not rolled back.</p>
          </aside>
          <RelatedLinks lang="en" />
        </div>
      </article>
    </PageShell>
  );
}
