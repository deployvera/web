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
  customerId: "DV-104928",
  memberSince: "12 Mart 2024",
};

export type ServiceStatus = "active" | "pending" | "suspended";

/**
 * Hizmet türü. Detay ekranı buna göre farklı paneller gösterir:
 * paylaşımlı barındırmada cPanel, VPS'te konsol/IP/yeniden başlatma,
 * konteynerde Git deposu ve derleme kaydı.
 */
export type ServiceKind = "shared" | "vps" | "container";

export type Service = {
  id: string;
  kind: ServiceKind;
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
  /** VPS ve konteyner hizmetlerinde dolu. */
  cpu?: string;
  ram?: string;
  /** Yalnızca VPS: ayrılmış IP ve işletim sistemi. */
  ipv4?: string;
  os?: string;
  /** Yalnızca konteyner: bağlı Git deposu. */
  repo?: string;
};

export const SERVICES: Service[] = [
  {
    id: "srv-1042",
    kind: "shared",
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
    kind: "shared",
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
    kind: "shared",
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
    id: "vps-2210",
    kind: "vps",
    name: "Sanal Sunucu — VPS 4",
    plan: "vps-4",
    domain: "api.example.org",
    status: "active",
    location: "İstanbul",
    renewsAt: "22 Kasım 2026",
    price: 459,
    diskUsed: 61,
    diskTotal: 160,
    bandwidthUsed: 1840,
    bandwidthTotal: 8192,
    cpu: "4 vCPU",
    ram: "8 GB",
    ipv4: "185.62.XX.114",
    os: "Ubuntu 24.04 LTS",
  },
  {
    id: "cnt-3055",
    kind: "container",
    name: "Konteyner — Standart",
    plan: "container-standard",
    domain: "panel.example.org",
    status: "active",
    location: "Frankfurt",
    renewsAt: "5 Ocak 2027",
    price: 189,
    diskUsed: 4.2,
    diskTotal: 25,
    bandwidthUsed: 220,
    bandwidthTotal: 2048,
    cpu: "2 vCPU",
    ram: "4 GB",
    repo: "workspace/panel",
  },
];

/** Rozet renkleri — panel genelinde tutarlı olsun diye tek yerde. */
export const STATUS_TONES: Record<string, string> = {
  active: "bg-success/12 text-success border-success/25",
  paid: "bg-success/12 text-success border-success/25",
  succeeded: "bg-success/12 text-success border-success/25",
  running: "bg-success/12 text-success border-success/25",
  live: "bg-success/12 text-success border-success/25",
  closed: "bg-elev text-fg-muted border-line",
  pending: "bg-warning/12 text-warning border-warning/25",
  pending_verification: "bg-warning/12 text-warning border-warning/25",
  queued: "bg-warning/12 text-warning border-warning/25",
  provisioning: "bg-blue/12 text-blue border-blue/25",
  building: "bg-blue/12 text-blue border-blue/25",
  starting: "bg-blue/12 text-blue border-blue/25",
  in_progress: "bg-blue/12 text-blue border-blue/25",
  expiring: "bg-warning/12 text-warning border-warning/25",
  answered: "bg-warning/12 text-warning border-warning/25",
  open: "bg-accent/12 text-accent border-accent/25",
  unpaid: "bg-danger/12 text-danger border-danger/25",
  failed: "bg-danger/12 text-danger border-danger/25",
  banned: "bg-danger/12 text-danger border-danger/25",
  suspended: "bg-danger/12 text-danger border-danger/25",
  stopped: "bg-elev text-fg-muted border-line",
  cancelled: "bg-elev text-fg-muted border-line",
  terminated: "bg-elev text-fg-muted border-line",
  deleted: "bg-elev text-fg-muted border-line",
  refunded: "bg-elev text-fg-muted border-line",
};
