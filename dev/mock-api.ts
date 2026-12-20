import type { IncomingMessage } from "node:http";
import type { Plugin } from "vite";

/**
 * Yalnızca yerel önizleme: VITE_MOCK_API=true iken `npm run dev` /api isteklerine sahte veri döner.
 * apply:"serve" olduğu için derlemeye girmez; yalnız loopback isteklerine yanıt verir.
 * Giriş: demo@deployvera.test / herhangi bir şifre. "admin@" ile başlayan e-posta role:"admin" alır.
 */
type Json = Record<string, unknown>;
type Route = [RegExp, (match: RegExpMatchArray, body: Json) => Json];

const LOOPBACK = ["127.0.0.1", "::1", "::ffff:127.0.0.1"];
const NOW = "2026-12-10T09:00:00.000Z";
const EDGE_TARGET = "edge.apps.deployvera.test";

const profile = {
  address: null, has_address: false, city: null, country: null, zip: null,
  birthdate: null, has_birthdate: false, gender: null, has_gender: false,
  has_phone: false, phone: null, phone_verified: false, social_security_number: null,
  has_identity_record: false, build_failure_notifications: true, discount_percent: 0,
};

function userFor(email: string) {
  // Yalnız yerel önizleme: demo hesabı da yönetim panelini görebilsin.
  const isAdmin = email.startsWith("admin@") || email.startsWith("demo@");
  return {
    ...profile,
    id: isAdmin ? "mock-admin" : "mock-user",
    email,
    name: isAdmin ? "Admin" : "Demo",
    surname: isAdmin ? "Yönetici" : "Kullanıcı",
    role: isAdmin ? "admin" : "user",
    status: "ACTIVE",
    email_verified: true,
    created_at: "2026-10-01T00:00:00.000Z",
  };
}

// Oturum kullanıcısı girişte değişir; bu yalnız geliştirme sahtesi, gerçek veri değil.
let sessionUser = userFor("demo@deployvera.test");

const plan = {
  id: "mock-plan", category: "container", kind: "CONTAINER", active: true, app_quota: 3,
  name: { tr: "Başlangıç", en: "Starter", zh: "入门", de: "Starter", fr: "Démarrage" },
  monthly_price: "9.00", yearly_price: "90.00", yearly_total: "90.00", currency: "USD",
  cpu_limit: "1", memory_mb: 2048, disk_gb: 20, trial_days: null,
};

const service = {
  id: "mock-svc", plan_id: "mock-plan", label: "Demo Paket", status: "ACTIVE", plan_kind: "CONTAINER",
  billing_cycle: "MONTHLY", unit_price: "9.00", discount_percent: "0", currency: "USD",
  cpu_limit: "1", memory_mb: 2048, disk_gb: 20, app_quota: 3, deployment_count: 2,
  started_at: "2026-11-01T00:00:00Z", period_ends_at: "2027-01-01T00:00:00Z", created_at: "2026-11-01T00:00:00Z",
  plan_name: plan.name, plan_category: "container", payment_provider: "MANUAL",
  is_trial: false, resource_pool_state: "DISABLED", disk_pool_state: "DISABLED",
};

const MINUTES_AGO = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString();
const deployment = {
  id: "mock-dep-1", service_id: "mock-svc", name: "Demo Uygulama", source_provider: "GITHUB",
  repo_url: "https://github.com/example/demo", branch: "main", build_pack: "nixpacks", port: 3000,
  domain: "demo.apps.deployvera.test", custom_domain: null, public_domain: null,
  status: "LIVE", exposure: "PUBLIC", auto_deploy: true,
  latest_build: { id: "mock-build-1", status: "finished", commit: "a1b2c3d", commitMessage: "feat: ödeme sayfasına taksit seçeneği", createdAt: MINUTES_AGO(9), startedAt: MINUTES_AGO(8), finishedAt: MINUTES_AGO(6.8) },
  last_deployed_at: NOW, last_error: null, created_at: "2026-11-02T00:00:00Z",
  service_status: "ACTIVE", service_is_trial: false, service_payment_overdue: false,
};
const blog = {
  ...deployment, id: "mock-dep-2", name: "Blog", status: "BUILDING",
  domain: "blog.apps.deployvera.test", latest_build: { id: "mock-build-2", status: "BUILDING", commit: "d4e5f6a", createdAt: NOW, finishedAt: null },
  last_deployed_at: null,
};
const personal = { ...service, id: "mock-svc-2", label: "Kişisel", plan_id: "mock-plan", app_quota: 3, deployment_count: 2 };
const stockApi = {
  ...deployment, id: "mock-dep-3", name: "Stok API", repo_url: "https://github.com/example/stok-api", build_pack: "dockerfile", port: 8080,
  domain: "stok.apps.deployvera.test", custom_domain: "api.ornek-sirket.test",
  latest_build: { id: "mock-build-3", status: "finished", commit: "7c9e01b", commitMessage: "fix: sayım raporunda depo filtresi", createdAt: MINUTES_AGO(190), startedAt: MINUTES_AGO(189), finishedAt: MINUTES_AGO(186.5) },
};
const worker = {
  ...deployment, id: "mock-dep-4", service_id: "mock-svc-2", name: "Haftalık Bülten", repo_url: "https://github.com/example/bulten", build_pack: "railpack",
  domain: "bulten.apps.deployvera.test", status: "FAILED", last_error: "npm ERR! Missing script: \"start\"",
  latest_build: { id: "mock-build-4", status: "failed", commit: "e41f2aa", commitMessage: "chore: bağımlılıkları güncelle", createdAt: MINUTES_AGO(40), startedAt: MINUTES_AGO(39), finishedAt: MINUTES_AGO(38.2) },
};
const site = {
  ...deployment, id: "mock-dep-5", service_id: "mock-svc-2", name: "Kişisel Site", repo_url: "https://github.com/example/site", build_pack: "static",
  domain: "site.apps.deployvera.test",
  latest_build: { id: "mock-build-5", status: "finished", commit: "0b3d9f4", commitMessage: "docs: hakkımda sayfası", createdAt: MINUTES_AGO(2900), startedAt: MINUTES_AGO(2899), finishedAt: MINUTES_AGO(2898.6) },
};
const deployments = [deployment, blog, stockApi, worker, site];

const databases = [{
  id: "mock-db-1", service_id: "mock-svc", name: "Demo Veritabanı", engine: "POSTGRESQL",
  database_name: "demo", status: "RUNNING", created_at: "2026-11-03T00:00:00Z", updated_at: NOW,
  service_label: "Demo Paket", service_status: "ACTIVE",
  internal_endpoint: { host: "demo-db.internal", port: 5432, address: "demo-db.internal:5432", scope: "SERVICE" },
}];
const connections = [{
  id: "mock-conn-1", service_id: "mock-svc", deployment_id: null, label: "Harici veritabanı",
  engine: "pgsql", database_name: "demo_ext", created_at: "2026-11-04T00:00:00Z",
}];

const invoices = [
  {
    id: "mock-inv-1", number: "DV-2026-0001", status: "PAID", billing_kind: "INITIAL", currency: "USD",
    subtotal: "9.00", tax_rate: "0", tax_amount: "0.00", total: "9.00",
    period_start: "2026-11-01", period_end: "2026-12-01", issued_at: "2026-11-01T00:00:00Z",
    due_at: "2026-11-08T00:00:00Z", paid_at: "2026-11-02T10:00:00Z", service_id: "mock-svc",
    service_label: "Demo Paket", description: "Demo Paket - Kasım", external_number: null,
    lines: [{ id: "mock-line-1", description: "Demo Paket - Kasım", quantity: 1, unit_price: "9.00", total: "9.00", sort_order: 0 }],
    payments: [{ id: "mock-pay-1", amount: "9.00", currency: "USD", method: "TRANSFER", provider: "MANUAL", status: "SUCCEEDED", paid_at: "2026-11-02T10:00:00Z" }],
  },
  {
    id: "mock-inv-2", number: "DV-2026-0002", status: "UNPAID", billing_kind: "RENEWAL", currency: "USD",
    subtotal: "9.00", tax_rate: "0", tax_amount: "0.00", total: "9.00",
    period_start: "2026-12-01", period_end: "2027-01-01", issued_at: "2026-12-01T00:00:00Z",
    due_at: "2026-12-15T00:00:00Z", paid_at: null, service_id: "mock-svc",
    service_label: "Demo Paket", description: "Demo Paket - Aralık", external_number: null,
    lines: [{ id: "mock-line-2", description: "Demo Paket - Aralık", quantity: 1, unit_price: "9.00", total: "9.00", sort_order: 0 }],
    payments: [],
  },
];
const invoiceSummaries = invoices.map(({ lines: _lines, payments: _payments, ...summary }) => summary);

const ticketMessage = (id: string, ticketId: string, role: "CUSTOMER" | "SUPPORT", body: string, at: string) => ({
  id, ticket_id: ticketId, sender_id: role === "CUSTOMER" ? "mock-user" : "mock-support",
  sender_role: role, author_name: role === "CUSTOMER" ? "Demo" : "DeployVera Destek", body, created_at: at, attachments: [],
});
const tickets = [
  {
    id: "mock-tkt-1", number: "1001", user_id: "mock-user", department: "TECHNICAL", priority: "NORMAL",
    subject: "Uygulama yeniden başlamıyor", status: "WAITING_SUPPORT", created_at: "2026-12-05T08:00:00Z",
    updated_at: "2026-12-08T10:00:00Z", service_id: "mock-svc", service_label: "Demo Paket",
    deployment_id: "mock-dep-1", deployment_name: "Demo Uygulama", message_count: "2", source: "CUSTOMER", labels: [],
    messages: [
      ticketMessage("mock-msg-1", "mock-tkt-1", "CUSTOMER", "Son dağıtımdan sonra uygulama açılmıyor.", "2026-12-05T08:00:00Z"),
      ticketMessage("mock-msg-2", "mock-tkt-1", "SUPPORT", "Günlükleri inceliyoruz, kısa süre içinde dönüş yapacağız.", "2026-12-08T10:00:00Z"),
    ],
  },
  {
    id: "mock-tkt-2", number: "1002", user_id: "mock-user", department: "BILLING", priority: "LOW",
    subject: "Fatura adresi güncellemesi", status: "WAITING_CUSTOMER", created_at: "2026-12-02T12:00:00Z",
    updated_at: "2026-12-03T09:00:00Z", service_id: "mock-svc", service_label: "Demo Paket",
    deployment_id: null, deployment_name: null, message_count: "1", source: "CUSTOMER", labels: [],
    messages: [ticketMessage("mock-msg-3", "mock-tkt-2", "SUPPORT", "Lütfen güncel adres bilgisini profil sayfanızdan doğrulayın.", "2026-12-03T09:00:00Z")],
  },
  {
    id: "mock-tkt-3", number: "998", user_id: "mock-user", department: "SALES", priority: "NORMAL",
    subject: "Paket yükseltme sorusu", status: "CLOSED", created_at: "2026-11-20T10:00:00Z",
    updated_at: "2026-11-21T10:00:00Z", closed_at: "2026-11-21T10:00:00Z", service_id: null, service_label: null,
    deployment_id: null, deployment_name: null, message_count: "1", source: "CUSTOMER", labels: [],
    messages: [ticketMessage("mock-msg-4", "mock-tkt-3", "CUSTOMER", "Üst pakete geçmek için ne yapmalıyım?", "2026-11-20T10:00:00Z")],
  },
];
const ticketSummaries = tickets.map(({ messages: _messages, ...summary }) => summary);

const domains = [
  {
    id: "mock-dom-1", domain: "demo-sirket.test", status: "VERIFIED", baseLabel: null,
    wildcardName: "*.demo-sirket.test", autoAssign: false, wildcardReady: null, wildcardCheckedAt: null,
    verifiedAt: "2026-11-05T00:00:00Z", registrationId: null, createdAt: "2026-11-05T00:00:00Z", records: [], projects: [],
  },
  {
    id: "mock-dom-2", domain: "yeni-alan.test", status: "PENDING", baseLabel: null,
    wildcardName: "*.yeni-alan.test", autoAssign: false, wildcardReady: null, wildcardCheckedAt: null,
    verifiedAt: null, registrationId: null, createdAt: NOW, records: [], projects: [],
  },
];

const COUNT_KEYS = [
  "users", "active_users", "pending_users", "suspended_users", "new_users_30d", "services", "active_services",
  "pending_services", "deployments", "live_deployments", "building_deployments", "failed_deployments", "invoices",
  "unpaid_invoices", "overdue_invoices", "revenue_month", "revenue_total", "outstanding", "revenue_month_usd",
  "revenue_total_usd", "outstanding_usd", "stale_pending_users", "pilot_claimed", "pilot_remaining",
];
// Yönetim paneli sayaçları: tümü "0" metni (API tipi string); gerçek veri değil.
const adminCounts: Record<string, string> = { ...Object.fromEntries(COUNT_KEYS.map((key) => [key, "0"])), users: "12", active_users: "9", new_users_30d: "3", unpaid_invoices: "1", overdue_invoices: "1", failed_deployments: "1", live_deployments: "2" };

// Yönetim liste sayfaları için örnek kayıtlar (gerçek veri değil).
const adminUsers = [
  { id: "u1", email: "ayse@example.test", name: "Ayşe", surname: "Kaya", role: "user", status: "ACTIVE", email_verified: true, phone_verified: false, created_at: NOW, last_login_at: NOW, last_active_at: NOW, service_count: "1", github_login: "ayse", country_code: "TR", city: "İzmir" },
  { id: "u2", email: "mert@example.test", name: null, surname: null, role: "user", status: "SUSPENDED", email_verified: true, phone_verified: false, created_at: NOW, last_login_at: null, service_count: "0", github_login: null },
];
const adminTickets = [
  { id: "t1", number: "1", user_id: "u1", department: "TECHNICAL", priority: "NORMAL", subject: "Derleme hatası alıyorum", status: "WAITING_SUPPORT", created_at: NOW, updated_at: NOW, user_name: "Ayşe Kaya", user_email: "ayse@example.test" },
  { id: "t2", number: "2", user_id: "u2", department: "BILLING", priority: "NORMAL", subject: "Fatura sorusu", status: "CLOSED", created_at: NOW, updated_at: NOW, user_name: "Mert", user_email: "mert@example.test" },
];
const adminServices = [
  { id: "aaaaaaaa-1111-2222-3333-444444444444", user_id: "u1", user_email: "ayse@example.test", user_name: "Ayşe Kaya", plan_id: "starter", plan_name: { tr: "Başlangıç", en: "Starter", zh: "入门" }, plan_kind: "HOSTING", label: null, status: "ACTIVE", billing_cycle: "MONTHLY", unit_price: "9.00", currency: "USD", started_at: NOW, period_ends_at: NOW, created_at: NOW, deployment_count: "2" },
  { id: "bbbbbbbb-1111-2222-3333-444444444444", user_id: "u2", user_email: "mert@example.test", user_name: null, plan_id: "starter", plan_name: null, plan_kind: "HOSTING", label: "Deneme", status: "SUSPENDED", billing_cycle: "YEARLY", unit_price: "90.00", currency: "USD", started_at: NOW, period_ends_at: null, created_at: NOW, deployment_count: "0", is_sandbox: true },
];
const adminInvoices = [
  { id: "i1", number: "INV-1001", user_id: "u1", user_email: "ayse@example.test", status: "UNPAID", currency: "USD", subtotal: "9.00", tax_rate: "0", tax_amount: "0", total: "9.00", issued_at: NOW, due_at: NOW, paid_at: null, service_id: null, description: "Başlangıç planı" },
  { id: "i2", number: "INV-1000", user_id: "u2", user_email: "mert@example.test", status: "PAID", currency: "USD", subtotal: "9.00", tax_rate: "0", tax_amount: "0", total: "9.00", issued_at: NOW, due_at: NOW, paid_at: NOW, service_id: null, description: null },
];

const withMfa = () => String(sessionUser.email).includes("+2fa");
const session = () => ({ status: "OK", token: "mock-token", expiresInSeconds: 3600, user: sessionUser });

const findById = <T extends { id: string }>(list: T[], id: string): T | undefined => list.find((item) => item.id === id);

const routes: Route[] = [
  // Şablon/sihirbaz kurulumu: dağıtım oluşturma yanıtı (GET listesi de aynı alanları okuyabilir).
  [/^\/services\/[^/]+\/deployments$/, (_m, body) => ({ deployment: { ...deployment, id: "mock-dep-new", name: typeof body.name === "string" ? body.name : deployment.name }, deployments, buildStarted: true })],
  // Tek adımlı oluşturma: dal listesi, kök tespiti (env adları), git bağlantı durumu, DB bağlantısı.
  [/^\/deployments\/repository-branches$/, () => ({ branches: ["main", "develop"] })],
  [/^\/deployments\/inspect-repository$/, () => ({ inspection: {
    manifestFound: true, packageName: "demo-app", startScript: "node server.js", suggestedStartCommand: null, warning: null,
    detection: { packageJson: true, recommended: "nixpacks", portHint: 3000, portSource: "package", versionHints: { node: "22" },
      envNames: ["NODE_ENV", "DATABASE_URL", "JWT_SECRET", "SESSION_SECRET", "STRIPE_SECRET_KEY", "PORT"], envFile: ".env.example" },
  } })],
  [/^\/github\/status$/, () => ({ github: { configured: true, connected: true, login: "demo" } })],
  [/^\/gitlab\/status$/, () => ({ gitlab: { configured: true, connected: false, login: null } })],
  [/^\/account\/reauth$/, () => ({ token: "mock-account-reauth", expiresInSeconds: 300, mfaRequired: false })],
  [/^\/managed-databases\/[^/]+\/connection$/, () => ({ uri: "postgresql://app:mock@db.internal:5432/app", variable: "DATABASE_URL" })],
  [/^\/login$/, (_m, body) => {
    sessionUser = userFor(typeof body.email === "string" && body.email ? body.email : "demo@deployvera.test");
    // "+2fa" içeren e-posta: giriş kod ister, yönetim alanı kilitli açılır (kutulu kod girişini görmek için).
    if (withMfa()) return { status: "MFA required", code: "MFA_REQUIRED", challengeToken: "mock-challenge", expiresInSeconds: 300 };
    return session();
  }],
  [/^\/login\/mfa$/, () => session()],
  [/^\/admin\/unlock$/, () => ({ status: "Unlocked", token: "mock-unlock", expiresInSeconds: 1800 })],
  [/^\/refresh-token$/, () => session()],
  [/^\/logout$/, () => ({ status: "OK" })],
  [/^\/me$/, () => ({ status: "OK", user: sessionUser })],
  [/^\/shared-deployments$/, () => ({ deployments: [] })],
  [/^\/deployments$/, () => ({ deployments })],
  [/^\/deployments\/([^/]+)$/, (m) => ({ deployment: findById(deployments, m[1]) ?? deployment })],
  [/^\/deployments\/[^/]+\/preflight$/, () => ({ preflight: { checkedAt: NOW, mode: "enforce", blocked: false, findings: [
    { code: "start_command_dev_replaced", severity: "fix", applied: true, fix: { field: "startCommand", from: "npm run dev", to: "npm start" }, message: { tr: "Başlatma komutu geliştirme sunucusuydu; npm start ile yayınladık.", en: "The start command was a dev server; we deployed with npm start." } },
  ] } })],
  [/^\/deployments\/[^/]+\/sync$/, () => ({ deployment })],
  // Stok API is one commit behind its branch, the others are current.
  [/^\/deployments\/([^/]+)\/commit-status$/, (m) => (m[1] === "mock-dep-3"
    ? { state: "behind", latest: "9f8e7d6c5b4a", deployed: "7c9e01b" }
    : { state: "current", latest: findById(deployments, m[1])?.latest_build?.commit ?? null, deployed: findById(deployments, m[1])?.latest_build?.commit ?? null })],
  [/^\/referrals$/, () => ({ referralCode: "DEMO42", inviteUrl: "https://deployvera.com/r/DEMO42", totalInvited: 2, discountPercent: 20 })],
  [/^\/feedback$/, () => ({ eligible: true, hasLiveDeployment: true, review: null, dismissed: false, firstDeploymentId: "mock-dep-1" })],
  [/\/access$/, () => ({ role: "OWNER", view: true, deploy: true, manage: true, share: true })],
  [/\/shares$/, () => ({ shares: [] })],
  [/\/security$/, () => ({ security: { latest: null } })],
  [/\/envs$/, () => ({ envs: [] })],
  [/\/builds$/, () => ({ builds: [
    { id: "b3", status: "finished", commit: "c3c3c3c3c3c3c3c3c3c3c3c3c3c3c3c3c3c3c3c3", commitMessage: "Yeni ana sayfa", createdAt: "2026-12-18T10:00:00Z", finishedAt: "2026-12-18T10:02:00Z" },
    { id: "b2", status: "finished", commit: "b2b2b2b2b2b2b2b2b2b2b2b2b2b2b2b2b2b2b2b2", commitMessage: "Sepet düzeltmesi", createdAt: "2026-12-17T10:00:00Z", finishedAt: "2026-12-17T10:02:00Z" },
    { id: "b1", status: "finished", commit: "a1a1a1a1a1a1a1a1a1a1a1a1a1a1a1a1a1a1a1a1", commitMessage: "İlk sürüm", createdAt: "2026-12-16T10:00:00Z", finishedAt: "2026-12-16T10:02:00Z" },
  ] })],
  [/\/repository-commits$/, () => ({ commits: ["c3", "b2", "a1"].map((x, i) => ({ sha: x.repeat(20), shortSha: x.repeat(20).slice(0, 7), message: ["Yeni ana sayfa", "Sepet düzeltmesi", "İlk sürüm"][i], authorName: "Demo", authoredAt: "2026-12-1" + (8 - i) + "T10:00:00Z", url: null })) })],
  [/\/rollback-options$/, () => ({ options: [] })],
  [/\/logs$/, () => ({ logs: "" })],
  [/^\/services\/[^/]+\/error-tracking$/, () => ({ eligible: true, reason: null, enabled: false, status: null, dsn: null, ingestRateLimit: null, retentionDays: 30 })],
  [/^\/services$/, () => ({ services: [service, personal] })],
  [/^\/services\/[^/]+$/, () => ({ service, deployments })],
  [/^\/services\/[^/]+\/deployments$/, () => ({ deployments })],
  [/^\/services\/[^/]+\/managed-databases$/, (_m, body) => ({ databases, quota: { used: databases.length, limit: 3 }, database: { ...databases[0], id: "mock-db-new", name: typeof body.name === "string" ? body.name : "app-db" } })],
  [/^\/managed-databases$/, () => ({ databases, quotaPerService: 3 })],
  [/^\/managed-databases\/[^/]+\/backups$/, () => ({ schedules: [], executions: [], fetchedAt: NOW })],
  [/^\/services\/[^/]+\/database-connections$/, () => ({ connections })],
  [/^\/database-connections$/, () => ({ connections })],
  [/^\/plans/, () => ({ plans: [plan], founderOffer: { total: 100, claimed: 12, remaining: 88, discount_percent: "10" } })],
  [/^\/invoices$/, () => ({ invoices: invoiceSummaries })],
  [/^\/invoices\/([^/]+)$/, (m) => ({ invoice: findById(invoices, m[1]) ?? invoices[0] })],
  [/^\/tickets$/, () => ({ tickets: ticketSummaries })],
  [/^\/tickets\/([^/]+)$/, (m) => ({ ticket: findById(tickets, m[1]) ?? tickets[0] })],
  [/^\/account-domains$/, () => ({ edgeTarget: EDGE_TARGET, domains })],
  [/^\/measurement\/consent$/, () => ({ choice: "necessary", policyVersion: null })],
  [/^\/sessions$/, () => ({ sessions: [] })],
  [/^\/login-events$/, () => ({ events: [] })],
  [/^\/password-policy$/, () => ({ expired: false, mustChange: false, daysLeft: null, enabled: false, maxAgeDays: 180, hardMaxAgeDays: 365, minLength: 8 })],
  [/^\/mfa$/, () => ({ exists: false, enabled: false, recoveryLeft: 0 })],
  [/^\/me\/approvals$/, () => ({ approvals: [] })],
  [/^\/me\/oauth-grants$/, () => ({ grants: [] })],
  [/^\/me\/access-tokens$/, () => ({ tokens: [], mfaRequired: false })],
  [/^\/admin\/unlock$/, () => ({ token: "mock-admin-unlock", expiresInSeconds: 1800 })],
  [/^\/admin\/lock$/, () => ({ status: "OK" })],
  [/^\/admin\/reauth$/, () => ({ token: "mock-admin-reauth", expiresInSeconds: 300, view: { token: "mock-admin-view", expiresInSeconds: 300 } })],
  [/^\/admin\/overview$/, () => ({ counts: adminCounts, fx: null })],
  [/^\/admin\/resource-usage$/, () => ({ report: { range: "1h", intervalMinutes: 5, latestAt: NOW, stale: false, systemName: "DeployVera", cpuCount: 4, host: { at: NOW, cpuPercent: 18, memoryMb: 3200, totalMemoryMb: 7936, swapUsedMb: 0, load: [0.9, 1.1, 1.0] }, hostTimeline: [], customers: [], resources: [], unmapped: [] } })],
  [/^\/admin\/users$/, () => ({ users: adminUsers })],
  [/^\/admin\/users\/([^/]+)\/workspace$/, (m) => ({
    user: { ...adminUsers[0], id: m[1], phone: null, address: null, city: "İstanbul", country: "TR" },
    audience: { country_code: "TR", country_name: "Türkiye", city: "İstanbul", preferred_language: "tr", source: "google", medium: "organic", referrer_host: "google.com", signup_ip: "203.0.113.7", isp: "Örnek ISS", last_seen_ip: "203.0.113.9", ip_history: [] },
    services: [], deployments: [], invoices: [], payments: [], payment_attempts: [], logins: [], tickets: [adminTickets[0]],
  })],
  [/^\/admin\/tickets$/, () => ({ tickets: adminTickets })],
  [/^\/admin\/services$/, () => ({ services: adminServices })],
  [/^\/admin\/invoices$/, () => ({ invoices: adminInvoices })],
  [/^\/admin\/visitor-behavior$/, () => ({
    enabled: false, measurement: null, generatedAt: NOW,
    report: {
      days: 30, generatedAt: NOW, totals: { pageViews: 0, sessions: 0, newSessions: 0, returningSessions: 0 },
      funnel: { landing: 0, register: 0, signedUp: 0 }, firstDeploys: 0, topPages: [], topSources: [],
      topElements: [], clickedBeforeSignup: [], heatPaths: [], heat: [],
    },
  })],
  [/^\/admin\/databases$/, () => ({ databases: [], total: 0, engines: {}, platformLogsAvailable: false })],
  [/^\/admin\/active-customers$/, () => ({ status: "ok", days: 30, customers: [], offer: { discountCode: null } })],
  [/^\/admin\/design-partner-pilots$/, () => ({ pilot: { total: 3, claimed: 0, remaining: 3 }, customers: [] })],
  [/^\/admin\/revenue$/, () => ({ months: [] })],
  [/^\/admin\/audit$/, () => ({ entries: [], hasMore: false })],
  [/^\/admin\/logins$/, () => ({ logins: [] })],
  [/^\/admin\/public-apps$/, () => ({ apps: [] })],
  [/^\/admin\/pm2\/hosts$/, () => ({ hosts: [] })],
  [/^\/admin\/abuse-signals$/, () => ({ status: "ok", signals: [], allowlist: [] })],
  [/^\/admin\/deployments$/, () => ({ deployments })],
  [/^\/admin\/session$/, () => ({ mfaEnabled: withMfa(), mfaSetupRequired: false, internalMode: false, unlocked: !withMfa(), pm2Enabled: false, brandName: "DeployVera" })],
];

const fallback = (): Json => ({ deployments, services: [service], databases, connections, invoices: invoiceSummaries, tickets: ticketSummaries, domains, plans: [plan], quota: { used: 2, limit: 3 } });

function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve) => {
    let data = "";
    req.on("data", (chunk: Buffer) => { data += chunk.toString(); });
    req.on("end", () => resolve(data));
    req.on("error", () => resolve(""));
  });
}

function parseBody(raw: string): Json {
  try {
    const parsed: unknown = JSON.parse(raw);
    return parsed !== null && typeof parsed === "object" ? (parsed as Json) : {};
  } catch {
    return {};
  }
}

function respond(res: import("node:http").ServerResponse, body: Json): void {
  res.setHeader("content-type", "application/json");
  res.end(JSON.stringify(body));
}

export function mockApi(): Plugin {
  return {
    name: "deployvera-mock-api",
    apply: "serve",
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const path = (req.url ?? "").split("?")[0];
        const remote = req.socket.remoteAddress ?? "";
        if (!path.startsWith("/api/") || !LOOPBACK.includes(remote)) return next();
        const route = path.slice(4);
        const raw = req.method === "GET" ? "" : await readBody(req);
        const body = parseBody(raw);
        const hit = routes.find(([pattern]) => pattern.test(route));
        if (hit) {
          respond(res, hit[1](route.match(hit[0]) ?? [route], body));
          return;
        }
        // Bilinmeyen yazma istekleri başarılı sayılır; bilinmeyen okumalar boş ama geçerli şekil döner.
        respond(res, req.method === "GET" ? fallback() : { status: "OK" });
      });
    },
  };
}
