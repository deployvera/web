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
] as const;

export const notBestFor = [
  "Applications that depend on a framework-specific platform runtime, serverless or edge functions, or a global CDN.",
  "Teams that need preview deployments across a large team workflow.",
  "Workloads that need a Docker Compose file run as-is (Compose is not supported; services are split into applications and managed databases).",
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
