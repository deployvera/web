import { Check, Minus } from "lucide-react";
import { Link, useLocation } from "react-router";
import { ENTRY_SIGNUP_PATH } from "../data/offer-copy";
import PageShell from "../components/page-shell";
import StructuredData from "../components/structured-data";
import { MIGRATION_PAGES_MODIFIED } from "./vercel-alternates";

export type GuideCopy = {
  title: string;
  description: string;
  eyebrow: string;
  heading: string;
  intro: string;
  author: string;
  reviewed: string;
  blocks: Array<{ heading: string; tone: "fit" | "limit"; items: string[] }>;
  mapHeading?: string;
  mapIntro?: string;
  mapColumns?: [string, string, string];
  mapRows?: Array<[string, string, string]>;
  stepsHeading: string;
  stepsIntro: string;
  steps: Array<{ title: string; body: string; code?: string }>;
  transcriptHeading?: string;
  transcriptIntro?: string;
  transcript?: Array<[string, string]>;
  notesHeading?: string;
  notes?: string[];
  sourcesLabel: string;
  retrieved: string;
  sources: Array<{ url: string; retrievedAt: string }>;
  related: Array<{ to: string; label: string }>;
  faqHeading: string;
  faq: Array<[string, string]>;
  ctaHeading: string;
  ctaBody: string;
  ctaButton: string;
  pricing: string;
};

/** Shared layout of the Netlify and Supabase migration pages (tr/en). */
export function MigrationGuidePage({ copies }: { copies: { en: GuideCopy; tr?: GuideCopy } & Partial<Record<"de" | "fr" | "zh", GuideCopy>> }) {
  const { pathname } = useLocation();
  // The URL pins the language (/tr/..., /de/..., /fr/..., /zh/...; anything else is English).
  const prefix = /^\/(tr|de|fr|zh)\//.exec(pathname)?.[1] as "tr" | "de" | "fr" | "zh" | undefined;
  const lang = prefix ?? "en";
  const copy = copies[lang] ?? copies.en;
  return (
    <PageShell>
      <StructuredData value={{
        "@context": "https://schema.org",
        "@graph": [
          { "@type": "TechArticle", headline: copy.heading, name: copy.title, url: `https://deployvera.com${pathname}`, description: copy.description, inLanguage: lang, dateModified: MIGRATION_PAGES_MODIFIED, author: { "@type": "Person", name: "Yusuf Celal Çelik", url: "https://yusufcelalcelik.com" }, publisher: { "@type": "Organization", name: "DeployVera", url: "https://deployvera.com" } },
          { "@type": "BreadcrumbList", itemListElement: [
            { "@type": "ListItem", position: 1, name: "DeployVera", item: "https://deployvera.com/" },
            { "@type": "ListItem", position: 2, name: copy.heading, item: `https://deployvera.com${pathname}` },
          ] },
          { "@type": "HowTo", name: copy.heading, step: copy.steps.map((step, index) => ({ "@type": "HowToStep", position: index + 1, name: step.title, text: step.body })) },
          { "@type": "FAQPage", mainEntity: copy.faq.map(([question, answer]) => ({ "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer } })) },
        ],
      }} />
      <article>
        <header className="border-b border-line bg-bg-2">
          <div className="mx-auto max-w-5xl px-5 py-20 sm:px-6 sm:py-28">
            <p className="nv-mono font-medium text-accent">{copy.eyebrow}</p>
            <h1 className="mt-5 max-w-4xl text-4xl leading-[1.05] tracking-[-0.05em] text-fg sm:text-6xl">{copy.heading}</h1>
            <p className="mt-7 max-w-3xl text-lg leading-8 text-fg-muted">{copy.intro}</p>
            <p className="mt-5 text-sm text-fg-subtle"><a href="https://yusufcelalcelik.com" rel="author" className="font-medium text-fg hover:text-accent">{copy.author}</a><span aria-hidden="true"> · </span>{copy.reviewed}: <time dateTime={MIGRATION_PAGES_MODIFIED}>{MIGRATION_PAGES_MODIFIED}</time></p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link viewTransition to="/docker" className="nv-btn nv-btn-primary">{copy.pricing}</Link>
              <Link viewTransition to={ENTRY_SIGNUP_PATH} className="nv-btn nv-btn-ghost">{copy.ctaButton}</Link>
            </div>
          </div>
        </header>
        <div className="mx-auto max-w-5xl px-5 py-20 sm:px-6 sm:py-28">
          <section className={`grid gap-4 ${copy.blocks.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-2"}`}>
            {copy.blocks.map((block) => (
              <div key={block.heading} className="rounded-2xl border border-line bg-surface p-6">
                <h2 className="text-xl font-medium text-fg">{block.heading}</h2>
                <ul className="mt-4 space-y-3 text-sm leading-6 text-fg-muted">
                  {block.items.map((item) => <li key={item} className="flex gap-3">{block.tone === "fit" ? <Check className="mt-0.5 shrink-0 text-accent" size={16} /> : <Minus className="mt-0.5 shrink-0 text-fg-subtle" size={16} />}{item}</li>)}
                </ul>
              </div>
            ))}
          </section>
          {copy.mapRows && copy.mapColumns && (
            <section className="mt-24">
              <h2 className="text-3xl tracking-[-0.04em] text-fg sm:text-5xl">{copy.mapHeading}</h2>
              {copy.mapIntro && <p className="mt-5 max-w-3xl leading-7 text-fg-muted">{copy.mapIntro}</p>}
              <div className="mt-8 overflow-x-auto rounded-2xl border border-line">
                <table className="w-full min-w-[640px] border-collapse text-left">
                  <thead className="bg-elev"><tr>{copy.mapColumns.map((column) => <th key={column} scope="col" className="p-4 text-sm font-medium text-fg">{column}</th>)}</tr></thead>
                  <tbody>{copy.mapRows.map(([a, b, c]) => <tr key={a} className="border-t border-line"><th scope="row" className="p-4 text-sm font-medium text-fg">{a}</th><td className="p-4 text-sm leading-6 text-fg-muted">{b}</td><td className="p-4 text-sm leading-6 text-fg-muted">{c}</td></tr>)}</tbody>
                </table>
              </div>
            </section>
          )}
          <section className="mt-24" aria-labelledby="guide-steps">
            <h2 id="guide-steps" className="text-3xl tracking-[-0.04em] text-fg sm:text-5xl">{copy.stepsHeading}</h2>
            <p className="mt-5 max-w-3xl leading-7 text-fg-muted">{copy.stepsIntro}</p>
            <ol className="mt-8 space-y-4">
              {copy.steps.map((step, index) => (
                <li key={step.title} className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
                  <h3 className="text-base font-medium text-fg"><span className="mr-2 text-accent">{index + 1}.</span>{step.title}</h3>
                  <p className="mt-3 text-sm leading-7 text-fg-muted">{step.body}</p>
                  {step.code && <pre className="mt-4 overflow-x-auto rounded-xl border border-line bg-bg p-4 text-xs leading-6 text-fg"><code>{step.code}</code></pre>}
                </li>
              ))}
            </ol>
          </section>
          {copy.transcript && (
            <section className="mt-16" aria-labelledby="guide-transcript">
              <h2 id="guide-transcript" className="text-3xl tracking-[-0.04em] text-fg sm:text-5xl">{copy.transcriptHeading}</h2>
              {copy.transcriptIntro && <p className="mt-5 max-w-3xl leading-7 text-fg-muted">{copy.transcriptIntro}</p>}
              <dl className="mt-8 space-y-3 rounded-2xl border border-line bg-surface p-5 sm:p-6">
                {copy.transcript.map(([speaker, text], index) => (
                  <div key={index} className="grid gap-1 sm:grid-cols-[5rem_1fr] sm:gap-4">
                    <dt className="text-sm font-medium text-accent">{speaker}</dt>
                    <dd className="text-sm leading-7 text-fg-muted">{text}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}
          {copy.notes && (
            <section className="mt-16 rounded-3xl border border-line bg-bg-2 p-6 sm:p-8">
              <h2 className="text-2xl tracking-[-0.03em] text-fg">{copy.notesHeading}</h2>
              <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-6 text-fg-muted">{copy.notes.map((note) => <li key={note}>{note}</li>)}</ul>
              {copy.sources.length > 0 && (
                <>
                  <p className="mt-5 text-sm font-medium text-fg">{copy.sourcesLabel}</p>
                  <ul className="mt-2 space-y-1 text-sm leading-6 text-fg-subtle">{copy.sources.map((source) => <li key={source.url}><a href={source.url} className="underline hover:text-accent">{source.url.replace("https://", "")}</a> — {copy.retrieved} {source.retrievedAt}</li>)}</ul>
                </>
              )}
              <div className="mt-5 flex flex-wrap gap-x-6 gap-y-3">{copy.related.map((link) => <Link key={link.to} viewTransition to={link.to} className="text-sm font-semibold text-accent underline underline-offset-4">{link.label}</Link>)}</div>
            </section>
          )}
          <section className="mt-24" aria-labelledby="guide-faq">
            <h2 id="guide-faq" className="text-3xl tracking-[-0.04em] text-fg sm:text-5xl">{copy.faqHeading}</h2>
            <div className="mt-8 divide-y divide-line rounded-2xl border border-line bg-surface px-5 sm:px-7">
              {copy.faq.map(([question, answer], index) => (
                <details key={question} className="group py-5" open={index === 0}>
                  <summary className="cursor-pointer list-none pr-8 text-base font-medium text-fg marker:hidden">{question}</summary>
                  <p className="mt-3 max-w-3xl text-sm leading-7 text-fg-muted">{answer}</p>
                </details>
              ))}
            </div>
          </section>
          <section className="mt-24 rounded-3xl bg-fg px-6 py-12 text-center text-bg sm:px-12">
            <h2 className="mx-auto max-w-2xl text-3xl tracking-[-0.04em] sm:text-5xl">{copy.ctaHeading}</h2>
            <p className="mx-auto mt-5 max-w-xl leading-7 opacity-70">{copy.ctaBody}</p>
            <Link viewTransition to={ENTRY_SIGNUP_PATH} className="nv-btn nv-btn-primary mt-8 inline-flex">{copy.ctaButton}</Link>
          </section>
        </div>
      </article>
    </PageShell>
  );
}
