export type Plan = {
  id: string;
  /** Aylık ödemede ₺/ay */
  monthly: number;
  /** Yıllık ödemede ₺/ay karşılığı */
  yearly: number;
  popular?: boolean;
};

export const PLANS: Plan[] = [
  {
    id: "baslangic",
    monthly: 49,
    yearly: 39,
    highlights: [
    ],
  },
  {
    id: "profesyonel",
    monthly: 129,
    yearly: 99,
    popular: true,
    highlights: [
    ],
  },
  {
    id: "isletme",
    monthly: 279,
    yearly: 219,
    highlights: [
    ],
  },
  {
    id: "kurumsal",
    monthly: 649,
    yearly: 499,
    highlights: [
    ],
  },
];


export type ComparisonGroup = {
  rows: Array<{
    /** PLANS ile aynı sırada: Başlangıç, Profesyonel, İşletme, Kurumsal */
    values: [ComparisonValue, ComparisonValue, ComparisonValue, ComparisonValue];
  }>;
};

export const COMPARISON_GROUPS: ComparisonGroup[] = [
  {
    rows: [
    ],
  },
  {
    rows: [
    ],
  },
  {
    rows: [
    ],
  },
  {
    rows: [
    ],
  },
  {
    rows: [
    ],
  },
];


}
