import { ArrowRight, Check, ExternalLink, GitBranch, Mail } from "lucide-react";
import { Link, useLocation } from "react-router";
import type { Route } from "./+types/open-source";
import PageShell from "../components/page-shell";
import { COMPANY } from "../legal/documents";
import { OSS_APPLY_PATH, withNext } from "../auth/next-path";
import { isLanguage, type Language } from "../i18n/config";
import { canonicalTag, ogTags } from "../i18n/meta";
import { UNREVIEWED_PAGE_ROBOTS, alternateTags, isIndexedLocale } from "./vercel-alternates";
import { OSS_ALTERNATES, OSS_BADGE, OSS_PATHS, ossBadgeMarkdown, ossCasePath } from "./open-source-paths";
import { ossCopy } from "./open-source-copy";
import { OSS_HOSTED } from "./open-source-cases";

function resolve(pathname: string): { lang: Language; path: string } {
  const lang = pathname.split("/")[1];
  if (!isLanguage(lang) || OSS_PATHS[lang] !== pathname) throw new Response("Not found", { status: 404 });
  return { lang, path: pathname };
}

export function loader({ request }: Route.LoaderArgs) {
  resolve(new URL(request.url).pathname);
  return null;
}

export function meta({ location }: Route.MetaArgs) {
  const { lang, path } = resolve(location.pathname);
  const c = ossCopy[lang];
  const title = `${c.metaTitle} — DeployVera`;
  return [
    { title },
    { name: "description", content: c.metaDescription },
    canonicalTag(path),
    ...(isIndexedLocale(lang) ? alternateTags(OSS_ALTERNATES) : [UNREVIEWED_PAGE_ROBOTS]),
    ...ogTags({ title, description: c.metaDescription, path, lang }),
  ];
}

const card = "rounded-3xl border border-line bg-bg p-7 sm:p-9";

export default function OpenSourcePage() {
  const { lang } = resolve(useLocation().pathname);
  const c = ossCopy[lang];
  const mailto = `mailto:${COMPANY.email}?subject=${encodeURIComponent(c.emailSubject)}`;
  return (
    <PageShell>
      <section className="overflow-hidden bg-bg text-fg">
        <div className="relative border-b border-line px-5 pb-16 pt-24 sm:px-8 sm:pb-24 sm:pt-32">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_74%_12%,color-mix(in_srgb,var(--color-accent)_14%,transparent),transparent_37%)]" />
          <div className="relative mx-auto max-w-6xl">
            <GitBranch className="text-accent" size={32} strokeWidth={1.6} />
            <p className="mt-8 text-xs font-semibold tracking-[0.28em] text-accent">{c.eyebrow}</p>
            <h1 className="mt-5 max-w-5xl text-4xl font-medium leading-[1.02] tracking-[-0.05em] sm:text-6xl">{c.title}</h1>
            <p className="mt-8 max-w-3xl text-lg leading-8 text-fg-muted sm:text-xl">{c.lead}</p>
            <div className="mt-10 flex flex-wrap gap-3">
              <a href="#apply" className="nv-btn nv-btn-primary inline-flex items-center gap-2">{c.applyTitle}<ArrowRight size={16} /></a>
            </div>
          </div>
        </div>

        <div className="px-5 py-16 sm:px-8 sm:py-24">
        <div className="mx-auto max-w-6xl space-y-16">
          <section aria-labelledby="oss-offer">
            <h2 id="oss-offer" className="text-2xl font-semibold tracking-[-0.035em]">{c.offerTitle}</h2>
            <div className="mt-6 grid gap-px overflow-hidden rounded-3xl border border-line bg-line md:grid-cols-3">
              {c.offer.map(([title, body]) => (
                <article key={title} className="bg-bg p-7 sm:p-8">
                  <h3 className="text-lg font-semibold tracking-[-0.02em]">{title}</h3>
                  <p className="mt-3 text-sm leading-7 text-fg-muted">{body}</p>
                </article>
              ))}
            </div>
          </section>

          <section aria-labelledby="oss-fit" className="grid gap-6 md:grid-cols-2">
            <article className={card}>
              <h2 id="oss-fit" className="text-2xl font-semibold tracking-[-0.035em]">{c.fitTitle}</h2>
              <ul className="mt-5 space-y-3 text-sm leading-7">
                {c.fit.map((line) => <li key={line} className="flex gap-3"><Check className="mt-1 shrink-0 text-accent" size={16} />{line}</li>)}
              </ul>
              <p className="mt-5 text-sm leading-7 text-fg-muted">{c.fitNote}</p>
            </article>
            <article className="rounded-3xl border border-accent/30 bg-accent/[0.07] p-7 sm:p-9">
              <h2 className="text-2xl font-semibold tracking-[-0.035em]">{c.factTitle}</h2>
              <p className="mt-4 text-sm leading-7 text-fg-muted">{c.factBody}</p>
            </article>
          </section>

          <section aria-labelledby="oss-limits" className={card}>
            <h2 id="oss-limits" className="text-2xl font-semibold tracking-[-0.035em]">{c.limitsTitle}</h2>
            <dl className="mt-6 grid gap-x-10 gap-y-6 md:grid-cols-2">
              {c.limits.map(([title, body]) => (
                <div key={title}>
                  <dt className="font-semibold">{title}</dt>
                  <dd className="mt-2 text-sm leading-7 text-fg-muted">{body}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm">
              <Link viewTransition to="/legal/acceptable-use" className="text-accent">{c.aupLabel}</Link>
              <Link viewTransition to="/pricing" className="text-accent">{c.pricingLabel}</Link>
            </p>
          </section>

          <section aria-labelledby="oss-badge" className={card}>
            <h2 id="oss-badge" className="text-2xl font-semibold tracking-[-0.035em]">{c.badgeTitle}</h2>
            <p className="mt-3 max-w-3xl text-sm leading-7 text-fg-muted">{c.badgeBody}</p>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <img src={OSS_BADGE.dark} alt="Deployed on DeployVera" width={166} height={20} />
              <img src={OSS_BADGE.light} alt="Deployed on DeployVera" width={166} height={20} />
            </div>
            <p className="mt-6 text-xs font-semibold text-fg-muted">{c.snippetLabel}</p>
            <pre className="mt-2 overflow-x-auto rounded-xl border border-line bg-surface p-4 text-xs leading-6"><code>{ossBadgeMarkdown("your-project")}</code></pre>
          </section>

          <section id="apply" aria-labelledby="oss-apply" className="scroll-mt-24">
            <h2 id="oss-apply" className="text-2xl font-semibold tracking-[-0.035em]">{c.applyTitle}</h2>
            <ol className="mt-6 grid gap-4 md:grid-cols-3">
              {c.steps.map((step, index) => (
                <li key={step} className={card}>
                  <span className="text-xs font-semibold text-accent">{String(index + 1).padStart(2, "0")}</span>
                  <p className="mt-3 text-sm leading-7">{step}</p>
                </li>
              ))}
            </ol>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link viewTransition to="/register?program=open-source" className="nv-btn nv-btn-primary inline-flex items-center gap-2">{c.applyCta}<ArrowRight size={16} /></Link>
              <Link viewTransition to={withNext("/login", OSS_APPLY_PATH)} className="nv-btn nv-btn-ghost inline-flex items-center gap-2">{c.loginCta}</Link>
              <a href={mailto} className="nv-btn nv-btn-ghost inline-flex items-center gap-2"><Mail size={15} />{c.emailCta}</a>
            </div>
          </section>

          <section aria-labelledby="oss-hosted">
            <h2 id="oss-hosted" className="text-2xl font-semibold tracking-[-0.035em]">{c.hostedTitle}</h2>
            {OSS_HOSTED.length === 0 ? (
              <p className="mt-4 rounded-3xl border border-dashed border-line p-7 text-sm leading-7 text-fg-muted" data-testid="oss-hosted-empty">{c.hostedEmpty}</p>
            ) : (
              <ul className="mt-6 grid gap-4 md:grid-cols-2">
                {OSS_HOSTED.map((project) => (
                  <li key={project.repoUrl} className={card}>
                    <h3 className="text-lg font-semibold">{project.name}</h3>
                    <p className="mt-1 text-xs text-fg-muted">{project.stack}</p>
                    <div className="mt-4 flex flex-wrap gap-4 text-sm">
                      <a href={project.siteUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-accent">{project.siteUrl.replace(/^https?:\/\//, "")}<ExternalLink size={13} /></a>
                      <a href={project.repoUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1">GitHub<ExternalLink size={13} /></a>
                      {project.caseSlug && <Link viewTransition to={ossCasePath(lang, project.caseSlug)}>{c.caseLink}</Link>}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section aria-labelledby="oss-faq">
            <h2 id="oss-faq" className="text-2xl font-semibold tracking-[-0.035em]">{c.faqTitle}</h2>
            <div className="mt-6 divide-y divide-line rounded-3xl border border-line">
              {c.faq.map(([q, a]) => (
                <article key={q} className="p-7">
                  <h3 className="font-semibold">{q}</h3>
                  <p className="mt-2 text-sm leading-7 text-fg-muted">{a}</p>
                </article>
              ))}
            </div>
          </section>
        </div>
        </div>
      </section>
    </PageShell>
  );
}
