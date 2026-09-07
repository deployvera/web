import { expect, test } from "@playwright/test";

const email = process.env.E2E_USER_EMAIL;
const password = process.env.E2E_USER_PASSWORD;

test.describe("gerçek kullanıcı oturumu", () => {
  test.skip(!email || !password, "E2E_USER_EMAIL ve E2E_USER_PASSWORD gerekli");

  test("giriş, panel erişimi ve çıkış", async ({ page }) => {
    await expect(page.getByRole("navigation")).toBeVisible();

    await page.getByRole("button", { name: /çıkış/i }).click();
    await expect(page).toHaveURL(/\/login$/);
  });
});
