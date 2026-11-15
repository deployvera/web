import { brandAssets } from "../components/brand-assets";
import type { Route } from "./+types/blog-post";
import PageShell from "../components/page-shell";
import StructuredData from "../components/structured-data";
import { freePlanCopy } from "../data/free-plan";
import { LOCALES } from "../i18n/config";
import { usePreferences } from "../i18n/context";
import { canonicalTag, langFromMatches, ogTags } from "../i18n/meta";

const copy = {
} as const;

}

export function meta({ params, matches }: Route.MetaArgs) {
  const lang = langFromMatches(matches);
  if (!source) return [{ title: `${copy[lang].missing} — DeployVera` }, { name: "robots", content: "noindex" }];
  const post = localizedBlogPost(source, lang);
}

  const { lang } = usePreferences();
  const t = copy[lang];
  const updatedDate = new Intl.DateTimeFormat(LOCALES[lang], { dateStyle: "long", timeZone: "UTC" }).format(new Date(`${post.updated}T12:00:00Z`));
  return (
    <PageShell>
      <article className="mx-auto max-w-3xl px-5 py-20 sm:px-6 sm:py-28">
        <p className="nv-mono font-medium text-accent">{post.keyword}</p>
        <h1 className="mt-5 text-4xl font-semibold tracking-[-0.05em] text-fg sm:text-6xl">{post.title}</h1>
        <div className="mt-5 flex flex-wrap gap-4 text-xs text-fg-subtle"><time dateTime={post.updated}>{updatedDate}</time><span>{post.minutes} {t.minutes}</span><span>{t.team}</span></div>
        <p className="mt-8 text-xl leading-9 text-fg-muted">{post.intro}</p>
        <div className="mt-12 space-y-12">
        </div>
      </article>
    </PageShell>
  );
}
