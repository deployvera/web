import { ArrowRight, FileCheck2, LockKeyhole } from "lucide-react";
import { useId, useState } from "react";
import { Link } from "react-router";
import type { Route } from "./+types/compose-check";
import PageShell from "../components/page-shell";
import { canonicalTag, langFromMatches, ogTags } from "../i18n/meta";
import { usePreferences } from "../i18n/context";
import { analyzeCompose } from "./compose-analysis";
import { EXAMPLE_COMPOSE, composeCopyLang, pageCopy } from "./compose-check-copy";
import ComposeCheckExplainer from "./compose-check-explainer";
import { IssueList, ServiceCard } from "./compose-results";
import type { ComposeAnalysis } from "./compose-types";

const PATH = "/tools/compose-check";

export function meta({ matches }: Route.MetaArgs) {
  const lang = langFromMatches(matches);
  const t = pageCopy[composeCopyLang(lang)];
  const title = t.metaTitle;
  return [{ title }, { name: "description", content: t.metaDescription }, canonicalTag(PATH), ...ogTags({ title, description: t.metaDescription, path: PATH, lang })];
}

const field =
  "mt-2 h-72 w-full resize-y rounded-xl border border-line-strong bg-bg px-4 py-3 font-mono text-[13px] leading-6 text-fg outline-none placeholder:text-fg-subtle focus:border-accent focus:ring-2 focus:ring-accent/30";

function Summary({ lang, analysis }: { lang: "tr" | "en"; analysis: Extract<ComposeAnalysis, { ok: true }> }) {
  const t = pageCopy[lang];
  const blockers = analysis.services.filter((s) => s.kind === "unsupported" || s.issues.some((i) => i.severity === "blocker")).length;
  const stats = [
    [t.applications, analysis.counts.applications],
    [t.databases, analysis.counts.databases],
    [t.blocked, blockers],
  ] as const;
  return (
    <>
      <dl className="grid gap-3 sm:grid-cols-3">
        {stats.map(([label, value]) => (
          <div key={label} className="rounded-2xl border border-line bg-surface p-5">
            <dd className="text-4xl font-medium tracking-[-0.04em] text-fg">{value}</dd>
            <dt className="mt-1 text-sm text-fg-muted">{label}</dt>
          </div>
        ))}
      </dl>
      <p className="mt-5 text-sm leading-7 text-fg-muted" data-testid="compose-verdict">
        {blockers > 0 ? t.someBlocked(blockers) : t.allClear}
      </p>
    </>
  );
}

export default function ComposeCheckPage() {
  const { lang: siteLang } = usePreferences();
  const lang = composeCopyLang(siteLang);
  const t = pageCopy[lang];
  const id = useId();
  const [text, setText] = useState("");
  const [analysis, setAnalysis] = useState<ComposeAnalysis | null>(null);
  const docs = `/docs/${lang}/compose-migration`;
  const projectIssues = analysis?.ok ? analysis.issues.filter((item) => item.service === undefined) : [];

  return (
    <PageShell>
      <section className="overflow-hidden bg-bg text-fg">
        <div className="relative border-b border-line px-5 pb-14 pt-24 sm:px-8 sm:pb-20 sm:pt-32">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_74%_12%,color-mix(in_srgb,var(--color-accent)_14%,transparent),transparent_37%)]" />
          <div className="relative mx-auto max-w-6xl">
            <FileCheck2 className="text-accent" size={32} strokeWidth={1.6} />
            <p className="mt-8 text-xs font-semibold tracking-[0.28em] text-accent">{t.eyebrow}</p>
            <h1 className="mt-5 max-w-5xl text-4xl font-medium leading-[1.02] tracking-[-0.05em] sm:text-6xl">{t.title}</h1>
            <p className="mt-8 max-w-3xl text-lg leading-8 text-fg-muted">{t.lead}</p>
            <p className="mt-5 flex max-w-3xl items-start gap-3 text-sm leading-7 text-fg"><LockKeyhole className="mt-1 shrink-0 text-accent" size={16} />{t.privacy}</p>
          </div>
        </div>

        <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              setAnalysis(analyzeCompose(text));
            }}
          >
            <label htmlFor={`${id}-compose`} className="text-sm font-medium text-fg">{t.label}</label>
            <p id={`${id}-hint`} className="mt-1 text-xs leading-6 text-fg-muted">{t.hint}</p>
            <textarea
              id={`${id}-compose`}
              aria-describedby={`${id}-hint`}
              value={text}
              onChange={(event) => setText(event.target.value)}
              placeholder={t.placeholder}
              spellCheck={false}
              autoComplete="off"
              autoCapitalize="off"
              wrap="off"
              className={field}
            />
            <div className="mt-4 flex flex-wrap gap-3">
              <button type="submit" className="nv-btn nv-btn-primary">{t.analyse}</button>
              <button type="button" className="nv-btn nv-btn-ghost" onClick={() => { setText(EXAMPLE_COMPOSE); setAnalysis(analyzeCompose(EXAMPLE_COMPOSE)); }}>{t.loadExample}</button>
              <button type="button" className="nv-btn nv-btn-ghost" onClick={() => { setText(""); setAnalysis(null); }}>{t.clear}</button>
            </div>
          </form>

          <div role="status" aria-live="polite" className="mt-10" data-testid="compose-results">
            {analysis && !analysis.ok && <p className="rounded-2xl border border-danger/40 bg-danger/10 p-5 text-sm leading-7 text-fg">{t.errors[analysis.error]}</p>}
            {analysis?.ok && (
              <div>
                <h2 className="mb-5 text-2xl font-semibold tracking-[-0.035em]">{t.resultsTitle}</h2>
                <Summary lang={lang} analysis={analysis} />
                {projectIssues.length > 0 && (
                  <section className="mt-6 rounded-3xl border border-line bg-surface p-6">
                    <h3 className="text-base font-semibold">{t.projectNotes}</h3>
                    <IssueList lang={lang} issues={projectIssues} />
                  </section>
                )}
                <div className="mt-6 grid gap-4 lg:grid-cols-2">
                  {analysis.services.map((service) => <ServiceCard key={service.name} lang={lang} service={service} />)}
                </div>
                <p className="mt-5 text-xs leading-6 text-fg-subtle">{t.staticCheck}</p>
              </div>
            )}
          </div>

          <div className="mt-16 grid gap-8 lg:grid-cols-2">
            <article className="rounded-3xl border border-line bg-surface p-8">
              <h2 className="text-2xl font-semibold tracking-[-0.035em]">{t.nextTitle}</h2>
              <ol className="mt-6 list-decimal space-y-3 pl-5 text-sm leading-7 text-fg-muted">
                {t.nextSteps.map((step) => <li key={step}>{step.replaceAll("`", "")}</li>)}
              </ol>
              <p className="mt-5 text-sm leading-7 text-fg-muted">{t.limitsNote}</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link viewTransition to={docs} className="nv-btn nv-btn-primary">{t.docsCta}<ArrowRight size={16} /></Link>
                <Link viewTransition to="/register" className="nv-btn nv-btn-ghost">{t.registerCta}</Link>
              </div>
            </article>
            <article className="rounded-3xl border border-accent/30 bg-accent/[0.07] p-8">
              <h2 className="text-2xl font-semibold tracking-[-0.035em]">{t.helpTitle}</h2>
              <p className="mt-4 text-sm leading-7 text-fg-muted">{t.helpBody}</p>
              <div className="mt-7"><Link viewTransition to="/contact" className="nv-btn nv-btn-ghost">{t.contactCta}<ArrowRight size={16} /></Link></div>
            </article>
          </div>

          <ComposeCheckExplainer lang={lang} />
        </div>
      </section>
    </PageShell>
  );
}
