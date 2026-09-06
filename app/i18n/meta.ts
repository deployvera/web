import { DEFAULT_LANGUAGE, type Language, isLanguage } from "./config";

/**
 * `meta` fonksiyonları React bileşeni olmadığı için hook kullanamaz;
 * dili root loader verisinden okuruz.
 */
export function langFromMatches(
  matches: ReadonlyArray<{ id: string; loaderData?: unknown } | undefined>,
): Language {
  const root = matches.find((match) => match?.id === "root");
  const lang = (root?.loaderData as { lang?: unknown } | undefined)?.lang;
  return isLanguage(lang) ? lang : DEFAULT_LANGUAGE;
}

type MetaText = Record<Language, { title: string; description?: string }>;

export const META: Record<string, MetaText> = {
  home: {
    tr: {
      description:
    },
    en: {
      description:
    },
    zh: {
      description:
    },
  },
  login: {
  },
  register: {
  },
  verifyOtp: {
  },
  forgot: {
  },
  legal: {
    tr: {
      description:
    },
    en: {
      description:
    },
    zh: {
    },
  },
  dashboard: {
  },
  services: {
  },
  domains: {
  },
  invoices: {
  },
  support: {
  },
  profile: {
  },
  settings: {
  },
  deployments: {
  },
  domainRegister: {
  },
  order: {
  },
  notFound: {
  },
};

  const entry = META[page][lang] ?? META[page][DEFAULT_LANGUAGE];
  if (entry.description) {
  }
  return tags;
}
