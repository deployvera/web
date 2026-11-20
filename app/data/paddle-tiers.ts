export interface Tier {
  planId: string;
  description: { tr: string; en: string; de: string; fr: string; zh: string };
  features: string[];
  priceId: { month: string; year: string };
}

export const PADDLE_TIERS: Tier[] = [
  {
    planId: "container-basic",
    description: {
      de: "Planbarer Einstieg für Apps, APIs und Nebenprojekte.",
      fr: "Offre d'entrée prévisible pour vos apps, API et projets.",
      zh: "适合小型应用、API 与个人项目的稳定起步方案。",
    },
    features: [
      "3 app slots · managed databases",
      "Git push auto-deploy · free HTTPS",
    ],
    priceId: { month: "", year: "" },
  },
  {
    planId: "container-standard",
    description: {
      de: "Für produktive Web-Apps, Worker und wachsende Teams.",
      fr: "Pour les applications en production, workers et équipes.",
      zh: "适合生产环境 Web 应用、后台任务与成长型团队。",
    },
    features: [
      "Docker Compose & build cache",
    ],
    priceId: { month: "", year: "" },
  },
];

export interface PaddlePlanConfigEntry {
  planId: string;
  monthlyPriceId: string | null;
  yearlyPriceId: string | null;
}

export function mergePaddleTierConfig(
  tiers: Tier[],
  apiPlans: PaddlePlanConfigEntry[] | undefined,
): Tier[] {
  const byId = new Map((apiPlans ?? []).map((entry) => [entry.planId, entry]));
  return tiers.map((tier) => {
    const remote = byId.get(tier.planId);
    return {
      ...tier,
      priceId: {
        month: remote?.monthlyPriceId || tier.priceId.month,
        year: remote?.yearlyPriceId || tier.priceId.year,
      },
    };
  });
}
