import { expect, test } from "@playwright/test";

test("ilk ziyarette tarayıcı dili seçilir ve kullanıcının sonraki tercihi saklanır", async ({ browser }) => {
  const context = await browser.newContext({ locale: "en-US" });
  const page = await context.newPage();

  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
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
  await expect(page.getByRole("link", { name: "Giriş yap" })).toBeVisible();

  await context.close();
});

  await page.goto("/");
  const wordmark = page.locator("[data-scroll-wordmark]");
  await wordmark.scrollIntoViewIfNeeded();
  await expect(wordmark).toBeVisible();
  await expect(wordmark).toContainText("DeployVera");

});



});

  await page.goto("/");

  await expect(page.getByText("12.400+")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Sunucular" })).toHaveCount(0);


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
  await expect(page.getByText("Ölçüsüz trafik*")).toBeVisible();
  await expect(page.getByText("%99,9 hedef uptime")).toBeVisible();
});
