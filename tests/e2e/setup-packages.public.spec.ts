import { expect, test, type Page } from "@playwright/test";

const stubPlans = (page: Page) => page.route("**/api/plans**", (route) => route.fulfill({ json: { status: "ok", plans: [], founderOffer: null } }));
const language = (page: Page, baseURL: string, lang: string) => page.context().addCookies([{ name: "deployvera_lang", value: lang, url: baseURL }]);

async function expectNoFakePricing(page: Page) {
  const struck = await page.evaluate(() => [...document.querySelectorAll("del, s, strike")].length
    + [...document.querySelectorAll("body *")].filter((el) => getComputedStyle(el).textDecorationLine.includes("line-through")).length);
  expect(struck).toBe(0);
  const hrefs = await page.locator("[data-testid=setup-packages] a").evaluateAll((links) => links.map((a) => a.getAttribute("href") ?? ""));
  expect(hrefs.length).toBe(5); // 4 setup packages + Business waitlist link
  for (const href of hrefs) expect(href).not.toContain("category=");
}

test("/docker shows setup packages in TRY for Turkish visitors and links to /contact", async ({ page, baseURL }) => {
  await language(page, baseURL!, "tr");
  await stubPlans(page);
  await page.goto("/docker");
  const section = page.getByTestId("setup-packages");
  await expect(section.getByRole("heading", { name: "Kurulum paketleri" })).toBeVisible();
  await expect(section.locator("[data-setup-package=golive]")).toContainText("₺5.490");
  await expect(section.locator("[data-setup-package=quick]")).toContainText("₺1.799");
  await expect(section.locator("[data-setup-package=migration]")).toContainText("₺5.490");
  await expect(section.locator("[data-setup-package=agency]")).toContainText("₺14.490");
  await expect(section.getByRole("link", { name: "Kurulum iste" }).nth(2)).toHaveAttribute("href", "/contact?topic=setup&package=migration");
  await expect(page.getByTestId("business-waitlist")).toContainText("8 vCPU, 8 GB RAM, 50 GB disk, 25 uygulama");
  await expect(page.getByRole("link", { name: "Bekleme listesine yazıl" })).toHaveAttribute("href", "/contact?topic=business");
  await expect(page.getByTestId("business-waitlist")).not.toContainText(/[₺$€]\s?\d/);
  await expectNoFakePricing(page);
});

test("/docker shows setup packages in USD for English visitors", async ({ page, baseURL }) => {
  await language(page, baseURL!, "en");
  await stubPlans(page);
  await page.goto("/docker");
  const section = page.getByTestId("setup-packages");
  await expect(section.getByRole("heading", { name: "Setup packages" })).toBeVisible();
  await expect(section.locator("[data-setup-package=quick]")).toContainText("$49");
  await expect(section.locator("[data-setup-package=migration]")).toContainText("$149");
  await expect(section.locator("[data-setup-package=agency]")).toContainText("$390");
  await expect(section).toContainText("Optional; you can always set up yourself for free.");
  await expect(page.getByRole("link", { name: "Join the waitlist" })).toHaveAttribute("href", "/contact?topic=business");
  await expectNoFakePricing(page);
});

test("/contact tolerates the setup and business query parameters", async ({ page }) => {
  await page.goto("/contact?topic=setup&package=quick");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

for (const path of ["/docker", "/tr/docker-hosting", "/en/docker-hosting"]) {
  test(`${path} setup section does not overflow at 375px`, async ({ page }) => {
    await stubPlans(page);
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto(path);
    await expect(page.getByTestId("setup-packages")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}
