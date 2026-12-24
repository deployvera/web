import { Check, Container, GitBranch, ListChecks, ScrollText, TriangleAlert } from "lucide-react";
import { Link, useLoaderData } from "react-router";
import type { Route } from "./+types/docker-hosting";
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

const path = "/tr/docker-hosting";
const title = "Docker Hosting: Git’ten Yönetilen Konteyner — DeployVera";
const description = "Uygulamanızı GitHub veya GitLab’dan yayına alın, gece gündüz çalışır tutun. Ücretsiz başlangıç (kart gerekmez), sabit aylık paket, CPU ve RAM sınırları.";
const offer = platformOffer("tr");

export function meta(_: Route.MetaArgs) {
  return [
    { title },
    { name: "description", content: description },
    canonicalTag(path),
    { tagName: "link", rel: "alternate", hrefLang: "tr", href: `https://deployvera.com${path}` },
    { tagName: "link", rel: "alternate", hrefLang: "en", href: "https://deployvera.com/en/docker-hosting" },
    ...ogTags({ title, description, path, lang: "tr" }),
  ];
}

// Sayfanın TL fiyatları: sunucu (loader) ve istemci aynı sorguyu kullanır.
const PLAN_QUERY = { category: "container" } as const;

export async function loader(_: Route.LoaderArgs) {
  return { catalog: await loadPlanCatalog(PLAN_QUERY) };
}

export default function DockerHostingLanding() {
  const ssr = useLoaderData() as { catalog: PlanCatalog | null } | undefined;
  const catalog = useApi(() => api.plans(PLAN_QUERY), [], { initialData: ssr?.catalog, keepDataOnError: true });
  const plans = (catalog.data?.plans ?? []).filter((plan) => plan.active);
  const cta = ENTRY_SIGNUP_PATH;

  return (
    <PageShell>
      <StructuredData value={softwareApplicationJsonLd({ name: "DeployVera PaaS", url: `https://deployvera.com${path}`, description, plans, lang: "tr" })} />

      <section className="border-b border-line bg-bg-2">
        <div className="mx-auto grid max-w-6xl gap-12 px-5 py-20 sm:px-6 sm:py-28 lg:grid-cols-[1.05fr_.95fr] lg:items-center">
          <div>
            <p className="nv-mono font-medium text-accent">DeployVera PaaS · Docker hosting Türkiye</p>
            <h1 className="mt-5 text-5xl tracking-[-0.055em] text-fg sm:text-7xl">GitHub’dan canlıya, sunucu yönetmeden.</h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-fg-muted">GitHub veya GitLab’daki Dockerfile’ınızı ya da desteklenen Node.js/Python projenizi bağlayın. Build durumunu ve uygulama loglarını tek panelden izleyin; CPU, RAM ve disk sınırlarını satın almadan önce görün.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link viewTransition to={cta} className="nv-btn nv-btn-primary">Ücretsiz başla</Link>
              <Link viewTransition to="/docker" className="nv-btn nv-btn-ghost">Canlı fiyatları gör</Link>
            </div>
            <p className="mt-3 text-xs text-fg-subtle">{offer.trial}</p>
          </div>

          <div aria-label="DeployVera dağıtım akışı" className="rounded-3xl border border-line bg-surface p-6 shadow-2xl shadow-accent/10">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-fg-subtle">Dağıtım akışı</p>
            <ol className="mt-5 space-y-3">
              {[
                [GitBranch, "GitHub veya GitLab deponuzu ve branch’i seçin"],
                [Container, "Dockerfile veya Railpack (otomatik) ile build alın"],
                [ScrollText, "Build ve uygulama loglarını izleyin"],
                [ListChecks, "Durumu ve geçici uygulama adresini görün"],
              ].map(([Icon, label], index) => (
                <li key={label as string} className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-4 text-sm text-fg-muted">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent/15 text-accent">{index + 1}</span>
                  <Icon size={18} className="shrink-0 text-accent" />
                  <span>{label as string}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-20 sm:px-6 sm:py-24">
        <div className="grid gap-5 md:grid-cols-3">
          {["GitHub ve GitLab bağlantısı, otomatik deploy", "Dockerfile veya Railpack (otomatik) build", "Build durumu ve uygulama logları"].map((feature) => (
            <div key={feature} className="rounded-2xl border border-line bg-surface p-5 text-sm text-fg-muted"><Check size={17} className="mb-3 text-accent" />{feature}</div>
          ))}
        </div>

        <div className="mt-16">
          <h2 className="text-3xl font-semibold tracking-[-0.04em] text-fg sm:text-5xl">Kaynak ve TL fiyatı baştan belli.</h2>
          {catalog.loading && !catalog.data ? <p className="mt-8 text-fg-muted">Canlı paketler yükleniyor…</p> : catalog.error ? <p className="mt-8 text-fg-muted">Paketler şu anda alınamadı; güncel fiyatları Docker sayfasından kontrol edin.</p> : (
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {plans.map((plan) => <article key={plan.id} className="rounded-2xl border border-line bg-surface p-6"><h3 className="font-semibold text-fg">{plan.name.tr}</h3><p className="mt-4 text-3xl text-fg">{formatPrice(Number(plan.monthly_price), "tr")}<span className="text-sm text-fg-subtle"> / ay</span></p><p className="mt-3 text-sm text-fg-muted">{formatPlanCpu(plan.cpu_limit ?? 0, "tr")} vCPU · {formatPlanMemory(plan.memory_mb ?? 0, "tr")} RAM · {plan.disk_gb} GB SSD</p></article>)}
            </div>
          )}
          <SetupPackages currency="TRY" />
        </div>

        <aside className="mt-16 rounded-2xl border border-warning/30 bg-warning/5 p-6">
          <h2 className="flex items-center gap-2 font-semibold text-fg"><TriangleAlert size={18} className="text-warning" />Kısıtlar</h2>
          <p className="mt-3 text-sm leading-7 text-fg-muted">{offer.sources} desteklenir. {offer.databases} panelden eklenebilir. {offer.backups} {offer.compose} Geri dönüş yalnız imajı sunucuda tutulan başarılı uygulama sürümleri için geçerlidir; veritabanı ve kalıcı dosyalar geri alınmaz.</p>
        </aside>

        <RelatedLinks lang="tr" />

        <div className="mt-16 rounded-3xl bg-brand p-8 text-center text-brand-ink sm:p-12"><h2 className="text-3xl font-semibold">İlk Docker projenizi ücretsiz başlayarak yayınlayın.</h2><p className="mt-3 text-brand-ink/80">{offer.trialNote}</p><Link viewTransition to={cta} className="mt-6 inline-flex rounded-xl bg-brand-ink px-6 py-3 text-sm font-semibold text-brand">Ücretsiz hesap oluştur</Link></div>
      </section>
    </PageShell>
  );
}
