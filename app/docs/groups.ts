import type { AnyDocLanguage } from './localized';
import type { DocPage } from './content';

/** Sidebar order. A page missing here still shows, in the last group. */
const GROUPS: [Record<AnyDocLanguage, string>, string[]][] = [
  [{ tr: 'Başlangıç', en: 'Getting started', de: 'Erste Schritte', fr: 'Premiers pas', zh: '快速入门' }, ['overview', 'quickstart', 'nextjs', 'static-html']],
  [{ tr: 'Derleme ve taşıma', en: 'Build and migrate', de: 'Build und Umzug', fr: 'Build et migration', zh: '构建与迁移' }, ['build-errors', 'faster-builds', 'compose-migration']],
  [{ tr: 'Veri ve işletim', en: 'Data and operations', de: 'Daten und Betrieb', fr: 'Données et exploitation', zh: '数据与运维' }, ['plans-and-databases', 'database-and-worker', 'persistence', 'backups', 'operations', 'error-tracking']],
  [{ tr: 'Yapay zekâ ile', en: 'With AI tools', de: 'Mit KI-Werkzeugen', fr: 'Avec les outils d’IA', zh: '配合 AI 工具' }, ['mcp', 'ai-reference']],
];

export function groupPages(lang: AnyDocLanguage, pages: DocPage[]) {
  const known = new Set(GROUPS.flatMap(([, slugs]) => slugs));
  return GROUPS.map(([title, slugs], i) => ({
    title: title[lang],
    pages: [...slugs.flatMap((slug) => pages.filter((page) => page.slug === slug)), ...(i === GROUPS.length - 1 ? pages.filter((page) => !known.has(page.slug)) : [])],
  })).filter((group) => group.pages.length);
}
