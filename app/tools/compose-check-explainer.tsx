import { ArrowRight } from "lucide-react";
import { Link } from "react-router";
import StructuredData from "../components/structured-data";
import { EXAMPLE_INPUT, explainerCopy } from "./compose-check-content";
import type { ComposeCopyLang } from "./compose-check-copy";

const ORIGIN = "https://deployvera.com";
const PATH = "/tools/compose-check";

/** Static, server-rendered text and JSON-LD below the interactive tool. */
export default function ComposeCheckExplainer({ lang }: { lang: ComposeCopyLang }) {
  const t = explainerCopy[lang];
  const url = ORIGIN + PATH;
  return (
    <>
      <StructuredData
        value={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebApplication",
              name: t.applicationName,
              description: t.applicationDescription,
              url,
              applicationCategory: "DeveloperApplication",
              operatingSystem: "Web",
              inLanguage: lang,
              isAccessibleForFree: true,
              offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
              publisher: { "@type": "Organization", name: "DeployVera", url: ORIGIN },
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: t.breadcrumbHome, item: `${ORIGIN}/` },
                { "@type": "ListItem", position: 2, name: t.breadcrumbTools, item: url },
              ],
            },
          ],
        }}
      />
      <div className="mt-20 space-y-16" data-testid="compose-explainer">
        <section aria-labelledby="compose-checked">
          <h2 id="compose-checked" className="text-3xl font-semibold tracking-[-0.04em]">{t.checkedTitle}</h2>
          <p className="mt-4 max-w-3xl text-sm leading-7 text-fg-muted">{t.checkedIntro}</p>
          <ul className="mt-5 max-w-3xl list-disc space-y-2 pl-5 text-sm leading-7 text-fg-muted">
            {t.checked.map((item) => <li key={item}>{item.replaceAll("`", "")}</li>)}
          </ul>
        </section>

        <section aria-labelledby="compose-example">
          <h2 id="compose-example" className="text-3xl font-semibold tracking-[-0.04em]">{t.exampleTitle}</h2>
          <p className="mt-4 max-w-3xl text-sm leading-7 text-fg-muted">{t.exampleIntro}</p>
          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <div>
              <p className="text-xs font-semibold tracking-[0.2em] text-fg-subtle">{t.exampleInputLabel}</p>
              <pre className="mt-2 overflow-x-auto rounded-2xl border border-line bg-surface p-5 font-mono text-[13px] leading-6 text-fg"><code>{EXAMPLE_INPUT}</code></pre>
            </div>
            <div>
              <p className="text-xs font-semibold tracking-[0.2em] text-fg-subtle">{t.exampleOutputLabel}</p>
              <ul className="mt-2 space-y-3 rounded-2xl border border-line bg-surface p-5 text-sm leading-7 text-fg-muted">
                {t.exampleOutput.map((item) => <li key={item}>{item.replaceAll("`", "")}</li>)}
              </ul>
            </div>
          </div>
        </section>

        <section aria-labelledby="compose-why" className="rounded-3xl border border-line bg-surface p-8">
          <h2 id="compose-why" className="text-2xl font-semibold tracking-[-0.035em]">{t.whyTitle}</h2>
          <p className="mt-4 max-w-3xl text-sm leading-7 text-fg-muted">{t.whyBody}</p>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-fg-muted">{t.whyAlternative}</p>
        </section>

        <section aria-labelledby="compose-faq">
          <h2 id="compose-faq" className="text-3xl font-semibold tracking-[-0.04em]">{t.faqTitle}</h2>
          <div className="mt-6 divide-y divide-line rounded-2xl border border-line bg-surface px-5 sm:px-7">
            {t.faq.map((item) => (
              <details key={item.question} className="group py-5">
                <summary className="cursor-pointer list-none pr-8 text-base font-medium text-fg marker:hidden">{item.question}</summary>
                <p className="mt-3 max-w-3xl text-sm leading-7 text-fg-muted">{item.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <nav aria-label={t.linksTitle} className="flex flex-wrap gap-3">
          <Link viewTransition to={`/docs/${lang}/compose-migration`} className="nv-btn nv-btn-ghost">{t.docsLink}<ArrowRight size={16} /></Link>
          <Link viewTransition to={lang === "tr" ? "/tr/docker-hosting" : "/en/docker-hosting"} className="nv-btn nv-btn-ghost">{t.hostingLink}<ArrowRight size={16} /></Link>
        </nav>
      </div>
    </>
  );
}
