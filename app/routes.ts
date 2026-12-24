import { type RouteConfig, type RouteConfigEntry, index, route } from "@react-router/dev/routes";
import { loadEnv } from "vite";

// Internal Workspace derlemesi yalnızca paneldir (internal-guard.ts izinli listesi). Herkese açık site, belgeler ve landing
// rotaları pakete hiç girmez; böylece tarayıcının indirdiği dosya adları ve parçalar marka adı taşımaz.
const buildEnv = process.env.VITE_INTERNAL_MODE ?? loadEnv("production", process.cwd(), "VITE_").VITE_INTERNAL_MODE;
const internalBuild = buildEnv === "true";
const INTERNAL_ROUTE_PATHS = new Set([
  "api/health", "robots.txt", "internal.webmanifest", "login", "forgot-password", "reset-password",
  "oauth/authorize", "approve/:id", "clientarea", "tiramisu",
]);


// Herkese açık rota eklerken API'deki site_page_group() listesini de (yeni migration) güncelleyin: yönetim kitle sayfasındaki
// "gezilen sayfalar" tablosu yalnız o listedekileri gösterir (API src/lib/site-pages.smoke.mjs bu dosyayı okuyup denetler).
// app/admin olmayan kopyada da derlensin: dosya yoksa glob boş döner.
const adminRoutes = Object.values(import.meta.glob<RouteConfigEntry[]>("./admin/routes.ts", { eager: true, import: "default" })).flat();

const allRoutes = [
  // Coolify ve dış gözlemciler için oturumsuz, hafif canlılık denetimi.
  route("api/health", "health.ts"),
  route("robots.txt", "publication/robots.ts"),
  route("internal.webmanifest", "publication/internal-manifest.ts"),
  route("sitemap.xml", "publication/sitemap.ts"),
  route("pricing.md", "publication/pricing-md.ts"),
  route("llms.txt", "publication/llms.ts"),
  route("llms-full.txt", "docs/llms-full.ts"),
  route("docs/llms.txt", "docs/llms.ts"),
  route("docs/platform.json", "docs/capabilities.ts"),
  route("docs/:language/:slug.md", "docs/markdown.ts"),
  route("docs/*", "docs/documentation.tsx"),
  // Dahili kurulumlarda giriş ekranına gider; genel DeployVera kurulumunda
  // aynı bileşen public landing'i render etmeye devam eder.
  index(internalBuild ? "routes/internal-login-redirect.ts" : "routes/internal-home.tsx"),
  // İndekslenebilir, dile sabitlenmiş ana sayfalar. Düz `/` x-default'tur.
  route("tr", "landing/landing-tr.tsx"),
  route("en", "landing/landing-en.tsx"),
  route("zh", "landing/landing-zh.tsx"),
  route("tr/docker-hosting", "marketing/docker-hosting.tsx"),
  route("en/docker-hosting", "marketing/docker-hosting-en.tsx"),
  route("tr/vercel-alternatifi", "marketing/vercel-alternatifi.tsx"),
  route("tr/netlify-alternatifi", "marketing/netlify-alternatifi.tsx"),
  route("netlify-alternative", "marketing/netlify-alternative.tsx"),
  route("tr/supabase-gecis", "marketing/supabase-gecis.tsx"),
  route("supabase-migration", "marketing/supabase-migration.tsx"),
  route("tr/claude-code-ile-deploy", "marketing/claude-code-ile-deploy.tsx"),
  route("deploy-from-claude-code", "marketing/deploy-from-claude-code.tsx"),
  route("de/netlify-alternative", "marketing/guide-locale.tsx", { id: "de-netlify-alternative" }),
  route("de/supabase-migration", "marketing/guide-locale.tsx", { id: "de-supabase-migration" }),
  route("de/deploy-from-claude-code", "marketing/guide-locale.tsx", { id: "de-deploy-from-claude-code" }),
  route("fr/netlify-alternative", "marketing/guide-locale.tsx", { id: "fr-netlify-alternative" }),
  route("fr/supabase-migration", "marketing/guide-locale.tsx", { id: "fr-supabase-migration" }),
  route("fr/deploy-from-claude-code", "marketing/guide-locale.tsx", { id: "fr-deploy-from-claude-code" }),
  route("zh/netlify-alternative", "marketing/guide-locale.tsx", { id: "zh-netlify-alternative" }),
  route("zh/supabase-migration", "marketing/guide-locale.tsx", { id: "zh-supabase-migration" }),
  route("zh/deploy-from-claude-code", "marketing/guide-locale.tsx", { id: "zh-deploy-from-claude-code" }),
  route("en/free-docker-hosting", "marketing/free-docker-hosting.tsx"),
  route("tr/ucretsiz-docker-hosting", "marketing/ucretsiz-docker-hosting.tsx"),
  route("n8n-hosting", "marketing/n8n-hosting.tsx"),
  route("tr/n8n-sunucu", "marketing/n8n-sunucu.tsx"),
  route("for-agencies", "marketing/for-agencies.tsx"),
  route("tr/ajanslar-icin", "marketing/ajanslar-icin.tsx"),
  route("zeabur-alternative", "marketing/zeabur-alternative.tsx"),
  route("tr/zeabur-alternatifi", "marketing/zeabur-alternatifi.tsx"),
  route("deno-deploy-alternative", "marketing/deno-deploy-alternative.tsx"),
  route("mcp-server-hosting", "marketing/mcp-server-hosting.tsx"),
  route("ai-integration", "marketing/ai-integration.tsx"),
  route("tr/yapay-zeka-entegrasyonu", "marketing/yapay-zeka-entegrasyonu.tsx"),
  route("heroku-alternative", "marketing/heroku-alternative.tsx"),
  route("tr/heroku-alternatifi", "marketing/heroku-alternatifi.tsx"),
  route("zh/vercel-alternative", "company/vercel-alternative-zh.tsx"),
  // Thin duplicates of /docker and the Docker hosting pages: permanent redirects (SEO plan 2026-11-25).
  route("deployvera-paas", "marketing/deployvera-paas-redirect.ts"),
  route("predictable-pricing-paas", "marketing/predictable-pricing-redirect.ts"),
  route("tr/blog/:slug", "company/blog-post.tsx", { id: "tr-blog-post" }),
  route("tr/blog", "company/blog.tsx", { id: "tr-blog" }),
  route("blog/:slug", "company/blog-post.tsx"),
  route("about", "company/about.tsx"),
  route("contact", "company/contact.tsx"),
  route("blog", "company/blog.tsx"),
  route("vercel-alternative", "company/vercel-alternative.tsx"),
  route("de/vercel-alternative", "company/vercel-alternative-de.tsx"),
  route("fr/vercel-alternative", "company/vercel-alternative-fr.tsx"),
  route("help", "company/help.tsx"),
  route("status", "company/status.tsx"),
  route("security", "company/security.tsx"),
  route("tr/guven", "company/trust.tsx", { id: "trust-tr" }),
  route("en/trust", "company/trust.tsx", { id: "trust-en" }),
  route("de/trust", "company/trust.tsx", { id: "trust-de" }),
  route("fr/trust", "company/trust.tsx", { id: "trust-fr" }),
  route("zh/trust", "company/trust.tsx", { id: "trust-zh" }),
  // Açık kaynak programı ve vaka çalışmaları (taslaklar yalnız geliştirmede görünür).
  route("tr/acik-kaynak", "company/open-source.tsx", { id: "oss-tr" }),
  route("en/open-source", "company/open-source.tsx", { id: "oss-en" }),
  route("de/open-source", "company/open-source.tsx", { id: "oss-de" }),
  route("fr/open-source", "company/open-source.tsx", { id: "oss-fr" }),
  route("zh/open-source", "company/open-source.tsx", { id: "oss-zh" }),
  route("tr/acik-kaynak/:slug", "company/open-source-case.tsx", { id: "oss-case-tr" }),
  route("en/open-source/:slug", "company/open-source-case.tsx", { id: "oss-case-en" }),
  route("de/open-source/:slug", "company/open-source-case.tsx", { id: "oss-case-de" }),
  route("fr/open-source/:slug", "company/open-source-case.tsx", { id: "oss-case-fr" }),
  route("zh/open-source/:slug", "company/open-source-case.tsx", { id: "oss-case-zh" }),
  route("tools/compose-check", "tools/compose-check.tsx"),

  // Kimlik doğrulama
  route("login", "auth/login.tsx"),
  route("register", "auth/signup.tsx"),
  route("verify-otp", "auth/verify-otp.tsx"),
  route("forgot-password", "auth/forgot-password.tsx"),
  route("unsubscribe", "marketing/unsubscribe.tsx"),
  route("newsletter/confirm", "marketing/newsletter-confirm.tsx"),
  route("reset-password", "auth/reset-password.tsx"),

  // Ajan OAuth girişi ve riskli işlem onayı (oturum gerekir, noindex)
  route("oauth/authorize", "oauth/authorize.tsx"),
  route("approve/:id", "oauth/approve.tsx"),

  // Oturum gerektirmeyen ürün vitrinleri. Fiyat ve limitler canlı API'den.
  route("pricing", "routes/pricing.tsx"),
  route("welcome", "routes/welcome.tsx"),
  route(":product", "catalog/product-catalog.tsx"),

  // Sözleşmeler ve politikalar
  route("legal", "legal/legal-index.tsx"),
  route("legal/:slug", "legal/legal-document.tsx"),

  // Eski yol — panele yönlendirir
  route("client-panel", "routes/client-panel.tsx"),

  // Müşteri paneli
  route("clientarea", "clientarea/clientarea-layout.tsx", [
    index("clientarea/dashboard/dashboard.tsx"),

    route("services", "clientarea/services/services.tsx"),
    route("services/:id", "clientarea/services/service-detail.tsx"),

    route("databases", "clientarea/databases/databases.tsx"),

    route("deployments", "clientarea/deployments/deployments.tsx"),
    route("deployments/new", "clientarea/deployments/deployment-new.tsx"),
    route("deployments/:id", "clientarea/deployments/deployment-detail.tsx"),

    route("domains", "clientarea/domains/domains.tsx"),
    route("domains/connect", "clientarea/domains/domain-connect.tsx"),
    route("domains/register", "clientarea/domains/domain-register.tsx"),

    route("invoices", "clientarea/invoices/invoices.tsx"),
    route("invoices/:id", "clientarea/invoices/invoice-detail.tsx"),
    route("invoices/:id/pay", "clientarea/invoices/invoice-pay.tsx"),

    route("order", "clientarea/order/order.tsx"),

    route("support", "clientarea/support/support.tsx"),
    route("support/:id", "clientarea/support/ticket-detail.tsx"),
    route("host-services", "clientarea/host-services/host-services.tsx"),
    route("settings", "clientarea/settings/settings.tsx"),
    route("settings/git-connections", "clientarea/settings/git-connections.tsx"),
    route("settings/veyra-tokens", "clientarea/settings/veyra-tokens.tsx"),
    route("profile", "clientarea/profile/profile.tsx"),
  ]),
  ...adminRoutes,
] satisfies RouteConfig;

// Eşleşmeyen yollar da girişe gitsin: kök middleware yalnızca eşleşen bir rota varken çalışır.
export default (internalBuild
  ? [...allRoutes.filter((r) => !r.path || INTERNAL_ROUTE_PATHS.has(r.path)), route("*", "routes/internal-login-redirect.ts", { id: "internal-fallback" })]
  : allRoutes) satisfies RouteConfig;
