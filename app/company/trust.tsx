import { ArrowRight, Activity, ExternalLink, ShieldCheck } from "lucide-react";
import { Link, useLocation } from "react-router";
import type { Route } from "./+types/trust";
import PageShell from "../components/page-shell";
import { COMPANY } from "../legal/documents";
import { isLanguage, type Language } from "../i18n/config";
import { canonicalTag, ogTags } from "../i18n/meta";
import { UNREVIEWED_PAGE_ROBOTS, alternateTags, isIndexedLocale } from "./vercel-alternates";
import { STATUS_URL, TRUST_ALTERNATES, TRUST_PATHS } from "./trust-paths";
import { trustCopy } from "./trust-copy";

function resolve(pathname: string): { lang: Language; path: string } {
  const lang = pathname.split("/")[1];
  if (!isLanguage(lang) || TRUST_PATHS[lang] !== pathname) throw new Response("Not found", { status: 404 });
  return { lang, path: pathname };
}

export function loader({ request }: Route.LoaderArgs) {
  resolve(new URL(request.url).pathname);
  return null;
}

export function meta({ location }: Route.MetaArgs) {
  const { lang, path } = resolve(location.pathname);
  const c = trustCopy[lang];
  const title = `${c.metaTitle} — DeployVera`;
  return [
    { title },
    { name: "description", content: c.lead },
    canonicalTag(path),
    ...(isIndexedLocale(lang) ? alternateTags(TRUST_ALTERNATES) : [UNREVIEWED_PAGE_ROBOTS]),
    ...ogTags({ title, description: c.lead, path, lang }),
  ];
}

export default function TrustPage() {
  const { lang } = resolve(useLocation().pathname);
  const c = trustCopy[lang];
  return (
    <PageShell>
      <section className="overflow-hidden bg-bg text-fg">
        <div className="relative border-b border-line px-5 pb-16 pt-24 sm:px-8 sm:pb-24 sm:pt-32">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_74%_12%,color-mix(in_srgb,var(--color-accent)_14%,transparent),transparent_37%)]" />
          <div className="relative mx-auto max-w-6xl">
            <ShieldCheck className="text-accent" size={32} strokeWidth={1.6} />
            <p className="mt-8 text-xs font-semibold tracking-[0.28em] text-accent">{c.eyebrow}</p>
            <h1 className="mt-5 max-w-5xl text-4xl font-medium leading-[1.02] tracking-[-0.05em] sm:text-6xl">{c.title}</h1>
            <p className="mt-8 max-w-3xl text-lg leading-8 text-fg-muted sm:text-xl">{c.lead}</p>
          </div>
        </div>
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
          <div className="grid gap-px overflow-hidden rounded-3xl border border-line bg-line md:grid-cols-2">
            {c.items.map(([title, body], index) => (
              <article key={title} className={`bg-bg p-7 sm:p-9 ${index === 0 ? "md:col-span-2" : ""}`}>
                <h2 className="text-xl font-semibold tracking-[-0.025em]">{title}</h2>
                <p className="mt-3 max-w-3xl text-sm leading-7 text-fg-muted">{body}</p>
              </article>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link viewTransition to="/clientarea/support" className="nv-btn nv-btn-primary inline-flex items-center gap-2">{c.supportCta}<ArrowRight size={16} /></Link>
            <a href={`mailto:${COMPANY.email}`} className="nv-btn nv-btn-ghost inline-flex items-center gap-2">{c.emailCta}</a>
          </div>
          <article className="mt-12 rounded-3xl border border-accent/30 bg-accent/[0.07] p-7 sm:p-9">
            <Activity className="text-accent" size={26} strokeWidth={1.7} />
            <h2 className="mt-6 text-2xl font-semibold tracking-[-0.035em]">{c.statusTitle}</h2>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-fg-muted">{c.statusBody}</p>
            <a href={STATUS_URL} target="_blank" rel="noopener noreferrer" className="nv-btn nv-btn-primary mt-6 inline-flex items-center gap-2">{c.statusCta}<ExternalLink size={15} /></a>
          </article>
        </div>
      </section>
    </PageShell>
  );
}
