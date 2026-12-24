/**
 * Git ile dağıtım (Docker konteyner) verileri.
 *
 * Ürün fikri: müşteri VPS kiralayıp Docker kurmak, güvenlik duvarı
 * yapılandırmak, reverse proxy ve SSL ile uğraşmak yerine GitHub deposunu
 * bağlıyor; push ettiğinde imaj derlenip yayına alınıyor. Panelde gördüğü
 * şey bu: hangi commit yayında, derleme kaydı ne diyor, ortam değişkenleri
 * neler.
 *
 * TODO: Gerçek API bağlandığında bu modül yerine loader'lar kullanılacak.
 */

export type DeploymentStatus = "live" | "building" | "failed" | "queued";

export type Build = {
  id: string;
  commit: string;
  message: string;
  author: string;
  branch: string;
  status: DeploymentStatus;
  startedAt: string;
  /** Saniye cinsinden; hâlâ derleniyorsa undefined. */
  duration?: number;
};

export type Deployment = {
  id: string;
  name: string;
  repo: string;
  branch: string;
  /** Depoda Dockerfile yoksa otomatik algılanan yapı paketi. */
  runtime: string;
  domain: string;
  region: string;
  status: DeploymentStatus;
  /** Yayındaki sürümün commit'i. */
  liveCommit: string;
  lastDeployedAt: string;
  autoDeploy: boolean;
  instances: number;
  cpu: string;
  ram: string;
  monthlyPrice: number;
  envCount: number;
  builds: Build[];
};

export const DEPLOYMENTS: Deployment[] = [
  {
    id: "dep-panel",
    name: "workspace-panel",
    repo: "workspace/panel",
    branch: "main",
    runtime: "Dockerfile",
    domain: "panel.example.org",
    region: "Frankfurt",
    status: "live",
    liveCommit: "8f2a1c4",
    lastDeployedAt: "2 saat önce",
    autoDeploy: true,
    instances: 2,
    cpu: "2 vCPU",
    ram: "4 GB",
    monthlyPrice: 189,
    envCount: 11,
    builds: [
      {
        id: "bld-4410",
        commit: "8f2a1c4",
        message: "fatura dökümüne KDV satırı eklendi",
        author: "demo",
        branch: "main",
        status: "live",
        startedAt: "2 saat önce",
        duration: 74,
      },
      {
        id: "bld-4402",
        commit: "1d93b70",
        message: "sipariş formu doğrulaması",
        author: "demo",
        branch: "main",
        status: "live",
        startedAt: "dün 18:40",
        duration: 81,
      },
      {
        id: "bld-4391",
        commit: "c07e5aa",
        message: "bağımlılıklar güncellendi",
        author: "ekip-bot",
        branch: "main",
        status: "failed",
        startedAt: "dün 15:12",
        duration: 39,
      },
    ],
  },
  {
    id: "dep-api",
    name: "workspace-api",
    repo: "workspace/api",
    branch: "main",
    runtime: "Node.js 22 (otomatik algılandı)",
    domain: "api.example.org",
    region: "İstanbul",
    status: "building",
    liveCommit: "b41f7e2",
    lastDeployedAt: "şimdi derleniyor",
    autoDeploy: true,
    instances: 3,
    cpu: "2 vCPU",
    ram: "4 GB",
    monthlyPrice: 189,
    envCount: 18,
    builds: [
      {
        id: "bld-7781",
        commit: "3ac9d15",
        message: "webhook yeniden deneme mantığı",
        author: "demo",
        branch: "main",
        status: "building",
        startedAt: "1 dakika önce",
      },
      {
        id: "bld-7774",
        commit: "b41f7e2",
        message: "sağlık kontrolü uç noktası",
        author: "demo",
        branch: "main",
        status: "live",
        startedAt: "3 gün önce",
        duration: 112,
      },
    ],
  },
  {
    id: "dep-blog",
    name: "workspace-blog",
    repo: "workspace/blog",
    branch: "production",
    runtime: "Dockerfile",
    domain: "blog.example.org",
    region: "Frankfurt",
    status: "live",
    liveCommit: "e5c0b83",
    lastDeployedAt: "6 gün önce",
    autoDeploy: false,
    instances: 1,
    cpu: "1 vCPU",
    ram: "2 GB",
    monthlyPrice: 99,
    envCount: 4,
    builds: [
      {
        id: "bld-2203",
        commit: "e5c0b83",
        message: "yazı şablonu yenilendi",
        author: "demo",
        branch: "production",
        status: "live",
        startedAt: "6 gün önce",
        duration: 58,
      },
    ],
  },
];

/**
 * Derleme kaydı. Gerçek bir derleyicinin çıktısı gibi İngilizce: bu metinler
 * arayüz değil, makine çıktısıdır — dile göre çevrilmez.
 */
export const BUILD_LOG: string[] = [
  "==> Fetching repository: github.com/workspace/panel (main)",
  "==> Commit 8f2a1c4 — fatura dökümüne KDV satırı eklendi",
  "==> Dockerfile found, building image",
  "[1/5] FROM node:22-alpine",
  "[2/5] COPY package.json package-lock.json ./",
  "[3/5] RUN npm ci --omit=dev            (cached, 0.4s)",
  "[4/5] COPY . .",
  "[5/5] RUN npm run build                (38.2s)",
  "==> Image built: 142 MB (layer cache 71% hit)",
  "==> Health check: GET /healthz -> 200 OK",
  "==> Switching traffic to new revision (zero downtime)",
  "==> Live: https://panel.example.org (74s)",
];

export const DEPLOYMENT_STATUS_TONES: Record<DeploymentStatus, string> = {
  live: "bg-success/12 text-success border-success/25",
  building: "bg-blue/12 text-blue border-blue/25",
  queued: "bg-warning/12 text-warning border-warning/25",
  failed: "bg-danger/12 text-danger border-danger/25",
};

export function findDeployment(id: string): Deployment | undefined {
  return DEPLOYMENTS.find((deployment) => deployment.id === id);
}
