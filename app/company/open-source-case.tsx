import { ArrowLeft, ArrowRight, ExternalLink } from "lucide-react";
import { Link, useLocation, useParams } from "react-router";
import type { Route } from "./+types/open-source-case";
import PageShell from "../components/page-shell";
import { isLanguage, type Language } from "../i18n/config";
import { canonicalTag, ogTags } from "../i18n/meta";
import { UNREVIEWED_PAGE_ROBOTS, isIndexedLocale } from "./vercel-alternates";
import { ossCasePath, ossPath } from "./open-source-paths";
import { ossCaseLabels } from "./open-source-copy";
import { visibleCaseStudy, type OssCaseStudy } from "./open-source-cases";

function resolve(pathname: string, slug: string | undefined): { lang: Language; path: string; study: OssCaseStudy } {
  const lang = pathname.split("/")[1];
  const study = slug ? visibleCaseStudy(slug, import.meta.env.DEV) : undefined;
  if (!isLanguage(lang) || !study || ossCasePath(lang, study.slug) !== pathname) throw new Response("Not found", { status: 404 });
  return { lang, path: pathname, study };
}

export function loader({ request, params }: Route.LoaderArgs) {
  resolve(new URL(request.url).pathname, params.slug);
  return null;
}

export function meta({ location, params }: Route.MetaArgs) {
  const { lang, path, study } = resolve(location.pathname, params.slug);
  const text = study.text[lang];
  const title = `${text.name}: ${ossCaseLabels[lang].move} — DeployVera`;
  const indexed = isIndexedLocale(lang) && !study.draft;
  return [
    { title },
    { name: "description", content: text.summary },
    canonicalTag(path),
    ...(indexed ? [] : [UNREVIEWED_PAGE_ROBOTS]),
    ...ogTags({ title, description: text.summary, path, lang, type: "article" }),
  ];
}

export default function OpenSourceCasePage() {
  const { slug } = useParams();
  const { lang, study } = resolve(useLocation().pathname, slug);
  const l = ossCaseLabels[lang];
  const text = study.text[lang];
  const facts: Array<[string, string]> = [[l.stack, study.stack], ...(study.buildTime ? [[l.buildTime, study.buildTime] as [string, string]] : [])];
  return (
    <PageShell>
      <article className="bg-bg text-fg">
        <header className="border-b border-line px-5 pb-14 pt-24 sm:px-8 sm:pb-20 sm:pt-32">
          <div className="mx-auto max-w-4xl">
            <Link viewTransition to={ossPath(lang)} className="inline-flex items-center gap-2 text-sm text-fg-muted"><ArrowLeft size={15} />{l.back}</Link>
            {study.draft && <p className="mt-6 rounded-xl border border-dashed border-accent/50 p-3 text-xs text-fg-muted" data-testid="oss-case-draft">{l.draftNote}</p>}
            <p className="mt-8 text-xs font-semibold tracking-[0.28em] text-accent">{l.eyebrow}</p>
            <h1 className="mt-5 text-4xl font-medium leading-[1.05] tracking-[-0.05em] sm:text-6xl">{text.name}</h1>
            <p className="mt-6 max-w-3xl text-lg leading-8 text-fg-muted">{text.summary}</p>
            <dl className="mt-8 flex flex-wrap gap-x-10 gap-y-4 text-sm">
              {facts.map(([label, value]) => <div key={label}><dt className="text-fg-muted">{label}</dt><dd className="mt-1 font-semibold">{value}</dd></div>)}
              <div><dt className="text-fg-muted">{l.repo}</dt><dd className="mt-1"><a href={study.repoUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-accent">{study.repoUrl.replace(/^https?:\/\//, "")}<ExternalLink size={13} /></a></dd></div>
              <div><dt className="text-fg-muted">{l.site}</dt><dd className="mt-1"><a href={study.siteUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-accent">{study.siteUrl.replace(/^https?:\/\//, "")}<ExternalLink size={13} /></a></dd></div>
            </dl>
          </div>
        </header>
        <div className="px-5 py-14 sm:px-8 sm:py-20">
        <div className="mx-auto max-w-4xl space-y-10">
          {([[l.before, text.before], [l.move, text.move], [l.result, text.result]] as const).map(([title, body]) => (
            <section key={title}>
              <h2 className="text-2xl font-semibold tracking-[-0.035em]">{title}</h2>
              <p className="mt-3 text-base leading-8 text-fg-muted">{body}</p>
            </section>
          ))}
          <Link viewTransition to={`${ossPath(lang)}#apply`} className="nv-btn nv-btn-primary inline-flex items-center gap-2">{l.cta}<ArrowRight size={16} /></Link>
        </div>
        </div>
      </article>
    </PageShell>
  );
}
