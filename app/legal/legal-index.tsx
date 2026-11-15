import { Link } from "react-router";
import { ArrowRight, ScrollText } from "lucide-react";
import type { Route } from "./+types/legal-index";
import { langFromMatches, metaFor } from "../i18n/meta";
import PageShell from "../components/page-shell";
import { LEGAL_DOCUMENTS } from "./documents";
import { usePreferences } from "../i18n/context";

export function meta({ matches }: Route.MetaArgs) {
  return metaFor("legal", langFromMatches(matches), "/legal");
}

export default function LegalIndex() {
  const { t, pick } = usePreferences();

  return (
    <PageShell>
      <div className="mx-auto max-w-4xl px-5 sm:px-6 py-16 sm:py-24">
        <p className="nv-mono font-medium text-accent">
          {t("legal.eyebrow")}
        </p>
        <h1 aria-label={`${t("legal.titleA")} ${t("legal.titleB")}`} className="mt-4 text-4xl sm:text-5xl text-fg tracking-[-0.04em] leading-[1.05]">
          {t("legal.titleA")}{" "}
          <span>{t("legal.titleB")}</span>
        </h1>
        <p className="mt-5 max-w-xl text-base text-fg-muted leading-relaxed">{t("legal.lead")}</p>

        <div className="mt-12 grid gap-3 sm:grid-cols-2">
          {LEGAL_DOCUMENTS.map((doc) => (
            <Link viewTransition
              key={doc.slug}
              to={`/legal/${doc.slug}`}
              className="group flex flex-col rounded-2xl border border-line bg-surface p-6 transition-colors hover:border-line-strong"
            >
              <ScrollText size={18} className="text-accent" />
              <h2 className="mt-4 text-base font-semibold text-fg tracking-[-0.02em]">
                {pick(doc.title)}
              </h2>
              <p className="mt-2 flex-1 text-sm text-fg-muted leading-relaxed">
                {pick(doc.summary)}
              </p>
              <span className="mt-5 inline-flex items-center gap-1.5 text-xs text-fg-subtle group-hover:text-accent transition-colors">
                {t("legal.read")}
                <ArrowRight size={13} />
              </span>
            </Link>
          ))}
        </div>

        <p className="mt-12 rounded-2xl border border-line bg-surface p-5 text-xs text-fg-subtle leading-relaxed">{t("legal.disclaimer")}</p>
      </div>
    </PageShell>
  );
}
