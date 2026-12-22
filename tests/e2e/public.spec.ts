import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";
import fs from "node:fs";

const PLANS_FIXTURE = JSON.parse(fs.readFileSync(new URL("../fixtures/public-plans-legacy-free-founder.json", import.meta.url), "utf8"));

const LIVE_CATALOG = {
  status: "ok",
  founderOffer: { total: 10, claimed: 0, remaining: 10, discount_percent: "50" },
  plans: [
    { id: "container-basic", category: "container", kind: "CONTAINER", name: { tr: "Konteyner Başlangıç", en: "Container Starter", zh: "容器入门版" }, monthly_price: "129.00", yearly_price: "99.00", currency: "TRY", cpu_limit: "1.00", memory_mb: 2048, disk_gb: 5, app_quota: 1, active: true, trial_days: 14 },
    { id: "container-standard", category: "container", kind: "CONTAINER", name: { tr: "Konteyner Standart", en: "Container Standard", zh: "容器标准版" }, monthly_price: "249.00", yearly_price: "189.00", currency: "TRY", cpu_limit: "2.00", memory_mb: 4096, disk_gb: 10, app_quota: 3, active: true, trial_days: null },
    { id: "container-pro", category: "container", kind: "CONTAINER", name: { tr: "Konteyner Pro", en: "Container Pro", zh: "容器专业版" }, monthly_price: "549.00", yearly_price: "429.00", currency: "TRY", cpu_limit: "4.00", memory_mb: 8192, disk_gb: 15, app_quota: 10, active: true, trial_days: null },
  ],
};

async function mockCatalog(page: Page, delay = 0) {
  await page.route("**/api/plans**", async (route) => {
    if (delay) await new Promise((resolve) => setTimeout(resolve, delay));
    await route.fulfill({ json: LIVE_CATALOG });
  });
}

test.beforeEach(async ({ page }) => {
  // Genel sayfa testlerinde ölçüm tercihi akışı kapatmaz; banner davranışı
  // aşağıdaki özel testte ayrıca doğrulanır.
  await page.addInitScript(() => localStorage.setItem("deployvera_measurement_consent", "rejected"));
});

test("20 adımlı birinci taraf ürün ölçümü yalnızca açık kabulden sonra çalışır", async ({ page }) => {
  await page.addInitScript(() => localStorage.removeItem("deployvera_measurement_consent"));
  let journeyBody: unknown;
  await page.route("**/api/measurement/journey", async (route) => {
    journeyBody = route.request().postDataJSON();
    await route.fulfill({ json: {} });
  });
  await page.goto("/login");
  await expect(page.getByRole("complementary", { name: "Ölçüm tercihi" })).toBeVisible();
  expect(journeyBody).toBeUndefined();
  await page.getByRole("button",{name:"Kabul et",exact:true}).click();
  await expect.poll(() => journeyBody).toMatchObject({ step: "sign_in", state: "entered", consent: true });
});

test("reset-password measurement never exposes its token and the reset flow still works", async ({ page }) => {
  const googleRequests: string[] = [];
  await page.route("https://www.googletagmanager.com/**", async (route) => {
    googleRequests.push(route.request().url());
    await route.fulfill({ contentType: "application/javascript", body: "" });
  });
  await page.addInitScript(() => localStorage.setItem("deployvera_measurement_consent", JSON.stringify({choice:"accepted",policyVersion:"measurement-2026-12-08"})));

  await page.goto("/tr?utm_source=test&token=safe-route-sentinel#fragment");
  await expect(page.locator('script[data-deployvera-measurement]')).toHaveCount(0);
  expect(googleRequests).toHaveLength(0);

  await expect.poll(() => page.evaluate(() => sessionStorage.getItem("deployvera_attribution"))).not.toBeNull();
  const requestsBeforeReset = googleRequests.length;
  let resetBody: unknown;
  await page.route("**/api/reset-password", async (route) => {
    resetBody = route.request().postDataJSON();
    await route.fulfill({ json: { status: "ok" } });
  });
  await page.evaluate(() => sessionStorage.clear());
  await page.goto("/reset-password?token=reset-token-sentinel");

  await expect(page).toHaveURL(/\/reset-password$/);
  expect(page.url()).not.toContain("reset-token-sentinel");
  await expect(page.locator('script[data-deployvera-measurement]')).toHaveCount(0);
  expect(googleRequests).toHaveLength(requestsBeforeReset);
  await expect.poll(() => page.evaluate(() => sessionStorage.getItem("deployvera_attribution"))).not.toBeNull();
  const storedAttribution = await page.evaluate(() => sessionStorage.getItem("deployvera_attribution"));
  expect(storedAttribution).toContain('"landingPath":"/reset-password"');
  expect(storedAttribution).not.toContain("reset-token-sentinel");

  await page.locator('input[name="password"]').fill("Secure-reset-password-2026!");
  await page.locator('input[name="passwordAgain"]').fill("Secure-reset-password-2026!");
  await page.locator('button[type="submit"]').click();
  await expect.poll(() => resetBody).toEqual({
    token: "reset-token-sentinel",
    password: "Secure-reset-password-2026!",
  });
});

test("SEO başlığı, canonical adresi ve Vercel alternative sayfası yayınlanır", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/DeployVera — Bot ve uygulamalar için 7\/24 çalışan hosting/);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /7\/24 çevrimiçi tutun/);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://deployvera.com/");

  await page.context().addCookies([{ name: "deployvera_lang", value: "en", url: page.url() }]);
  await page.goto("/vercel-alternative");
  await expect(page).toHaveTitle(/Vercel Alternatives for Docker & Always-On Apps \(2026\)/);
  await expect(page.getByRole("heading", { name: "Vercel alternative: which platform fits, and when?" })).toBeVisible();
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://deployvera.com/vercel-alternative");
});

test("Vercel karşılaştırma adresleri dili sabitler ve SEO dosyaları yayınlanır", async ({ page, request, baseURL }) => {
  await page.context().addCookies([{ name: "deployvera_lang", value: "tr", url: baseURL! }]);
  await page.goto("/vercel-alternative");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://deployvera.com/vercel-alternative");
  await expect(page.locator('link[rel="alternate"][hreflang="tr"]')).toHaveAttribute("href", "https://deployvera.com/tr/vercel-alternatifi");
  await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveAttribute("href", "https://deployvera.com/vercel-alternative");
  await expect.poll(() => page.locator('script[type="application/ld+json"]').textContent()).toContain("FAQPage");

  await page.goto("/tr/vercel-alternatifi");
  await expect(page.locator("html")).toHaveAttribute("lang", "tr");
  await expect(page.getByRole("heading", { name: "Vercel alternatifi hakkında sık sorulan sorular" })).toBeVisible();

  const [robots, sitemap, llms] = await Promise.all([
    request.get("/robots.txt"), request.get("/sitemap.xml"), request.get("/llms.txt"),
  ]);
  expect(robots.ok()).toBeTruthy();
  expect(await robots.text()).toContain("Sitemap: https://deployvera.com/sitemap.xml");
  expect(sitemap.ok()).toBeTruthy();
  expect(await sitemap.text()).toContain("/tr/vercel-alternatifi");
  expect(llms.ok()).toBeTruthy();
  expect(await llms.text()).toContain("# DeployVera");
});

test("Vercel karşılaştırmasının tamamı dil seçimiyle üç dilde açılır", async ({ page, baseURL }) => {
  await page.context().addCookies([{ name: "deployvera_lang", value: "en", url: baseURL! }]);
  await page.goto("/vercel-alternative", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Language" }).click();
  await page.getByRole("option", { name: "中文" }).click();
  await expect(page).toHaveURL(/\/zh\/vercel-alternative$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "zh");
  await expect(page.getByRole("heading", { name: "何时适合使用托管 Docker？" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "DeployVera 目前不承诺什么？" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Vercel 替代方案" })).toHaveAttribute("href", "/zh/vercel-alternative");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://deployvera.com/zh/vercel-alternative");

  await page.getByRole("button", { name: "语言" }).click();
  await page.getByRole("option", { name: "Türkçe" }).click();
  await expect(page).toHaveURL(/\/tr\/vercel-alternatifi$/);
  await expect(page.getByRole("heading", { name: "Yönetilen Docker ne zaman uygun?" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "DeployVera’nın henüz sunmadıkları" })).toBeVisible();
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://deployvera.com/tr/vercel-alternatifi");
});

test("kalıcı dil rotaları, hreflang ve yapılandırılmış veri SSR çıktısında bulunur", async ({ page }) => {
  await page.goto("/tr");
  await expect(page.locator("html")).toHaveAttribute("lang", "tr");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://deployvera.com/tr");
  await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute("href", "https://deployvera.com/");
  await expect.poll(() => page.locator('script[type="application/ld+json"]').textContent()).toContain("Organization");

  await page.goto("/en");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  // /en is the same English home as /: it canonicalises to / and is not listed separately.
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://deployvera.com/");

  await page.goto("/zh");
  await expect(page.locator("html")).toHaveAttribute("lang", "zh");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://deployvera.com/zh");
  await expect(page.locator('link[rel="alternate"][hreflang="zh"]')).toHaveAttribute("href", "https://deployvera.com/zh");
});

test("Nova bölümleri sırayla gelir; kapsam ve kısıtlar SSS'de açıkça yazılıdır", async ({ page }) => {
  await mockCatalog(page);
  await page.goto("/tr");
  const order = ["docker", "ai-agents", "live-proof", "plans", "faq"];
  await expect.poll(async () => {
    const tops = await page.evaluate((ids) => ids.map((id) => document.getElementById(id)!.getBoundingClientRect().top + scrollY), order);
    return tops.every((top, index) => index === 0 || top > tops[index - 1]);
  }).toBe(true);
  // Ürün kapsamı (PostgreSQL/MySQL/MongoDB/Redis, ölçüsüz değil sınırlı kaynak) eski "kapsam" kartının yerine SSS'de.
  const databases = page.locator("#faq details").filter({ hasText: "PostgreSQL, MySQL, MongoDB ya da Redis'i nasıl eklerim?" });
  await databases.locator("summary").click();
  await expect(databases).toContainText("Veritabanı kotası ayrıdır");
  await expect(databases).toContainText("sınırsız veritabanı yok");
  await expect(page.locator("#plans")).toContainText("Fiyatlara KDV ve geçerli vergiler dahil");
  await expect(page.locator("footer").getByRole("link", { name: "Blog" }).first()).toHaveAttribute("href", "/tr/blog");

  await page.goto("/en");
  expect(await page.locator("#faq summary").count()).toBeGreaterThanOrEqual(5);
  await expect(page.locator("#plans")).toContainText("Prices include tax");
});

test("İngilizce Docker hosting sayfası İngilizce içerik ve karşılıklı hreflang sunar", async ({ page }) => {
  await mockCatalog(page);
  await page.goto("/en/docker-hosting");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByRole("heading", { name: "Deploy your Docker project without managing the server" })).toBeVisible();
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://deployvera.com/en/docker-hosting");
  await expect(page.locator('link[rel="alternate"][hreflang="tr"]')).toHaveAttribute("href", "https://deployvera.com/tr/docker-hosting");
  await expect(page.getByRole("heading", { name: "Container Starter" })).toBeVisible();
});

test("Türkçe landing ve blog yazıları indekslenebilir URL'lerde açılır", async ({ page }) => {
  await mockCatalog(page);
  await page.goto("/tr/docker-hosting?utm_source=google&utm_medium=cpc&utm_campaign=launch");
  await expect(page.getByRole("heading", { name: "GitHub’dan canlıya, sunucu yönetmeden." })).toBeVisible();
  await expect(page.getByText("Kısıtlar")).toBeVisible();
  await expect(page.getByText(/Ücretsiz başlayabilirsiniz, kart gerekmez\. Studio ilk günden ücretli/)).toBeVisible();
  await expect(page.getByText(/30 günlük pilot|ilk üç/i)).toHaveCount(0);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://deployvera.com/tr/docker-hosting");

  await page.goto("/blog");
  const articleLinks = page.getByRole("link", { name: "Yazıyı oku", exact: true });
  const covers = page.locator('main article img[src^="/content/blog/"]');
  await expect(articleLinks).toHaveCount(5);
  await expect(covers).toHaveCount(5);
  await expect.poll(async () => new Set(await covers.evaluateAll((images) => images.map((image) => image.getAttribute("src")))).size).toBe(5);
  await expect(articleLinks.first()).toHaveAttribute("href", /\/blog\//);

  await page.goto("/tr/blog/docker-projesi-nasil-yayinlanir");
  await expect(page.getByRole("heading", { name: /Docker Projesi Nasıl Yayınlanır/ })).toBeVisible();
  await expect(page.locator('meta[property="og:type"]')).toHaveAttribute("content", "article");
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", "https://deployvera.com/content/blog/docker-projesi-nasil-yayinlanir-cover.webp");
  await expect.poll(() => page.locator('script[type="application/ld+json"]').first().textContent()).toContain('"@type":"Article"');
});

test("canlı kanıt bloğu ve yayın rehberi makalesi doğru tarihi gösterir", async ({ page }) => {
  await mockCatalog(page);
  await page.goto("/tr");
  const proof = page.locator("#live-proof");
  await expect(proof.locator(".nova-quote")).toContainText("Meltem Tekeli Akdağ");
  await expect(proof).toContainText("28 ülkeden");
  await page.goto("/tr/blog/react-vite-portfolyo-yayinlama");
  await expect(page.locator("article time")).toHaveText("22 Aralık 2026");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://deployvera.com/tr/blog/react-vite-portfolyo-yayinlama");
  await expect(page.getByRole("img", { name: /Docker paketleri/ })).toHaveCount(0);
});

test("blog yazıları URL öneki olmadan üç dilde açılır ve dil seçimi içeriği günceller", async ({ page }) => {
  await page.goto("/blog");
  await expect(page.locator("main article")).toHaveCount(5);
  await page.getByRole("button", { name: "Dil" }).first().click();
  await page.getByRole("option", { name: "English" }).click();
  await expect(page.getByRole("heading", { name: "Deploy a React and Vite Site: 404s and Environment Variables" })).toBeVisible();
  await expect(page).toHaveTitle(/Docker, PaaS and Deployment Guides/);
  await page.getByRole("link", { name: "Read article", exact: true }).first().click();
  await expect(page).toHaveURL(/\/blog\/deploy-react-vite-portfolio$/);
  await expect(page.getByRole("heading", { name: /Deploy a React and Vite Site/ })).toBeVisible();
  await page.getByRole("button", { name: "Language" }).first().click();
  await page.getByRole("option", { name: "中文" }).click();
  await expect(page.getByRole("heading", { name: /发布 React 和 Vite 网站/ })).toBeVisible();
  await expect(page).toHaveTitle(/发布 React 和 Vite 网站/);
  await expect(page.getByRole("heading", { name: /DeployVera PaaS/ })).toBeVisible();
  await expect(page.getByText(/30 天|试点/)).toHaveCount(0);
});

test("ana SEO arama niyetleri bağımsız ve indekslenebilir sayfalarda açılır", async ({ page, baseURL }) => {
  await page.context().addCookies([{ name: "deployvera_lang", value: "en", url: baseURL! }]);
  const pages = [
    ["/tr/vercel-alternatifi", "Vercel alternatifi arayanlar için: hangi platform ne zaman?", "https://deployvera.com/tr/vercel-alternatifi"],
  ] as const;

  for (const [url, heading, canonical] of pages) {
    await page.goto(url);
    await expect(page.getByRole("heading", { name: heading, exact: true })).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("lang", url.startsWith("/tr/") ? "tr" : "en");
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", canonical);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /DeployVera|PaaS/i);
    await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(1);
  }
});

test("hesap sayfaları arama motorlarına noindex bildirir", async ({ page }) => {
  await page.goto("/login");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex, nofollow");
});

test("dil sinyali olmayan istemci (tarayıcı olmayan bot) İngilizce alır; tr başlığı veya çerez Türkçe korur", async ({ baseURL }) => {
  // Node fetch: Playwright'in locale'ini eklemez, Accept-Language göndermez.
  const html = async (headers: Record<string, string>) => (await fetch(new URL("/", baseURL!), { headers })).text();
  const bare = await html({});
  expect(bare).toMatch(/<html[^>]*\blang="en"/);
  expect(bare).toContain("Always-on hosting for your bots and apps");
  expect(await html({ "Accept-Language": "tr-TR,tr;q=0.9" })).toMatch(/<html[^>]*\blang="tr"/);
  expect(await html({ Cookie: "deployvera_lang=tr" })).toMatch(/<html[^>]*\blang="tr"/);
  expect(await html({ "Accept-Language": "ja" })).toMatch(/<html[^>]*\blang="tr"/);
});

test("ilk ziyarette tarayıcı dili seçilir ve kullanıcının sonraki tercihi saklanır", async ({ browser }) => {
  const context = await browser.newContext({ locale: "en-US" });
  const page = await context.newPage();

  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  await expect(page.locator("#offer-heading")).toContainText("Your client's bot shouldn't");
  await expect(page.locator("#offer-heading")).toContainText("stop when your laptop does.");
  await expect(page.getByRole("link", { name: "Sign in" })).toBeVisible();
  await expect
    .poll(
      async () =>
        (await context.cookies()).find((cookie) => cookie.name === "deployvera_lang")?.value,
      { timeout: 10_000 },
    )
    .toBe("en");

  await page.getByRole("button", { name: "Language" }).click();
  await page.getByRole("option", { name: "Türkçe" }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "tr");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "tr");
  await expect(page.locator("#offer-heading")).toContainText("Bilgisayarı kapatınca");
  await expect(page.getByRole("link", { name: "Giriş yap" })).toBeVisible();

  await context.close();
});

test("landing footer imzası kırpılmadan kendi alanına sığar", async ({ page }) => {
  await page.goto("/");
  const wordmark = page.locator("[data-scroll-wordmark]");
  await wordmark.scrollIntoViewIfNeeded();
  await expect(wordmark).toBeVisible();
  await expect(wordmark).toContainText("DeployVera");
  const fits = await wordmark.evaluate(node => {
    const word = node.getBoundingClientRect();
    const box = node.parentElement!.getBoundingClientRect();
    // The outlined signature is intentionally clipped by the footer's bottom edge.
    return word.left >= box.left && word.right <= box.right && word.top >= box.top && word.top < box.bottom;
  });
  expect(fits).toBe(true);
});

test("ana teklif paket koşullarına yönlendirir", async ({ page }) => {
  await mockCatalog(page);
  await page.goto("/tr");
  const primary = page.locator(".nova-hero .nova-actions").getByRole("link", { name: "Paketler", exact: true });
  await expect(primary).toHaveAttribute("href", "#plans");
  await primary.click();
  await expect(page).toHaveURL(/#plans$/);
  await expect(page.locator("#plans")).toBeInViewport();
  await expect(page.locator("#plans .nova-plans article")).toHaveCount(3);
  await expect(page.locator("#plans")).toContainText("Fiyatlara KDV ve geçerli vergiler dahil");
});

test("yayın adımları masaüstü ve mobilde görünür; gerçek örneğe yönlendirir", async ({ page }) => {
  await mockCatalog(page);
  await page.goto("/tr");
  const flow = page.locator("#docker");
  const steps = flow.locator(".nova-steps li");
  await expect(steps).toHaveCount(3);
  await flow.scrollIntoViewIfNeeded();
  for (const [index, title] of ["GitHub veya GitLab’ı bağlayın", "Kodunuzu gönderin, yayına çıksın", "Gece gündüz yayında"].entries()) {
    const step = page.locator(`#publish-step-${index}`);
    await step.scrollIntoViewIfNeeded();
    await expect(step).toBeVisible();
    await expect(step.getByRole("heading", { name: title })).toBeVisible();
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await flow.scrollIntoViewIfNeeded();
  for (let index = 0; index < 3; index++) {
    const step = page.locator(`#publish-step-${index}`);
    await step.scrollIntoViewIfNeeded();
    await expect(step).toBeVisible();
    const box = (await step.boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(390);
  }
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});


test("azaltılmış hareket tercihi yayın adımlarını ve bölümleri hemen görünür kılar", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await mockCatalog(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/tr#docker");
  const steps = page.locator("#docker .nova-steps li");
  await expect(steps).toHaveCount(3);
  for (const step of await steps.all()) await expect(step).toHaveCSS("opacity", "1"); // reduced motion: 150ms opacity fade, no travel
  await expect(page.locator(".orbit-scene")).toBeVisible(); // reduced motion: static inline-SVG composition
  await page.evaluate(() => window.scrollBy({ top: 150, behavior: "instant" }));
  await expect(page.locator("html")).not.toHaveClass(/lenis/);
});

test("landing yalnız sunulan Docker ürününü gösterir ve sık sorulan sorular açılır", async ({ page }) => {
  await page.goto("/");

  const nav = page.locator("nav.site-nav");
  await expect(nav.getByRole("link", { name: "Docker", exact: true })).toBeVisible();
  await expect(nav.getByRole("link", { name: "VPS" })).toHaveCount(0);
  await expect(nav.getByRole("link", { name: "VDS" })).toHaveCount(0);
  await expect(page.getByText("12.400+")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Sunucular" })).toHaveCount(0);

  // The Veyra introduction is not part of the landing for now.
  await expect(page.locator("#veyra")).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Veyra ile tanış" })).toHaveCount(0);

  await page.locator("#faq summary", { hasText: "Kaynaklarımı sonradan artırabilir miyim?" }).click();
  await expect(page.locator("#faq")).toContainText("Paketi panelden kendiniz yükseltme özelliği henüz yok");
});

test("giriş ekranı ve temel bağlantılar açılır", async ({ page }) => {
  await page.goto("/login");

  await expect(page.getByRole("heading", { name: "Tekrar hoş geldiniz" })).toBeVisible();
  await expect(page.getByLabel("E-posta adresi")).toBeVisible();
  await expect(page.getByLabel("E-posta adresi")).toHaveAttribute("placeholder", "ornek@sirket.com");
  await expect(page.getByLabel("Şifre", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Giriş yap" })).toBeEnabled();
  await expect(page.getByRole("link", { name: "Şifremi unuttum" })).toHaveAttribute(
    "href",
    "/forgot-password",
  );
});

test("kurumsal ve ödeme öncesi belge sayfaları gerçek içerikle açılır", async ({ page }) => {
  const pages = [
    ["/about", "DeployVera, dağıtımı daha anlaşılır kılma fikriyle başladı."],
    ["/contact", "Bize ulaşın."],
    ["/blog", "Dağıtımı daha anlaşılır hâle getiren notlar."],
    ["/help", "Sorununuz için doğru yolu bulun."],
    ["/status", "DeployVera servis erişimi"],
    ["/legal/pre-information-form", "Ön Bilgilendirme Formu"],
    ["/legal/delivery-and-provisioning", "Dijital Teslimat ve Kurulum Koşulları"],
  ] as const;

  for (const [url, heading] of pages) {
    await page.goto(url);
    await expect(page.getByRole("heading", { name: heading, exact: false }).first()).toBeVisible();
  }
});

test("oturumsuz müşteri yolu girişe, gizli yönetici yolu 404'e gider", async ({ page }) => {
  await page.goto("/clientarea");
  await expect(page).toHaveURL(/\/login(?:\?next=%2Fclientarea)?$/);

  await page.goto("/tiramisu");
  await expect(page).toHaveURL(/\/tiramisu$/);
  await expect(page.getByRole("heading", { name: "404" })).toBeVisible();
});

test("geçersiz giriş bilgisi istemci tarafında engellenir", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("E-posta adresi").fill("yanlis");
  await page.getByLabel("Şifre", { exact: true }).fill("123");
  await page.getByRole("button", { name: "Giriş yap" }).click();

  await expect(page.getByText("Geçerli bir e-posta adresi girin.")).toBeVisible();
  await expect(page.getByText("Şifre en az 6 karakter olmalı.")).toBeVisible();
  await expect(page).toHaveURL(/\/login$/);
});

test("ürün menüsü ayrı Docker sayfasını canlı API kataloğuyla açar", async ({ page }) => {
  await page.route("**/api/plans?category=container&includeUnavailable=true&currency=TRY", (route) =>
    route.fulfill({
      json: {
        status: "ok",
        founderOffer: { total: 10, claimed: 2, remaining: 8, discount_percent: "50" },
        plans: [
          {
            id: "container-standard",
            category: "container",
            kind: "CONTAINER",
            name: { tr: "Konteyner Standart", en: "Container Standard", zh: "容器标准版" },
            monthly_price: "249.00",
            yearly_price: "189.00",
            currency: "TRY",
            cpu_limit: "2.00",
            memory_mb: 4096,
            disk_gb: 10,
            app_quota: 3,
            active: true,
          },
        ],
      },
    }),
  );

  await page.goto("/docker");
  await expect(page.getByRole("heading", { level: 1, name: "Docker hosting paketleri" })).toBeVisible();
  // The resource slider above the grid repeats vCPU and prices; assert on the plan card itself.
  const card = page.locator('article[data-plan-id="container-standard"]');
  await expect(card.getByRole("heading", { name: "Konteyner Standart" })).toBeVisible();
  await expect(card.getByText("2 vCPU", { exact: true })).toBeVisible();
  await expect(page.getByText("Ölçüsüz trafik*")).toBeVisible();
  await expect(page.getByText("%99,9 hedef uptime")).toBeVisible();
  await expect(page.getByRole("heading", { name: "14 gün ücretsiz dene" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Ücretsiz denemeyi başlat" })).toHaveCount(0);
  await expect(card.getByText("₺249", { exact: true })).toBeVisible();
});

test("kayıt ekranı canlı Docker kataloğunu ve kurucu indirimini kullanır", async ({ page }) => {
  await mockCatalog(page);
  await page.goto("/register?category=container&plan=container-standard&period=yearly");

  await expect(page.getByTestId("signup-plan")).toContainText("Konteyner Standart");
  await expect(page.getByTestId("signup-plan").getByText("₺189", { exact: true })).toBeVisible();
  await expect(page.getByText("Yılda bir kez ₺2.268 ödenir (KDV dahil).")).toBeVisible();
  await expect(page.getByText(/uygunsan %50 indirimle yıllık ₺1.134/)).toBeVisible();
  await expect(page.getByText(/gün ücretsiz dene/)).toHaveCount(0);
  await expect(page.getByText("Başlangıç", { exact: true })).toHaveCount(0);
  await expect(page.getByLabel(/TC Kimlik/)).toHaveCount(0);
});

test("Starter kaydı deneme vaadi göstermez", async ({ page }) => {
  await mockCatalog(page);
  await page.goto("/register?category=container&plan=container-basic&period=monthly");
  await expect(page.getByTestId("signup-plan")).toContainText("Konteyner Başlangıç");
  await expect(page.getByTestId("signup-plan").getByText("₺129", { exact: true })).toBeVisible();
  await expect(page.getByText(/Deneme sonrası/)).toHaveCount(0);
});

test("kayıt ekranı kampanya iznini yalnız açık seçimle API'ye gönderir", async ({ page }) => {
  let requestBody: Record<string, unknown> | undefined;
  await mockCatalog(page);
  await page.route("**/api/register", async (route) => {
    requestBody = route.request().postDataJSON();
    await route.fulfill({
      status: 201,
      json: {
        status: "ok",
        user: { id: "test-user", email: "ayse@example.com" },
        otpSentTo: "ay***@example.com",
        otpChannel: "EMAIL",
        otpExpiresInSeconds: 600,
      },
    });
  });

  // Wait for hydration: consent checkboxes ticked before React attaches are reset by its state.
  await page.goto("/register", { waitUntil: "networkidle" });
  await page.getByLabel("Ad Soyad").fill("Ayşe Yılmaz");
  await page.getByLabel("E-posta adresi").fill("ayse@example.com");
  await page.getByLabel("Şifre", { exact: true }).fill("guclu-bir-parola");
  await page.getByRole("button", { name: "Devam et" }).click();
  await page.getByLabel(/ilk nereden duydunuz/).selectOption("prefer_not");
  await page.getByRole("button", { name: "Devam et" }).click();
  const marketingConsent = page.getByRole("checkbox", { name: /Kampanyalar/ });
  await expect(marketingConsent).not.toBeChecked();
  await page.getByRole("checkbox", { name: /Kullanıcı Sözleşmesi/ }).check();
  await page.getByRole("checkbox", { name: /Gizlilik Politikası/ }).check();
  await marketingConsent.check();
  await page.getByRole("button", { name: "Hesabımı oluştur" }).click();

  await expect.poll(() => requestBody).toMatchObject({
    email: "ayse@example.com",
    marketingConsent: true,
    lang: "tr",
  });
});

test("yardımdan SSS'ye geçiş geciken katalog yüklemesinden sonra da doğru hizalanır", async ({ page }) => {
  await mockCatalog(page, 500);
  await page.goto("/help");
  await page.getByRole("link", { name: /Sık sorulanlar/ }).click();
  await expect(page).toHaveURL(/#faq$/);
  await expect.poll(async () => Math.round(await page.locator("#faq").evaluate((element) => element.getBoundingClientRect().top)), { timeout: 5_000 }).toBe(96);
});

test("mobil fiyat kartları bütün paketleri yatay kaydırma olmadan gösterir", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await mockCatalog(page);
  await page.goto("/#plans");

  const plans = page.locator("#plans");
  await expect(plans.getByRole("heading", { name: "Konteyner Başlangıç" })).toBeVisible();
  await expect(plans.getByRole("heading", { name: "Konteyner Standart" })).toBeVisible();
  await expect(plans.getByRole("heading", { name: "Konteyner Pro" })).toBeVisible();
  await expect(plans.locator("table")).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("aylık fiyat, yıllık toplam ve kurucu indirimi birbirinden ayrılır", async ({ page }) => {
  await mockCatalog(page);
  await page.goto("/tr#plans");
  const plans = page.locator("#plans");
  const starter = plans.getByRole("article").filter({ has: page.getByRole("heading", { name: "Konteyner Başlangıç", exact: true }) });

  // Varsayılan dönem yıllık.
  await expect(plans.getByRole("button", { name: /Yıllık/ })).toHaveAttribute("aria-pressed", "true");
  await expect(starter.locator(".nova-regular-price")).toHaveText("₺99");
  await expect(starter.locator(".nova-price")).toContainText("₺49,5");
  await expect(starter).toContainText("Yılda bir kez ₺594 ödenir (KDV dahil)");
  await expect(starter.getByRole("link")).toHaveAttribute("href", /plan=container-basic&period=yearly&currency=TRY$/);
  await expect(plans.locator(".nova-founder")).toContainText("%50");
  await expect(plans).toContainText("Fiyatlara KDV ve geçerli vergiler dahil");

  await plans.getByRole("button", { name: "Aylık", exact: true }).click();
  await expect(plans.getByRole("button", { name: "Aylık", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(starter.locator(".nova-regular-price")).toHaveText("₺129");
  await expect(starter.locator(".nova-price")).toContainText("₺64,5");
  await expect(starter).toContainText("Her ay faturalanır.");
  await expect(starter.getByRole("link")).toHaveAttribute("href", /plan=container-basic&period=monthly&currency=TRY$/);
});

test("tükenen kurucu indirimi gösterilmez; liste fiyatı API'den gelen tutarla kalır", async ({ page }) => {
  await page.route("**/api/plans**", (route) => route.fulfill({ json: {
    ...LIVE_CATALOG,
    founderOffer: { ...LIVE_CATALOG.founderOffer, remaining: 0, claimed: 10 },
    plans: [{ ...LIVE_CATALOG.plans[1], trial_days: 14 }],
  } }));
  await page.goto("/tr#plans");
  const plans = page.locator("#plans");
  await expect(plans.getByRole("heading", { name: "Konteyner Standart" })).toBeVisible();
  await plans.getByRole("button", { name: "Aylık", exact: true }).click();
  await expect(plans.locator(".nova-founder")).toHaveCount(0);
  await expect(plans.locator(".nova-regular-price")).toHaveCount(0);
  await expect(plans.getByText("14 gün ücretsiz dene")).toHaveCount(0);
  await expect(plans.getByText(/uygunsan/)).toHaveCount(0);
  await expect(plans.locator("article:not(.is-private) .nova-price")).toContainText("₺249");
});

test("ücretsiz paket kartı açık ve koyu temada okunabilir kontrast kullanır", async ({ page }) => {
  await page.route("**/api/plans**", (route) => route.fulfill({ json: PLANS_FIXTURE }));
  await page.goto("/#plans");
  const card = page.locator("#plans .nova-plans article.is-free");
  const title = card.getByRole("heading", { name: "Konteyner Ücretsiz" });
  await expect(card).toBeVisible();
  const contrast = () => page.evaluate(() => {
    const parse = (value: string) => (value.match(/[\d.]+/g) ?? []).map(Number);
    const lum = ([r, g, b]: number[]) => [r, g, b].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
    const el = document.querySelector("#plans .nova-plans article.is-free h3")!;
    let bg = el as HTMLElement | null, back = [0, 0, 0, 0];
    while (bg) { back = parse(getComputedStyle(bg).backgroundColor); if (back.length < 4 || back[3] > 0.5) break; bg = bg.parentElement; }
    if (!bg) back = parse(getComputedStyle(document.body).backgroundColor);
    const [a, b] = [lum(parse(getComputedStyle(el).color)), lum(back)].sort((x, y) => y - x);
    return (a + 0.05) / (b + 0.05);
  });
  await page.getByRole("radio", { name: "Açık" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(title).toBeVisible();
  const light = await title.evaluate((el) => getComputedStyle(el).color);
  expect(await contrast()).toBeGreaterThanOrEqual(4.5);
  await page.getByRole("radio", { name: "Koyu" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(title).not.toHaveCSS("color", light);
  expect(await contrast()).toBeGreaterThanOrEqual(4.5);
});

test("ilk ekran hero: tek semantik başlık, Orbit sahnesi, MCP hapı, CTA satırı, ücretsiz bağlantı", async ({ page }) => {
  await mockCatalog(page);
  await page.goto("/tr");
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.locator("h1")).toHaveAttribute("id", "offer-heading");
  await expect(page.locator("h1")).toHaveText("Bilgisayarı kapatınca müşterinin botu da mı susuyor?");
  const hero = page.locator(".nova-hero");
  await expect(hero.locator(".nova-actions a")).toHaveCount(2); // primary and ghost plans link
  await expect(hero.locator(".nova-button-primary")).toHaveCount(1);
  await expect(hero.locator(".orbit-scene")).toBeAttached();
  await expect(hero.locator(".nova-hud, .nova-stage, .nova-hero-quote, canvas")).toHaveCount(0);
  await expect(hero.locator(".orbit-pill")).toContainText("MCP");
  await expect(hero.locator(".orbit-pill")).toContainText("Claude bağlayıcı dizininde yer alıyor");
  await expect(hero.getByTestId("mcp-directory-badge")).toHaveCount(0); // the pill already says it
  await expect(page.getByText("Veyra ile tanış")).toHaveCount(0);
  await expect(page.locator('a[href="#veyra"]')).toHaveCount(0); // the Veyra section is not rendered, so the cue is a label
});

test("ürün landing açık, koyu ve sistem temasını izler", async ({ page, context }) => {
  await context.addCookies([{ name: "deployvera_theme", value: "light", url: test.info().project.use.baseURL! }]);
  await mockCatalog(page);
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/tr");
  // The orbit hero is always dark by design, so the theme-following heading is the first one below it.
  const heading = page.locator("#process-heading");
  const hero = page.locator("main.nova");
  await expect(hero).toHaveCSS("background-color", "rgb(243, 244, 240)");
  const lightColor = await heading.evaluate((el) => getComputedStyle(el).color);
  await page.getByRole("radio", { name: "Koyu", exact: true }).click();
  await expect(hero).toHaveCSS("background-color", "rgb(6, 8, 11)");
  await expect(heading).not.toHaveCSS("color", lightColor);
  await page.emulateMedia({ colorScheme: "light" });
  await page.getByRole("radio", { name: "Sistem", exact: true }).click();
  await expect(hero).toHaveCSS("background-color", "rgb(243, 244, 240)");
  await expect(heading).toHaveCSS("color", lightColor);
  await expect(page.locator("h1")).toHaveCSS("color", "rgb(255, 255, 255)");
});

test("ürün landing mobilde taşmaz ve hareket azaltma tercihini izler", async ({ page }) => {
  await mockCatalog(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/tr");
  await expect(page.getByRole("button", { name: /Akıcı kaydırma/ })).toHaveCount(0);
  await expect(page.locator("html")).not.toHaveClass(/lenis/);
  await expect(page.locator(".orbit-scene")).toBeVisible();
  await expect(page.locator("main canvas")).toHaveCount(0);
  for (const width of [1440, 390, 375]) {
    await page.setViewportSize({ width, height: 844 });
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.locator(".orbit-scene")).toBeVisible();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(page.locator("html")).not.toHaveClass(/lenis/);
});

test("beş dilde SEO başlığı ve tek H1 SSR çıktısında bulunur; slogan H1 değildir", async ({ request }) => {
  const expected = {
    tr: ["DeployVera — Bot ve uygulamalar için 7/24 çalışan hosting", "Bilgisayarı kapatınca"],
    en: ["DeployVera — Always-on hosting for your bots and apps", "Your client's bot shouldn't"],
    de: ["DeployVera — Hosting rund um die Uhr für Bots und Apps", "und der Kunden-Bot schweigt?"],
    fr: ["DeployVera — Hébergement 24 h/24 pour bots et applications", "le bot de votre client"],
    zh: ["DeployVera — 机器人与应用 7×24 托管", "客户的机器人"],
  } as const;
  for (const [lang, [title, heading]] of Object.entries(expected)) {
    const response = await request.get("/", { headers: { Cookie: `deployvera_lang=${lang}` } });
    const html = (await response.text()).replaceAll("&#x27;", "'");
    expect(response.status()).toBe(200);
    expect(html).toContain(`<title>${title}</title>`);
    expect(html).toContain(heading);
    expect((html.match(/<h1\b/g) || []).length).toBe(1);
    expect(html).toContain("application/ld+json");
    expect(html).toContain('rel="canonical"');
    expect(html).not.toContain('content="noindex');
  }
});

test("404 sayfası belge başlığı ve site navigasyonuyla açılır", async ({ page }) => {
  await page.goto("/olmayan-sayfa");
  await expect(page).toHaveTitle("Sayfa bulunamadı — DeployVera");
  await expect(page.getByRole("heading", { name: "404" })).toBeVisible();
  // Site gezintisi + altbilgi bağlantı grupları ayrı landmark'lardır; ana gezinti ilk olandır.
  await expect(page.locator("nav.site-nav")).toBeVisible();
  await expect(page.getByRole("navigation").first()).toBeVisible();
});

test("bülten formu geçerli e-postayı API'ye gönderir ve sonucu duyurur", async ({ page }) => {
  let requestBody: unknown;
  await page.route("**/api/newsletter", async (route) => {
    requestBody = route.request().postDataJSON();
    await route.fulfill({ status: 202, json: { status: "Subscribed" } });
  });

  await page.goto("/");
  await page.getByLabel("E-posta adresi").last().fill("okur@example.com");
  await page.getByRole("button", { name: "Abone ol" }).click();

  await expect(page.locator("#newsletter-message")).toHaveText("Onay e-postası gönderdik; bağlantıya tıklayınca abonelik başlar.");
  expect(requestBody).toEqual({ email: "okur@example.com", lang: "tr" });
});

test("panel listeleri kısa süre bellekte kalır, yenileme ve çıkış önbelleği temizler", async ({ page, baseURL }) => {
  await page.setViewportSize({ width: 1440, height: 1200 });
  const user = { id: "cache-test-user", email: "cache@example.com", name: "Cache", surname: "Test", role: "user" };
  let serviceRequests = 0;
  await page.context().addCookies([{ name: "deployvera_user", value: encodeURIComponent(JSON.stringify(user)), url: baseURL! }]);
  await page.addInitScript(() => localStorage.setItem("deployvera:panel-tour:v3", "done"));
  await page.route(/\/api\/(refresh-token|me|services|invoices|logout)(\?|$)/, async route => {
    const path = new URL(route.request().url()).pathname;
    if (path === "/api/refresh-token") return route.fulfill({ json: { token: "test-access-token", expiresInSeconds: 3600, user } });
    if (path === "/api/me") return route.fulfill({ json: { user } });
    if (path === "/api/services") {
      serviceRequests++;
      return route.fulfill({ json: { services: [] } });
    }
    if (path === "/api/invoices") return route.fulfill({ json: { invoices: [] } });
    if (path === "/api/logout") return route.fulfill({ json: { status: "ok" } });
    return route.fulfill({ status: 404, json: { error: "Unexpected mock endpoint" } });
  });
  await page.goto("/clientarea/services");
  await expect(page.getByRole("button", { name: "Yenile", exact: true })).toBeVisible();
  await expect.poll(() => serviceRequests).toBe(1);
  await page.locator('a.hm-nl[href="/clientarea/invoices"]').click();
  await expect(page).toHaveURL(/\/clientarea\/invoices$/);
  // Sekmeye dönüşte çalışan dağıtım kuyruğu yoklaması diğer sayfaların önbelleğini bozmamalı.
  await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
  // Harman shell has no sidebar entry for /clientarea/services (Projects links to /clientarea); history back is the in-app route.
  await page.goBack();
  await expect(page).toHaveURL(/\/clientarea\/services$/);
  await expect(page.getByRole("button", { name: "Yenile", exact: true })).toBeVisible();
  expect(serviceRequests).toBe(1);
  await page.getByRole("button", { name: "Yenile", exact: true }).click();
  // Revisiting used the cached result; explicit refresh made exactly one new request.
  await expect.poll(() => serviceRequests).toBe(2);
  await page.getByRole("button", { name: "Çıkış yap", exact: true }).click();
  await expect(page).toHaveURL(/\/login/);
  // Re-enter in the same SPA/module lifetime, even with the same mocked token.
  await page.context().addCookies([{ name: "deployvera_user", value: encodeURIComponent(JSON.stringify(user)), url: baseURL! }]);
  await page.evaluate(() => { window.history.pushState(null, "", "/clientarea/services"); window.dispatchEvent(new PopStateEvent("popstate")); });
  await expect.poll(() => serviceRequests).toBe(3);
});

test("profil kayıtlı posta kodunu yeniden göstermez", async ({ page, baseURL }) => {
  const user = {
    id: "profile-privacy-user",
    email: "privacy@example.com",
    name: "Privacy",
    surname: "Test",
    role: "user",
    status: "ACTIVE",
    zip: "07190",
    address: null,
    city: "Antalya",
    country: "Türkiye",
    birthdate: null,
    gender: null,
    social_security_number: null,
    has_address: false,
    has_birthdate: false,
    has_gender: false,
    has_phone: false,
    has_identity_record: false,
    email_verified: true,
    phone_verified: false,
    build_failure_notifications: true,
  };
  await page.context().addCookies([{ name: "deployvera_user", value: encodeURIComponent(JSON.stringify(user)), url: baseURL! }]);
  await page.addInitScript(() => localStorage.setItem("deployvera:panel-tour:v3", "done"));
  await page.route(/\/api\/(refresh-token|me|deployments)(\?|$)/, async route => {
    const path = new URL(route.request().url()).pathname;
    if (path === "/api/refresh-token") return route.fulfill({ json: { token: "profile-test-token", expiresInSeconds: 3600, user } });
    if (path === "/api/me") return route.fulfill({ json: { user } });
    return route.fulfill({ json: { deployments: [] } });
  });

  await page.goto("/clientarea/profile");
  const zip = page.getByLabel(/Posta kodu/);
  await expect(zip).toHaveValue("");
  await expect(zip).toHaveAttribute("placeholder", "Kaydedilmiş değer gizli; değiştirmek için yeni değer girin.");
  await expect(page.getByText("07190", { exact: true })).toHaveCount(0);
});

test("ortak özet kartları dashboard ve clientarea sayfalarında yatay, taşmadan gösterilir", async ({ page, baseURL }) => {
  const user = { id: "metric-layout-user", email: "metrics@example.com", name: "Metric", surname: "Test", role: "user" };
  const service = {
    id: "metric-service",
    status: "ACTIVE",
    app_quota: 3,
    plan_kind: "CONTAINER",
    plan_name: { tr: "Konteyner", en: "Container", de: "Container", fr: "Conteneur", zh: "容器" },
    label: "Metric service",
    unit_price: 0,
    currency: "TRY",
    is_trial: false,
  };
  await page.context().addCookies([{ name: "deployvera_user", value: encodeURIComponent(JSON.stringify(user)), url: baseURL! }]);
  await page.addInitScript(() => localStorage.setItem("deployvera:panel-tour:v3", "done"));
  await page.route(/\/api\/(refresh-token|services|deployments|invoices|tickets)(\?|$)/, async route => {
    const path = new URL(route.request().url()).pathname;
    if (path === "/api/refresh-token") return route.fulfill({ json: { token: "metric-test-token", expiresInSeconds: 3600, user } });
    if (path === "/api/services") return route.fulfill({ json: { services: [service] } });
    if (path === "/api/deployments") return route.fulfill({ json: { deployments: [] } });
    if (path === "/api/invoices") return route.fulfill({ json: { invoices: [] } });
    return route.fulfill({ json: { tickets: [] } });
  });

  await page.setViewportSize({ width: 1920, height: 1080 });
  // The metric grid lives in the classic dashboard; Harman is the default shell, so opt into the classic layout (?eski=1, remembered in localStorage).
  await page.goto("/clientarea?eski=1");
  const firstMetric = page.locator('[data-tour="summary"] a').first();
  const iconBox = await firstMetric.locator("svg").first().boundingBox();
  const valueBox = await firstMetric.getByText("1", { exact: true }).boundingBox();
  expect(iconBox).not.toBeNull();
  expect(valueBox).not.toBeNull();
  // Dashboard stat strip (MetricCard layout="horizontal"): simge solda, değer yanında; ikisi aynı satırda (üst üste yığılmaz).
  expect(iconBox!.x + iconBox!.width).toBeLessThan(valueBox!.x);
  expect(Math.abs((iconBox!.y + iconBox!.height / 2) - (valueBox!.y + valueBox!.height / 2))).toBeLessThan(valueBox!.height);

  await page.goto("/clientarea/services");
  const serviceMetric = page.locator('[data-tour="services-summary"] > *').first();
  const serviceIconBox = await serviceMetric.locator("svg").first().boundingBox();
  const serviceValueBox = await serviceMetric.getByText("1", { exact: true }).boundingBox();
  expect(serviceIconBox).not.toBeNull();
  expect(serviceValueBox).not.toBeNull();
  expect(serviceValueBox!.x + serviceValueBox!.width).toBeLessThan(serviceIconBox!.x);
  expect(Math.abs((serviceIconBox!.y + serviceIconBox!.height / 2) - (serviceValueBox!.y + serviceValueBox!.height / 2))).toBeLessThan(serviceValueBox!.height);

  await page.setViewportSize({ width: 390, height: 844 });
  // On phones the summary sits in a collapsed "Özet" disclosure (calm-section).
  await page.locator("details.calm-section > summary", { hasText: "Özet" }).click();
  await expect(serviceMetric).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test("dağıtımları bağlı oldukları hizmet başlıkları altında gruplar", async ({ page, baseURL }) => {
  const user = { id: "deployment-groups-user", email: "groups@example.com", name: "Group", surname: "Test", role: "user" };
  const services = [
    { id: "service-alpha", label: "Alpha hizmeti", status: "ACTIVE", app_quota: 3, plan_kind: "CONTAINER", plan_name: { tr: "Container Pro", en: "Container Pro", de: "Container Pro", fr: "Container Pro", zh: "Container Pro" }, unit_price: "0", currency: "TRY", is_trial: false },
    { id: "service-beta", label: "Beta hizmeti", status: "ACTIVE", app_quota: 2, plan_kind: "CONTAINER", plan_name: { tr: "Container Standard", en: "Container Standard", de: "Container Standard", fr: "Container Standard", zh: "Container Standard" }, unit_price: "0", currency: "TRY", is_trial: false },
  ];
  const deployment = (id: string, name: string, serviceId: string) => ({
    id, name, service_id: serviceId, status: "LIVE", repo_url: `https://github.com/example/${name}`,
    branch: "main", port: 3000, domain: `${name}.apps.deployvera.com`, custom_domain: null,
    exposure: "PUBLIC", last_error: null, last_deployed_at: "2026-10-12T10:00:00.000Z",
  });
  const deployments = [
    deployment("deployment-alpha", "alpha-app", "service-alpha"),
    deployment("deployment-beta", "beta-app", "service-beta"),
    deployment("deployment-orphan", "orphan-app", "missing-service"),
  ];
  await page.context().addCookies([{ name: "deployvera_user", value: encodeURIComponent(JSON.stringify(user)), url: baseURL! }]);
  await page.addInitScript(() => localStorage.setItem("deployvera:panel-tour:v3", "done"));
  await page.route(/\/api\/(refresh-token|services|deployments|invoices|tickets)(\?|$)/, async route => {
    const path = new URL(route.request().url()).pathname;
    if (path === "/api/refresh-token") return route.fulfill({ json: { token: "deployment-groups-token", expiresInSeconds: 3600, user } });
    if (path === "/api/services") return route.fulfill({ json: { services } });
    if (path === "/api/deployments") return route.fulfill({ json: { deployments } });
    if (path === "/api/invoices") return route.fulfill({ json: { invoices: [] } });
    return route.fulfill({ json: { tickets: [] } });
  });

  await page.goto("/clientarea/deployments");
  const groups = page.locator('[data-tour="deployments-list"] section');
  await expect(groups).toHaveCount(3);
  await expect(groups.filter({ has: page.getByRole("heading", { name: "Alpha hizmeti" }) })).toContainText("alpha-app");
  await expect(groups.filter({ has: page.getByRole("heading", { name: "Beta hizmeti" }) })).toContainText("beta-app");
  await expect(groups.filter({ has: page.getByRole("heading", { name: "Bağlantısız dağıtımlar" }) })).toContainText("orphan-app");
});

for (const language of ["de", "fr"] as const) {
  test(`${language}: tarayıcı dili, blog seçimi ve tercih kalıcılığı`, async ({ browser }) => {
    const context = await browser.newContext({ locale: language === "de" ? "de-CH" : "fr-CA" });
    const page = await context.newPage();
    try {
      const vercelAlternativePath = language === "de" ? "/de/vercel-alternative" : "/fr/vercel-alternative";
      for (const path of ["/", "/blog", vercelAlternativePath, "/login"]) {
        await page.goto(path);
        await expect(page.locator("html")).toHaveAttribute("lang", language);
        await expect(page.locator("h1")).toBeVisible();
      }
      await page.goto("/blog/deploy-react-vite-portfolio");
      const heading = await page.locator("h1").innerText();
      await page.getByRole("button", { name: language === "de" ? "Sprache" : "Langue", exact: true }).first().click();
      await page.getByRole("option", { name: language === "de" ? "Français" : "Deutsch", exact: true }).click();
      await expect(page.locator("h1")).not.toHaveText(heading);
      await page.reload();
      await expect(page.locator("html")).toHaveAttribute("lang", language === "de" ? "fr" : "de");
      await expect(page).toHaveURL(/\/blog\/deploy-react-vite-portfolio$/);
      await page.setViewportSize({ width: 390, height: 844 });
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
    } finally { await context.close(); }
  });
}

test("language menu stays visible at the viewport bottom and inside clipped containers", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 600 });
  await page.goto("/login", { waitUntil: "networkidle" });
  const trigger = page.getByRole("button", { name: "Dil", exact: true });
  await expect(trigger).toBeVisible();
  // Reproduce a footer control within a sidebar that clips overflowing content.
  await trigger.evaluate((button) => {
    const container = button.parentElement!;
    Object.assign(container.style, {
      position: "fixed", bottom: "8px", left: "16px",
      height: "40px", overflow: "hidden", zIndex: "50",
    });
    // The auth header row is its own z-index:1 stacking context, so the later form row would cover the relocated control.
    const row = container.closest<HTMLElement>(".auth-form-side > div");
    if (row) row.style.zIndex = "50";
  });
  await trigger.click();
  const menu = page.getByRole("listbox");
  await expect(menu).toBeVisible();
  const bounds = await menu.boundingBox();
  const buttonBounds = await trigger.boundingBox();
  expect(bounds!.y).toBeGreaterThanOrEqual(0);
  expect(bounds!.y + bounds!.height).toBeLessThanOrEqual(buttonBounds!.y);
  await expect(page.getByRole("option", { name: "Français" })).toBeInViewport();
  await page.getByRole("option", { name: "Français" }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "fr");
  await page.getByRole("button", { name: "Langue", exact: true }).click();
  await page.keyboard.press("Escape");
  await expect(menu).toHaveCount(0);
});

test("service reference, temporary Compass access and PHP selection are discoverable", async ({ page, context, baseURL }) => {
  const user = { id: "fixture-user", email: "fixture@example.test", name: "Test", surname: "User", role: "USER" };
  const service = { id: "4ab16679-0000-4000-8000-000000000001", status: "ACTIVE", plan_kind: "CONTAINER", plan_name: { tr: "Konteyner Standart" }, unit_price: 0, currency: "TRY", app_quota: 3, deployment_count: 0, cpu_limit: 2, memory_mb: 4096, disk_gb: 10 };
  await context.addCookies([{ name: "deployvera_user", value: encodeURIComponent(JSON.stringify(user)), url: baseURL! }]);
  await page.addInitScript(() => localStorage.setItem("deployvera:panel-tour:v3", "done"));
  await page.route(/\/api\/(refresh-token|me|services|github|gitlab|managed-databases)(\/|\?|$)/, async route => {
    const path = new URL(route.request().url()).pathname;
    let json: object = {};
    if (path.endsWith("/refresh-token")) json = { user, token: "test-token", expiresInSeconds: 3600 };
    else if (path.endsWith("/me")) json = { user };
    else if (path.endsWith("/compass")) json = { active: false };
    else if (path.endsWith("/managed-databases")) json = { databases: [{ id: "test-mongo", name: "Test Mongo", engine: "MONGODB", status: "RUNNING", database_name: "test" }], quota: { used: 1, limit: 3 } };
    else if (path.endsWith("/database-connections")) json = { connections: [] };
    else if (path.endsWith("/services")) json = { services: [service] };
    else if (path.endsWith(service.id)) json = { service, deployments: [] };
    else if (path.includes("/github")) json = { github: { connected: false } };
    else if (path.includes("/gitlab")) json = { gitlab: { connected: false } };
    await route.fulfill({ json });
  });
  await page.goto("/clientarea/services");
  await expect(page.getByText("DV-4AB16679", { exact: true })).toBeVisible();
  await page.goto("/clientarea/services/" + service.id);
  await expect(page.getByText(/Konteyner Standart · DV-4AB16679/)).toBeVisible();
  await expect(page.getByText(/dış erişim henüz açık değildir/)).toHaveCount(0);
  await page.getByRole("tab", { name: "Veritabanları" }).click();
  await page.getByRole("button", { name: "Compass ile bağlan" }).click();
  await expect(page.getByText(/30 dakikalık, TLS korumalı/)).toBeVisible();
  await page.goto("/clientarea/deployments/new?service=" + service.id);
  await page.locator("input[type=url]").fill("https://github.com/example/site");
  await page.getByRole("button", { name: "Devam et" }).click();
  await page.getByText("Gelişmiş ayarlar", { exact: true }).click();
  const php = page.locator("select").filter({ has: page.locator('option[value="8.3"]') });
  await php.selectOption("8.3");
  await expect(php).toHaveValue("8.3");
  await page.getByRole("button", { name: "Yöntemi değiştir" }).click();
  await page.getByRole("radio", { name: /Statik site/ }).check();
  await expect(php).toHaveCount(0);
});


test("hero sahnesi ekran dışında durur; azaltılmış harekette giriş animasyonu ve sahne hareketsizdir", async ({ page }) => {
  await mockCatalog(page);
  await page.goto("/tr");
  const hero = page.locator(".orbit-hero");
  await expect(hero).toHaveAttribute("data-paused", "false");
  await page.locator("#docker").scrollIntoViewIfNeeded();
  await expect(hero).toHaveAttribute("data-paused", "true");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await expect(page.locator(".orbit-scene")).toBeVisible();
  await expect(page.locator("main canvas")).toHaveCount(0);
  expect(await page.locator(".orbit-twinkle").first().evaluate((el) => getComputedStyle(el).animationName)).toBe("none");
});

test("kapanıştaki ana hat 'Push. Deploy. Done.' tek metin olarak görünür, taşma yaratmaz; azaltılmış harekette hemen görünür", async ({ page }) => {
  await mockCatalog(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/tr");
  const motto = page.locator(".nova-closing .nova-motto");
  await expect(motto).toHaveText("Push.Deploy.Done.");
  await page.locator(".nova-closing").scrollIntoViewIfNeeded();
  await expect(motto.locator(".nova-motto-w").first()).toHaveCSS("opacity", "1");
  await expect(page.locator(".nova-closing h2")).toContainText("Kod sizden, sunucu bizden.");
  await expect(page.locator(".nova-closing-word")).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await page.locator(".nova-closing").scrollIntoViewIfNeeded();
  await expect(motto.locator(".nova-motto-w").first()).toHaveCSS("opacity", "1");
});

test("kapanış CTA'sı ve footer açık koyu temada mobil ve geniş ekranlara sığar", async ({ page }) => {
  await mockCatalog(page);
  await page.goto("/tr");
  for (const theme of ["light", "dark"]) {
    await page.evaluate(value => document.documentElement.dataset.theme = value, theme);
    for (const width of [375, 1440, 2300]) {
      await page.setViewportSize({ width, height: 900 });
      const cta = page.locator(".nova-closing");
      await cta.scrollIntoViewIfNeeded();
      await expect(cta).toBeVisible();
      await expect(cta.getByRole("link", { name: "Hemen başla" })).toHaveAttribute("href", /\/register\?plan=container-basic&currency=TRY$/); // primary entry: Studio is paid from day one, no trial
      const box = await cta.boundingBox();
      expect(box!.x).toBeGreaterThanOrEqual(0);
      expect(box!.x + box!.width).toBeLessThanOrEqual(width);
      const wordmark = page.locator("[data-scroll-wordmark]");
      if (width <= 680) {
        // The compact phone layout deliberately drops the outlined footer signature (nova.css, max-width: 680px).
        await expect(wordmark).toBeHidden();
        await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
        continue;
      }
      await wordmark.scrollIntoViewIfNeeded();
      const word = await wordmark.boundingBox();
      const parent = await page.locator(".footer-wordmark").boundingBox();
      expect(word!.y).toBeLessThan(parent!.y + parent!.height);
      expect(word!.x).toBeGreaterThanOrEqual(parent!.x);
      expect(word!.x + word!.width).toBeLessThanOrEqual(parent!.x + parent!.width);
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
  }
});

test("hero başlığı ve ürün görseli mobilde de taşmadan çalışır", async ({ page }) => {
  await mockCatalog(page);
  await page.goto("/tr");
  for (const width of [1440, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    const stage = await page.locator(".orbit-scene").boundingBox();
    expect(stage).not.toBeNull();
    expect(stage!.x).toBeGreaterThanOrEqual(-1);
    expect(stage!.x + stage!.width).toBeLessThanOrEqual(width + 1);
    await expect(page.locator("#offer-heading")).toBeVisible();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});

const SESSION_HINT = encodeURIComponent(JSON.stringify({ id: "e2e-user", email: "user@example.com", name: "Test", surname: "User", role: "user" }));

test("oturum ipucuyla login ve register form çizmeden sunucudan panele yönlenir", async ({ request }) => {
  for (const [path, target] of [
    ["/login", "/clientarea"],
    ["/register", "/clientarea"],
    ["/register?pilot=design-partner", "/clientarea/support?new=1&pilot=design-partner"],
    ["/register?category=container&plan=container-standard&period=yearly", "/clientarea/order?category=container&plan=container-standard&period=yearly"],
    ["/login?next=%2Fclientarea%2Fservices", "/clientarea/services"],
    ["/login?next=https%3A%2F%2Fexample.com", "/clientarea"],
  ]) {
    const response = await request.get(path, { headers: { Cookie: `deployvera_user=${SESSION_HINT}` }, maxRedirects: 0 });
    expect(response.status()).toBe(302);
    expect(response.headers().location).toBe(target);
    expect(response.headers()["cache-control"]).toContain("no-store");
    expect(await response.text()).not.toContain('type="password"');
  }
  const anonymous = await request.get("/login", { headers: { Cookie: "deployvera_user=broken" }, maxRedirects: 0 });
  expect(anonymous.status()).toBe(200);
  expect(await anonymous.text()).toContain('type="password"');
});

test("süresi dolmuş oturum ipucu giriş yönlendirme döngüsü oluşturmaz", async ({ page, baseURL }) => {
  await page.context().addCookies([{ name: "deployvera_user", value: SESSION_HINT, url: baseURL! }]);
  let refreshes = 0;
  await page.route("**/api/refresh-token", async route => {
    refreshes++;
    await route.fulfill({ status: 401, json: { status: "error", code: "INVALID_REFRESH", message: "Session expired" } });
  });
  await page.goto("/register?pilot=design-partner");
  await expect(page).toHaveURL(/\/login\?reason=expired/);
  await expect(page.getByLabel("Şifre", { exact: true })).toBeVisible();
  // One refresh from the panel guard, one from the login page's own session-recovery effect (it runs on every /login visit).
  // A redirect loop would keep growing, so the count must stay put.
  expect(refreshes).toBe(2);
  await page.waitForTimeout(1_000);
  expect(refreshes).toBe(2);
  expect(new URL(page.url()).searchParams.get("next")).toBe("/clientarea/support?new=1&pilot=design-partner");
});

test("landing açıkken oturum oluşsa da kayıt bağlantısı formu göstermeden yönlenir", async ({ page, baseURL }) => {
  await mockCatalog(page);
  await page.goto("/tr");
  await page.context().addCookies([{ name: "deployvera_user", value: SESSION_HINT, url: baseURL! }]);
  let release!: () => void;
  const gate = new Promise<void>(resolve => { release = resolve; });
  await page.route("**/api/refresh-token", async route => { await gate; await route.abort(); });
  try {
    await page.getByRole("navigation").getByRole("link", { name: "Kayıt Ol", exact: true }).click();
    await expect(page).toHaveURL(/\/clientarea$/);
    await expect(page.locator('input[type="password"]')).toHaveCount(0);
  } finally {
    release();
  }
});

test("landing content is visible without JavaScript or third-party fonts", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, locale: "tr-TR" });
  const page = await context.newPage();
  const fontRequests: string[] = [];
  page.on("request", request => {
    if (/fonts\.(googleapis|gstatic)\.com/.test(request.url())) fontRequests.push(request.url());
  });
  await page.goto(`${baseURL}/tr`);
  await expect(page.locator("h1")).toBeVisible();
  await expect(page.locator(".nova-hero .nova-actions .nova-button-primary")).toBeVisible();
  expect(await page.locator("[data-reveal]").evaluateAll(elements => elements.every(el => getComputedStyle(el).opacity === "1"))).toBe(true);
  expect(fontRequests).toEqual([]);
  expect(await page.locator("main canvas").count()).toBe(0);
  await context.close();
});



test("deployment controls keep the primary action reachable and stop queued builds without a timer", async ({ page, baseURL }) => {
  const user = { id: "runtime-test-user", email: "runtime@example.com", name: "Runtime", role: "user" };
  let cancelled = false;
  const deployment = {
    id: "runtime-app", service_id: "runtime-service", name: "demo-app",
    repo_url: "https://github.com/example/app", branch: "main", build_pack: "nixpacks", port: 3000,
    domain: "https://example.apps.deployvera.com", custom_domain: null, auto_deploy: false,
    status: "LIVE", last_error: "runtime_crash_loop", created_at: "2026-10-06T10:00:00Z",
    last_deployed_at: null, service_status: "ACTIVE", service_is_trial: false,
  };
  await page.context().addCookies([{ name: "deployvera_user", value: encodeURIComponent(JSON.stringify(user)), url: baseURL! }]);
  await page.addInitScript(() => localStorage.setItem("deployvera:panel-tour:v3", "done"));
  await page.route(/\/api\/(?:refresh-token|me|services|invoices|deployments)(?:\/|\?|$)/, async route => {
    const path = new URL(route.request().url()).pathname;
    if (path.endsWith("/refresh-token")) return route.fulfill({ json: { token: "runtime-test-token", expiresInSeconds: 3600, user } });
    if (path.endsWith("/me")) return route.fulfill({ json: { user } });
    if (path.endsWith("/services")) return route.fulfill({ json: { services: [] } });
    if (path.endsWith("/invoices")) return route.fulfill({ json: { invoices: [] } });
    if (path.endsWith("/rollback-options")) return route.fulfill({ json: { options: [] } });
    if (path.endsWith("/builds/queued-build/cancel")) {
      expect(route.request().method()).toBe("POST");
      cancelled = true;
      return route.fulfill({ json: { deployment } });
    }
    if (path.endsWith("/builds")) return route.fulfill({ json: { builds: [{
      id: "queued-build", status: cancelled ? "cancelled-by-user" : "queued", commit: "abc1234",
      startedAt: "2026-10-06T10:00:00Z", durationSeconds: null, trigger: "MANUAL", forceRebuild: false,
    }] } });
    if (path.includes("/deployments/runtime-app")) return route.fulfill({ json: { deployment } });
    return route.fulfill({ json: {} });
  });
  await page.goto("/clientarea/deployments/runtime-app");
  // "Projeye git" is the primary action only for a LIVE deployment (a crash loop is reported on a live one).
  const project = page.getByRole("link", { name: "Projeye git", exact: true });
  await expect(project).toBeVisible();
  expect((await project.boundingBox())!.height).toBeGreaterThanOrEqual(28);
  await expect(page.getByRole("status").filter({ hasText: "Uygulama yeniden başlatma döngüsünde" })).toBeVisible();
  // No ticking duration counters; the resource-usage placeholders ("— vCPU", "— MB") are static numerals, not timers.
  await expect(page.locator(".tabular-nums").filter({ hasNotText: /vCPU|MB/ })).toHaveCount(0);
  // The in-page domain guide ("Kılavuzu gör") and "DNS kayıtlarını hazırla" moved to the Domains connect wizard; they are covered by custom-domains.public.spec.ts.
  await page.getByRole("tab", { name: /^Derlemeler ve günlükler/ }).click();
  await page.getByRole("button", { name: "Derlemeyi durdur", exact: true }).click();
  await expect(page.getByText("Derleme iptal edildi.", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Derlemeyi durdur", exact: true })).toHaveCount(0);
  expect(cancelled).toBe(true);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(project).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

// Tablo yalnız katalogda ücretsiz plan varken çizilir; LIVE_CATALOG onu içermez.
async function mockCatalogWithFree(page: Page) {
  const free = { ...LIVE_CATALOG.plans[0], id: "container-free", name: { tr: "Ücretsiz", en: "Free", zh: "免费" }, monthly_price: "0.00", yearly_price: "0.00" };
  await page.route("**/api/plans**", (route) => route.fulfill({ json: { ...LIVE_CATALOG, plans: [free, ...LIVE_CATALOG.plans] } }));
}

test("paket karşılaştırması ücretsizde olmayan özelliği dahil göstermez", async ({ page }) => {
  await mockCatalogWithFree(page);
  await page.goto("/docker");
  const table = page.getByTestId("plan-compare");
  const row = table.getByRole("row", { name: /Kendi alan adınız/ });
  await expect(row.getByRole("cell").first()).toHaveText("Dahil değil");
  await expect(row.getByRole("cell").last()).toHaveText("Dahil");
});

test("paket karşılaştırması telefonda sayfayı yana kaydırmaz", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await mockCatalogWithFree(page);
  await page.goto("/docker");
  await expect(page.getByTestId("plan-compare")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
