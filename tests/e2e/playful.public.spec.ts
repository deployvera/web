import { test, expect } from "@playwright/test";
import fs from "node:fs";

const catalog = JSON.parse(fs.readFileSync(new URL("../fixtures/public-plans-legacy-free-founder.json", import.meta.url), "utf8"));
const quiet = (page: import("@playwright/test").Page) =>
  page.addInitScript(() => localStorage.setItem("deployvera_measurement_consent", "rejected"));

test("resource slider recommends the smallest plan, highlights its card and overflows past the catalog", async ({ page }) => {
  await quiet(page);
  await page.route("**/api/plans**", (route) => route.fulfill({ json: { ...catalog, founderOffer: { remaining: 0, discount_percent: "0" } } }));
  await page.goto("/docker");
  const block = page.getByTestId("resource-slider");
  await expect(block).toBeVisible();
  const result = page.getByTestId("resource-result");
  await expect(result).toContainText("Konteyner Ücretsiz");
  const [cpu, ram] = await block.locator("input[type=range]").all();
  await ram.fill("2");
  await expect(result).not.toContainText("Konteyner Ücretsiz");
  await expect(page.locator("article.pl-recommended")).toHaveCount(1);
  await expect(result.getByRole("link", { name: "Bu paketi seç" })).toHaveAttribute("href", /\/register\?category=container&plan=/);
  const max = Number(await cpu.getAttribute("max"));
  await cpu.fill(String(max));
  await expect(result).toContainText("Business");
  await expect(result.getByRole("link")).toHaveAttribute("href", "/contact?topic=business");
  await expect(page.locator("article.pl-recommended")).toHaveCount(0);
});
