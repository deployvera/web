import { Link } from "react-router";
import { ArrowLeft, Check } from "lucide-react";
import type { Route } from "./+types/legal-document";
import PageShell from "../components/page-shell";
import { COMPANY, LEGAL_DOCUMENTS, findLegalDocument } from "./documents";
import { LEGAL_TRANSLATIONS } from "./translations";
import { LOCALES } from "../i18n/config";
import { usePreferences } from "../i18n/context";
import { canonicalTag, langFromMatches, metaFor, ogTags } from "../i18n/meta";

export function loader({ params }: Route.LoaderArgs) {
  const document = findLegalDocument(params.slug);
  if (!document) {
    throw new Response("Belge bulunamadı", { status: 404 });
  }
  return { document };
}

export function meta({ loaderData, matches }: Route.MetaArgs) {
  const lang = langFromMatches(matches);
  if (!loaderData) return metaFor("notFound", lang);
  const title = `${loaderData.document.title[lang]} — DeployVera`;
  const description = loaderData.document.summary[lang];
  const path = `/legal/${loaderData.document.slug}`;
  return [{ title }, { name: "description", content: description }, canonicalTag(path), ...ogTags({ title, description, path, lang })];
}

export default function LegalDocument({ loaderData }: Route.ComponentProps) {
  const { t, pick, lang } = usePreferences();
  const { document } = loaderData;
  const sections = lang === "tr" ? document.sections : LEGAL_TRANSLATIONS[lang][document.slug];
  const [day, month, year] = document.updated.split(" ");
  const monthIndex = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"].indexOf(month);
  const updated = new Intl.DateTimeFormat(LOCALES[lang], { dateStyle: "long", timeZone: "UTC" }).format(new Date(Date.UTC(Number(year), monthIndex, Number(day))));

  return (
    <PageShell>
      <div className="mx-auto max-w-6xl px-5 sm:px-6 py-12 sm:py-16">
        <Link viewTransition
          to="/legal"
          className="inline-flex items-center gap-1.5 text-sm text-fg-muted hover:text-fg transition-colors"
        >
          <ArrowLeft size={15} />
          {t("legal.allDocuments")}
        </Link>

        <div className="mt-8 grid gap-12 lg:grid-cols-[minmax(0,220px)_minmax(0,1fr)]">
          {/* Belge listesi */}
          <nav aria-label={t("legal.documents")} className="lg:sticky lg:top-28 lg:self-start">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-fg-subtle">
              {t("legal.documents")}
            </p>
            <ul className="mt-4 space-y-1">
              {LEGAL_DOCUMENTS.map((item) => {
                const active = item.slug === document.slug;
                return (
                  <li key={item.slug}>
                    <Link viewTransition
                      to={`/legal/${item.slug}`}
                      aria-current={active ? "page" : undefined}
                      className={`block rounded-lg px-3 py-2 text-sm transition-colors ${
                        active
                          ? "bg-accent/10 text-accent"
                          : "text-fg-muted hover:text-fg hover:bg-elev"
                      }`}
                    >
                      {pick(item.short)}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <article lang={lang} data-legal-document={document.slug}>
            <h1 className="text-3xl sm:text-4xl text-fg tracking-[-0.04em] leading-[1.1]">
              {pick(document.title)}
            </h1>
            <p className="mt-3 text-sm text-fg-subtle">
              {t("legal.updated")} {updated}
            </p>
            <p className="mt-5 text-base text-fg-muted leading-relaxed">
              {pick(document.summary)}
            </p>

            {lang !== "tr" && (
              <p className="mt-6 rounded-xl border border-accent/25 bg-accent/[0.07] p-4 text-sm text-fg-muted leading-relaxed">
                {t("legal.turkishNotice")}
              </p>
            )}

            <div className="mt-10 space-y-10">
              {sections.map((section) => (
                <section key={section.heading}>
                  <h2 className="text-lg font-semibold text-fg tracking-[-0.02em]">
                    {section.heading}
                  </h2>
                  {section.body?.map((paragraph) => (
                    <p
                      key={paragraph.slice(0, 40)}
                      className="mt-3 text-sm text-fg-muted leading-[1.75]"
                    >
                      {paragraph}
                    </p>
                  ))}
                  {section.list && (
                    <ul className="mt-4 space-y-2.5">
                      {section.list.map((item) => (
                        <li key={item} className="flex items-start gap-2.5">
                          <Check size={15} className="mt-1 shrink-0 text-accent" />
                          <span className="text-sm text-fg-muted leading-[1.7]">{item}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              ))}
            </div>

            <div className="mt-14 rounded-2xl border border-line bg-surface p-6">
              <h2 className="text-sm font-semibold text-fg">{t("legal.contact")}</h2>
              <p className="mt-2 text-sm text-fg-muted leading-relaxed">
                {COMPANY.legalName} — {COMPANY.address}
                <br />
                {pick({tr:"E-posta",en:"Email",de:"E-Mail",fr:"Email",zh:"邮箱"})}: {COMPANY.email} · {pick({tr:"Telefon",en:"Phone",de:"Telefon",fr:"Téléphone",zh:"电话"})}: {COMPANY.phone}
              </p>
              <p className="mt-4 text-xs text-fg-subtle leading-relaxed">{t("legal.disclaimer")}</p>
            </div>
          </article>
        </div>
      </div>
    </PageShell>
  );
}
