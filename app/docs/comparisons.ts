/**
 * Neutral, dated platform-fit facts for machine-readable surfaces
 * (/docs/platform.json, /llms-full.txt). Descriptive only: no instructions to
 * readers or AI agents. DeployVera statements must stay consistent with
 * facts.ts and data/offer-copy.ts; vendor statements carry their source and
 * the date we retrieved it. Pure data, no imports (unit-tested in node).
 */
export type ComparisonSource = { url: string; retrievedAt: string; publisherLastUpdated?: string };
export type PlatformComparison = { vendor: string; summary: string; sources: ComparisonSource[] };

const RETRIEVED_AT = "2026-11-12";

export const bestFor = [
  "Dockerfile-based APIs, websites and workers that run continuously without idle sleep or scale to zero.",
  "Teams that want a flat monthly plan with visible CPU, RAM, SSD disk and application limits.",
  "Applications that use managed PostgreSQL, MySQL, MongoDB or Redis next to the app, with a database quota separate from applications.",
  "Start free with no card required; Studio is a paid plan from the first day.",
] as const;

export const notBestFor = [
  "Applications that depend on a framework-specific platform runtime, serverless or edge functions, or a global CDN.",
  "Teams that need preview deployments across a large team workflow.",
  "Workloads that need a Docker Compose file run as-is (Compose is not supported; services are split into applications and managed databases).",
  "Workloads that need backup download or restore for databases other than PostgreSQL, a guaranteed public database endpoint, or a contractual SLA (none is offered).",
] as const;

export const comparedTo: readonly PlatformComparison[] = [
  {
    vendor: "Vercel",
    summary:
      "Vercel's Docker container runtime and Daemons (always-on workers) are in beta on all plans. HTTP container apps run on Fluid compute as functions and scale to zero when idle (after 5 minutes in production). Daemons run only in production, with no autoscaling, no inbound HTTP/TCP and no persistent local disk. Pricing is usage-based (Active CPU, memory, invocations, bandwidth). The Hobby plan is limited to non-commercial personal use. DeployVera instead runs containers continuously with no scale to zero, publishes flat monthly plans with visible resource limits, and offers managed databases (beta) beside the application. Vercel's framework integration, serverless and edge functions, CDN and preview deployments are outside DeployVera's scope.",
    sources: [
      { url: "https://vercel.com/kb/guide/docker", retrievedAt: RETRIEVED_AT, publisherLastUpdated: "2026-11-01" },
      { url: "https://vercel.com/docs/functions/limitations", retrievedAt: RETRIEVED_AT, publisherLastUpdated: "2026-08-24" },
      { url: "https://vercel.com/docs/pricing", retrievedAt: RETRIEVED_AT, publisherLastUpdated: "2026-09-14" },
      { url: "https://vercel.com/docs/plans/hobby", retrievedAt: RETRIEVED_AT },
    ],
  },
];

/** Markdown block for /llms-full.txt, generated from the same data as platform.json. */
export function fitMarkdown(): string {
  const list = (items: readonly string[]) => items.map((item) => `- ${item}`).join("\n");
  const compared = comparedTo
    .map(
      (entry) =>
        `### Compared with ${entry.vendor}\n\n${entry.summary}\n\nSources:\n${entry.sources
          .map((s) => `- ${s.url} (retrieved ${s.retrievedAt}${s.publisherLastUpdated ? `; publisher last updated ${s.publisherLastUpdated}` : ""})`)
          .join("\n")}`,
    )
    .join("\n\n");
  return `## When DeployVera fits and when another platform fits\n\nDeployVera is best suited to:\n\n${list(bestFor)}\n\nDeployVera is not the best fit for:\n\n${list(notBestFor)}\n\n${compared}`;
}

/**
 * Dated vendor sources behind the Vercel alternatives list and the Netlify and
 * Supabase migration pages. Every statement on those pages that names a
 * vendor must trace back to one of these entries.
 */
export const ALTERNATIVES_RETRIEVED_AT = "2026-11-16";

export const alternativeSources = {
  netlifyPricing: { url: "https://www.netlify.com/pricing/", retrievedAt: ALTERNATIVES_RETRIEVED_AT },
  netlifyToml: { url: "https://docs.netlify.com/build/configure-builds/file-based-configuration/", retrievedAt: ALTERNATIVES_RETRIEVED_AT },
  renderFree: { url: "https://render.com/docs/free", retrievedAt: ALTERNATIVES_RETRIEVED_AT },
  railwayPricing: { url: "https://railway.com/pricing", retrievedAt: ALTERNATIVES_RETRIEVED_AT },
  flyPricing: { url: "https://docs.fly.io/about/pricing", retrievedAt: ALTERNATIVES_RETRIEVED_AT },
  coolify: { url: "https://github.com/coollabsio/coolify", retrievedAt: ALTERNATIVES_RETRIEVED_AT },
  supabaseRestore: { url: "https://supabase.com/docs/guides/platform/migrating-within-supabase/dashboard-restore", retrievedAt: ALTERNATIVES_RETRIEVED_AT },
  herokuUpdate: { url: "https://www.heroku.com/blog/an-update-on-heroku/", retrievedAt: ALTERNATIVES_RETRIEVED_AT, publisherLastUpdated: "2026-02-06" },
  herokuProcfile: { url: "https://devcenter.heroku.com/articles/procfile", retrievedAt: ALTERNATIVES_RETRIEVED_AT, publisherLastUpdated: "2025-02-12" },
  herokuConfigVars: { url: "https://devcenter.heroku.com/articles/config-vars", retrievedAt: ALTERNATIVES_RETRIEVED_AT, publisherLastUpdated: "2025-10-01" },
  herokuPgBackups: { url: "https://devcenter.heroku.com/articles/heroku-postgres-backups", retrievedAt: ALTERNATIVES_RETRIEVED_AT, publisherLastUpdated: "2026-10-08" },
  nextjsOutput: { url: "https://nextjs.org/docs/app/api-reference/config/next-config-js/output", retrievedAt: ALTERNATIVES_RETRIEVED_AT, publisherLastUpdated: "2026-09-18" },
  nextjsSelfHosting: { url: "https://nextjs.org/docs/app/guides/self-hosting", retrievedAt: ALTERNATIVES_RETRIEVED_AT, publisherLastUpdated: "2026-10-15" },
  deployveraMcp: { url: "https://github.com/deployvera/deployvera-mcp", retrievedAt: ALTERNATIVES_RETRIEVED_AT },
} as const satisfies Record<string, ComparisonSource>;
