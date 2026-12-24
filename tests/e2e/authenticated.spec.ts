import { expect, test } from "@playwright/test";

const email = process.env.E2E_USER_EMAIL;
const password = process.env.E2E_USER_PASSWORD;

async function login(page: import("@playwright/test").Page) {
  await page.goto("/login");
  await page.getByLabel("E-posta adresi").fill(email!);
  await page.getByLabel("Şifre", { exact: true }).fill(password!);
  await page.getByRole("button", { name: "Giriş yap" }).click();
  await expect(page).toHaveURL(/\/clientarea(?:\/)?$/, { timeout: 15_000 });
}

test.describe("gerçek kullanıcı oturumu", () => {
  test.skip(!email || !password, "E2E_USER_EMAIL ve E2E_USER_PASSWORD gerekli");

  test("giriş, panel erişimi ve çıkış", async ({ page }) => {
    await login(page);
    await expect(page.getByRole("navigation")).toBeVisible();

    const failedDeployments = page.locator('a[href="/clientarea/deployments?status=failed"]');
    await expect(failedDeployments).toBeVisible();
    await failedDeployments.click();
    await expect(page).toHaveURL(/\/clientarea\/deployments\?status=failed$/);

    await page.getByRole("button", { name: /çıkış/i }).click();
    await expect(page).toHaveURL(/\/login$/);
  });

  test("profil değişikliği kalıcıdır ve test sonunda geri alınır", async ({ page }) => {
    await login(page);
    await page.goto("/clientarea/profile");

    const city = page.getByLabel("Şehir");
    await expect(city).toBeVisible();
    const original = await city.inputValue();
    const temporary = `E2E-${Date.now()}`;

    try {
      await city.fill(temporary);
      await page.getByRole("button", { name: "Değişiklikleri kaydet" }).click();
      await expect(page.getByText("Profil bilgileriniz güncellendi.")).toBeVisible();

      await page.reload();
      await expect(page.getByLabel("Şehir")).toHaveValue(temporary);
    } finally {
      await page.getByLabel("Şehir").fill(original);
      await page.getByRole("button", { name: "Değişiklikleri kaydet" }).click();
      await expect(page.getByText("Profil bilgileriniz güncellendi.")).toBeVisible();
    }
  });

  /**
   * DİKKAT — bu test GERÇEK bir hizmet ve fatura oluşturur, geri almıyor.
   *
   * Panelde (ve backend'de) bir "hizmeti iptal et" ekranı henüz yok —
   * `cancelService` API'si var ama hiçbir yerden çağrılmıyor — bu yüzden
   * profil testindeki gibi bir `finally` ile eski hâline döndüremiyoruz.
   * Her çalıştırmada e2e kullanıcısında yeni bir "Konteyner Başlangıç"
   * hizmeti + faturası kalır (bkz. PROJECT_STATUS.md Iyzico bölümü).
   */
  test("gerçek bir paket sipariş edilir ve faturası oluşur", async ({ page }) => {
    await login(page);
    await page.goto("/clientarea/order?category=container");

    await expect(page.getByRole("heading", { name: "Konteyner Başlangıç" })).toBeVisible();

    /*
     * Bu test bilerek GERÇEK bir ücretli sipariş oluşturur — deneme değil.
     * Konteyner paketleri artık 14 günlük denemeye açık: hesap denemesini
     * daha önce kullanmadıysa kart üstte "N gün ücretsiz dene" düğmesini,
     * asıl satın alma düğmesini ise "veya doğrudan satın al" etiketiyle
     * altta gösterir; deneme zaten kullanılmışsa eskisi gibi tek "Bu paketi
     * al" düğmesi kalır. İkisi de aynı sipariş akışına gider.
     */
    const buyDirectly = page.getByRole("button", { name: "veya doğrudan satın al" }).first();
    const buyPlain = page.getByRole("button", { name: "Bu paketi al" }).first();
    if (await buyDirectly.isVisible().catch(() => false)) {
      await buyDirectly.click();
    } else {
      await buyPlain.click();
    }

    await expect(page.getByRole("heading", { name: "Siparişiniz oluşturuldu" })).toBeVisible({
      timeout: 15_000,
    });
    await expect(page.getByText(/^NMB-\d{4}-\d{4}$/)).toBeVisible();

    // Yerel ortamda AUTO_APPROVE_PAYMENTS açık olabilir (fatura anında
    // ödenir) ya da kapalı olabilir (Iyzico'nun ödeme sayfasına yönlenilir)
    // — panel de aynı dallanmayı yapıyor, test ikisini de kabul ediyor.
    const goToInvoice = page.getByRole("link", { name: "Faturaya git" });
    const payNow = page.getByRole("link", { name: "Şimdi öde" });
    await expect(goToInvoice.or(payNow)).toBeVisible();

    if (await goToInvoice.isVisible()) {
      await goToInvoice.click();
      await expect(page.getByText("Ödendi", { exact: true })).toBeVisible();
    } else {
      await payNow.click();
      await expect(page).toHaveURL(/\/pay$/);
      await expect(page.getByText(/Iyzico'nun güvenli sayfasında/)).toBeVisible();
    }
  });
});
