import { Check, Container, GitBranch, ListChecks, ScrollText, TriangleAlert } from "lucide-react";
import type { Route } from "./+types/docker-hosting";
import PageShell from "../components/page-shell";
import StructuredData from "../components/structured-data";
import { api } from "../api/client";
import { useApi } from "../api/use-api";
import { formatPrice } from "../data/plans";
import { canonicalTag, ogTags } from "../i18n/meta";

const path = "/tr/docker-hosting";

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

export default function DockerHostingLanding() {
  const plans = (catalog.data?.plans ?? []).filter((plan) => plan.active);

  return (
    <PageShell>

      <section className="border-b border-line bg-bg-2">
        <div className="mx-auto grid max-w-6xl gap-12 px-5 py-20 sm:px-6 sm:py-28 lg:grid-cols-[1.05fr_.95fr] lg:items-center">
          <div>
            <h1 className="mt-5 text-5xl tracking-[-0.055em] text-fg sm:text-7xl">GitHub’dan canlıya, sunucu yönetmeden.</h1>
            <div className="mt-8 flex flex-wrap gap-3">
            </div>
          </div>

            <ol className="mt-5 space-y-3">
              {[
                [ScrollText, "Build ve uygulama loglarını izleyin"],
                [ListChecks, "Durumu ve geçici uygulama adresini görün"],
              ].map(([Icon, label], index) => (
                  <span>{label as string}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-20 sm:px-6 sm:py-24">
        <div className="grid gap-5 md:grid-cols-3">
          ))}
        </div>

        <div className="mt-16">
          <h2 className="text-3xl font-semibold tracking-[-0.04em] text-fg sm:text-5xl">Kaynak ve TL fiyatı baştan belli.</h2>
          {catalog.loading && !catalog.data ? <p className="mt-8 text-fg-muted">Canlı paketler yükleniyor…</p> : catalog.error ? <p className="mt-8 text-fg-muted">Paketler şu anda alınamadı; güncel fiyatları Docker sayfasından kontrol edin.</p> : (
            <div className="mt-8 grid gap-4 md:grid-cols-3">
            </div>
          )}
        </div>

        </aside>

      </section>
    </PageShell>
  );
}
