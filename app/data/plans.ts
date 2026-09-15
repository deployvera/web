import { formatNumber, type Language, type Localized } from "../i18n/config";

/** Kısa yardımcı: üç dilli metni tek satırda yazmak için. */

export type Plan = {
  id: string;
  name: Localized;
  tagline: Localized;
  /** Aylık ödemede ₺/ay */
  monthly: number;
  /** Yıllık ödemede ₺/ay karşılığı */
  yearly: number;
  popular?: boolean;
  highlights: Localized[];
};

export const PLANS: Plan[] = [
  {
    id: "baslangic",
    tagline: L(
      "İlk siteniz ve kişisel projeleriniz için",
      "For your first site and personal projects",
    ),
    monthly: 49,
    yearly: 39,
    highlights: [
    ],
  },
  {
    id: "profesyonel",
    tagline: L(
      "Büyüyen siteler için en çok tercih edilen",
      "The most popular choice for growing sites",
    ),
    monthly: 129,
    yearly: 99,
    popular: true,
    highlights: [
    ],
  },
  {
    id: "isletme",
    tagline: L(
      "E-ticaret ve yoğun trafikli projeler",
      "E-commerce and high-traffic projects",
    ),
    monthly: 279,
    yearly: 219,
    highlights: [
    ],
  },
  {
    id: "kurumsal",
    tagline: L(
      "Ayrılmış kaynak ve SLA garantisi",
      "Dedicated resources with an SLA guarantee",
    ),
    monthly: 649,
    yearly: 499,
    highlights: [
    ],
  },
];

export type ComparisonValue = boolean | Localized;

export type ComparisonGroup = {
  title: Localized;
  rows: Array<{
    label: Localized;
    /** PLANS ile aynı sırada: Başlangıç, Profesyonel, İşletme, Kurumsal */
    values: [ComparisonValue, ComparisonValue, ComparisonValue, ComparisonValue];
  }>;
};

/** Sık tekrar eden değerler. */

export const COMPARISON_GROUPS: ComparisonGroup[] = [
  {
    rows: [
      {
        values: [num("1"), num("10"), num("50"), UNLIMITED],
      },
      {
        values: [num("10 GB"), num("50 GB"), num("150 GB"), num("400 GB")],
      },
      {
        values: [
          num("100 GB"),
          num("1 TB"),
          num("5 TB"),
        ],
      },
      {
        values: [num("2"), num("25"), UNLIMITED, UNLIMITED],
      },
      {
        values: [num("5"), num("50"), UNLIMITED, UNLIMITED],
      },
      {
        values: [false, false, num("2 vCPU / 4 GB"), num("4 vCPU / 8 GB")],
      },
    ],
  },
  {
    rows: [
      {
        values: [true, true, true, true],
      },
      {
        values: [true, true, true, true],
      },
      {
        values: [false, true, true, true],
      },
      {
        values: [false, false, true, true],
      },
      {
        values: [
        ],
      },
    ],
  },
  {
    rows: [
      {
        values: [true, true, true, true],
      },
      {
        values: [
        ],
      },
      {
        values: [
        ],
      },
      {
        values: [false, true, true, true],
      },
      {
        values: [
        ],
      },
      {
        values: [false, true, true, true],
      },
    ],
  },
  {
    rows: [
      {
        values: [true, true, true, true],
      },
      {
        values: [false, false, true, true],
      },
      {
        values: [
          num("PHP"),
          num("PHP + Node"),
        ],
      },
      {
        values: [num("2"), num("20"), UNLIMITED, UNLIMITED],
      },
    ],
  },
  {
    rows: [
      {
        values: [true, true, true, true],
      },
      {
        label: L(
          "Otomatik proje algılama ve kurulum",
          "Automatic project detection and setup",
        ),
        values: [true, true, true, true],
      },
      {
        values: [false, false, true, true],
      },
      {
        values: [
          false,
          false,
        ],
      },
      {
        values: [false, false, false, true],
      },
    ],
  },
];

export function formatPrice(value: number, lang: Language = "tr", currency = "TRY"): string {
  return `${symbol}${formatNumber(value, lang)}`;
}

export const currencyForCountry = (country?: string | null) =>
  ["tr", "turkey", "turkiye", "türkiye"].includes(String(country || "").trim().toLocaleLowerCase("tr-TR"))
    ? "TRY"
    : "USD";

/**
 * Yıllık ödemede en yüksek indirim oranı — pazarlama rozetinde gösterilir.
 * Sabit bir sayı yazmak yerine veriden hesaplanıyor: fiyatlar değişince
 * rozet kendiliğinden doğru kalır. Aşağı yuvarlanır, böylece hiçbir zaman
 * gerçekte verilenden fazlası vaat edilmez.
 */
export function maxYearlyDiscount(): number {
  return Math.floor(
    Math.max(...PLANS.map((plan) => (1 - plan.yearly / plan.monthly) * 100)),
  );
}
