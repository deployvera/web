/**
 * Panel ekranlarını beslemek için örnek veriler.
 * TODO: Gerçek API bağlandığında bu modül yerine loader'lar kullanılacak.
 */

export const ACCOUNT = {
  firstName: "Demo",
  lastName: "User",
  username: "demo",
  email: "yusuf@ornek.com",
  phone: "+90 5XX XXX XX XX",
  company: "Örnek Yazılım",
  memberSince: "12 Mart 2024",
};

export type ServiceStatus = "active" | "pending" | "suspended";

export type Service = {
  id: string;
  name: string;
  plan: string;
  domain: string;
  status: ServiceStatus;
  location: string;
  renewsAt: string;
  price: number;
  diskUsed: number;
  diskTotal: number;
  bandwidthUsed: number;
  bandwidthTotal: number;
};

export const SERVICES: Service[] = [
  {
    id: "srv-1042",
    name: "Profesyonel Hosting",
    plan: "profesyonel",
    domain: "example.org",
    status: "active",
    location: "İstanbul",
    renewsAt: "14 Ekim 2026",
    price: 99,
    diskUsed: 18.4,
    diskTotal: 50,
    bandwidthUsed: 412,
    bandwidthTotal: 1024,
  },
  {
    id: "srv-1043",
    name: "Başlangıç Hosting",
    plan: "baslangic",
    domain: "blog.example.org",
    status: "active",
    location: "Frankfurt",
    renewsAt: "3 Aralık 2026",
    price: 39,
    diskUsed: 2.1,
    diskTotal: 10,
    bandwidthUsed: 34,
    bandwidthTotal: 100,
  },
  {
    id: "srv-1051",
    name: "İşletme Hosting",
    plan: "isletme",
    domain: "magaza.example.org",
    status: "pending",
    location: "İstanbul",
    renewsAt: "—",
    price: 219,
    diskUsed: 0,
    diskTotal: 150,
    bandwidthUsed: 0,
    bandwidthTotal: 5120,
  },
  {
    status: "active",
  },
  {
    status: "active",
  },
];

/** Rozet renkleri — panel genelinde tutarlı olsun diye tek yerde. */
export const STATUS_TONES: Record<string, string> = {
  closed: "bg-elev text-fg-muted border-line",
  refunded: "bg-elev text-fg-muted border-line",
};
