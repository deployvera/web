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
});
