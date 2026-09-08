/**
 * Ürün kataloğu — hem landing'deki "Hizmetlerimiz" menüsünü hem de panel
 * içindeki satın alma ekranını besler. Tek kaynak olduğu için iki yerde
 * fiyat/özellik ayrışması olmuyor.
 *
 * TODO: Gerçek API bağlandığında bu modül yerine loader'lar kullanılacak.
 */

import type { Localized } from "../i18n/config";


/** İkon bileşeni yerine anahtar tutulur; eşleme arayüz katmanında yapılır. */
export type ProductIcon =
  | "shared"
  | "vps"
  | "vds"
  | "container"
  | "domain"
  | "cloud";

export type ProductPackage = {
  id: string;
  name: Localized;
  /** ₺/ay — aylık ödemede */
  monthly: number;
  /** ₺/ay — yıllık ödemede */
  yearly: number;
  popular?: boolean;
  specs: Localized[];
};

export type ProductCategory = {
  id: string;
  icon: ProductIcon;
  name: Localized;
  tagline: Localized;
  /** Menüde ve satın alma ekranında gösterilen kısa açıklama. */
  description: Localized;
  /** Bu kategoriye özel öne çıkan not (ör. Docker vurgusu). */
  highlight?: Localized;
  /** Landing'de gidilecek bölüm ya da sayfa. */
  href: string;
  packages: ProductPackage[];
};

/** Docker vurgusu — VPS ve VDS kategorilerinde tekrar eder. */
const DOCKER_NOTE = L(
  "Docker ve Docker Compose kurulu gelir. Projenizi konteynerle dağıtın, sunucu yönetimini bize bırakın.",
  "Ships with Docker and Docker Compose. Deploy your project in containers and leave server management to us.",
);

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  {
    id: "shared",
    icon: "shared",
    description: L(
      "cPanel, ücretsiz SSL ve otomatik yedeklerle sunucu bilgisi gerektirmeyen barındırma.",
      "Hosting that needs no server knowledge — cPanel, free SSL and automatic backups.",
    ),
    href: "/hosting",
    packages: [
      {
        id: "baslangic",
        monthly: 49,
        yearly: 39,
        specs: [
        ],
      },
      {
        id: "profesyonel",
        monthly: 129,
        yearly: 99,
        popular: true,
        specs: [
        ],
      },
      {
        id: "isletme",
        monthly: 279,
        yearly: 219,
        specs: [
        ],
      },
    ],
  },
  {
    id: "container",
    icon: "container",
    tagline: L(
      "Git'e bağlayın, biz dağıtalım",
      "Connect Git, we deploy",
    ),
    description: L(
    ),
    highlight: L(
      "Sunucu kurmak istemiyorsanız doğru yer burası.",
      "If you don't want to set up a server, this is the one.",
    ),
    href: "/docker",
    packages: [
      {
        id: "container-basic",
        specs: [
        ],
      },
      {
        id: "container-standard",
        popular: true,
        specs: [
        ],
      },
      {
        id: "container-pro",
        specs: [
        ],
      },
    ],
  },
  {
    id: "vps",
    icon: "vps",
    description: L(
      "Paylaşılan donanım üzerinde ayrılmış kaynak. Kendi yığınınızı kurun; Docker hazır gelir.",
      "Dedicated resources on shared hardware. Install your own stack — Docker comes ready.",
    ),
    highlight: DOCKER_NOTE,
    href: "/vps",
    packages: [
      {
        id: "vps-2",
        monthly: 289,
        yearly: 229,
        specs: [
        ],
      },
      {
        id: "vps-4",
        monthly: 579,
        yearly: 459,
        popular: true,
        specs: [
        ],
      },
      {
        id: "vps-8",
        monthly: 1090,
        yearly: 869,
        specs: [
        ],
      },
    ],
  },
  {
    id: "vds",
    icon: "vds",
    description: L(
      "Sanal ortamda size ayrılmış yüksek kaynaklar. Yoğun iş yükleri, veritabanları ve kararlı performans gereksinimleri için.",
      "High resources reserved for you in a virtual environment. For heavy workloads, databases and consistent performance.",
    ),
    highlight: DOCKER_NOTE,
    href: "/vds",
    packages: [
      {
        id: "vds-start",
        monthly: 2490,
        yearly: 1990,
        specs: [
        ],
      },
      {
        id: "vds-pro",
        monthly: 4290,
        yearly: 3490,
        popular: true,
        specs: [
        ],
      },
      {
        id: "vds-max",
        monthly: 7900,
        yearly: 6490,
        specs: [
        ],
      },
    ],
  },
  {
    id: "domain",
    icon: "domain",
    description: L(
      "Uzantıları anında sorgulayın, isim sunucuları kayıttan hemen sonra otomatik ayarlansın.",
      "Check availability instantly; nameservers are configured automatically right after registration.",
    ),
    href: "/clientarea/domains/register",
    packages: [
      {
        id: "domain-com",
        monthly: 35,
        yearly: 419,
        specs: [
        ],
      },
      {
        id: "domain-comtr",
        monthly: 24,
        yearly: 289,
        popular: true,
        specs: [
        ],
      },
      {
        id: "domain-dev",
        monthly: 44,
        yearly: 529,
        specs: [
        ],
      },
    ],
  },
];

export function findCategory(id: string): ProductCategory | undefined {
  return PRODUCT_CATEGORIES.find((category) => category.id === id);
}
