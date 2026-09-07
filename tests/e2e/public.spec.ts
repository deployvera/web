import { expect, test } from "@playwright/test";

test("giriş ekranı ve temel bağlantılar açılır", async ({ page }) => {
  await page.goto("/login");

  await expect(page.getByRole("heading", { name: "Tekrar hoş geldiniz" })).toBeVisible();
  await expect(page.getByLabel("E-posta adresi")).toBeVisible();
  await expect(page.getByLabel("Şifre", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Giriş yap" })).toBeEnabled();
  await expect(page.getByRole("link", { name: "Şifremi unuttum" })).toHaveAttribute(
    "href",
    "/forgot-password",
  );
});

test("oturumsuz müşteri yolu girişe, gizli yönetici yolu 404'e gider", async ({ page }) => {
  await page.goto("/clientarea");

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
