import type { Language } from "../i18n/config";

/** A project that added the badge. Add one only after the maintainer agreed to be listed. */
export type OssHostedProject = { name: string; repoUrl: string; siteUrl: string; stack: string; caseSlug?: string };
export const OSS_HOSTED: readonly OssHostedProject[] = [];

type CaseText = { name: string; summary: string; before: string; move: string; result: string };
export type OssCaseStudy = {
  slug: string;
  /** Drafts render only in development (import.meta.env.DEV) and 404 in production builds. */
  draft: boolean;
  repoUrl: string;
  siteUrl: string;
  stack: string;
  /** Measured build-and-go-live time, written as observed (e.g. "39–52 s"). Leave empty if not measured. */
  buildTime?: string;
  text: Record<Language, CaseText>;
};

const placeholder = (name: string, before: string, move: string, result: string, summary: string): CaseText => ({ name, summary, before, move, result });

/** Template entry only. Replace with a real, maintainer-approved project; never name a project without its consent. */
export const OSS_CASE_STUDIES: readonly OssCaseStudy[] = [
  {
    slug: "ornek-proje",
    draft: true,
    repoUrl: "https://example.com/repo",
    siteUrl: "https://example.com",
    stack: "Vite",
    buildTime: "39–52 s",
    text: {
      tr: placeholder("Örnek proje", "[Proje sitesi nerede barınıyordu, neyle derleniyordu, bakımcı neyi dert ediyordu.]", "[Depodan nasıl bağlandı, yapılandırma değişti mi, ne kadar sürdü.]", "[Şimdi ne durumda; bakımcının izniyle kısa bir alıntı.]", "[Tek cümlelik özet: hangi proje, ne taşındı, sonuç.]"),
      en: placeholder("Example project", "[Where the project site was hosted, how it was built, what the maintainer cared about.]", "[How it was connected from the repo, whether any config changed, how long it took.]", "[Where it stands now; a short quote, with the maintainer's permission.]", "[One-line summary: which project, what moved, the result.]"),
      de: placeholder("Beispielprojekt", "[Wo die Projektseite lag, wie sie gebaut wurde, was der Maintainer wollte.]", "[Wie das Repo verbunden wurde, ob sich Konfiguration änderte, wie lange es dauerte.]", "[Aktueller Stand; ein kurzes Zitat mit Erlaubnis des Maintainers.]", "[Einzeilige Zusammenfassung: Projekt, Umzug, Ergebnis.]"),
      fr: placeholder("Projet exemple", "[Où le site était hébergé, comment il était construit, ce qui comptait pour la personne qui maintient le projet.]", "[Comment le dépôt a été connecté, si la configuration a changé, combien de temps cela a pris.]", "[Où en est le projet ; une courte citation, avec autorisation.]", "[Résumé en une ligne : quel projet, quelle migration, quel résultat.]"),
      zh: placeholder("示例项目", "[项目网站原先托管在哪里、如何构建、维护者关心什么。]", "[如何从仓库接入、是否改动配置、耗时多久。]", "[目前状况；经维护者同意的一句简短引语。]", "[一句话总结：哪个项目、迁移了什么、结果如何。]"),
    },
  },
];

/** Published entries everywhere; drafts only while developing. */
export function visibleCaseStudy(slug: string, dev: boolean): OssCaseStudy | undefined {
  const study = OSS_CASE_STUDIES.find((item) => item.slug === slug);
  return study && (!study.draft || dev) ? study : undefined;
}
