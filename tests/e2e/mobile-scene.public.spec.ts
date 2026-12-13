import { expect, test, type Page } from "@playwright/test";
import fs from "node:fs";

const catalog = JSON.parse(fs.readFileSync(new URL("../fixtures/public-plans-live-usd.json", import.meta.url), "utf8"));

test.use({ bypassCSP: true });

/** URLs the landing requested: the Orbit hero is inline SVG, so no WebGL module and no sculpture image may be fetched on any screen. */
async function landingRequests(page: Page, size: { width: number; height: number }) {
  const urls: string[] = [];
  page.on("request", (request) => urls.push(request.url()));
  await page.addInitScript(() => localStorage.setItem("deployvera_measurement_consent", "rejected"));
  await page.route((url) => url.pathname.startsWith("/api/"), (route) => route.fulfill({ json: catalog }));
  await page.setViewportSize(size);
  await page.goto("/en", { waitUntil: "load" });
  await page.waitForTimeout(3000);
  return {
    scene: urls.filter((url) => /nova-scene\.client|sculpture-rig|three/.test(url)),
    sculptureImages: urls.filter((url) => /glass-sculpture/.test(url)),
  };
}

test("a phone gets the inline Orbit scene and downloads no 3D module or sculpture image", async ({ page }) => {
  const requests = await landingRequests(page, { width: 390, height: 844 });
  expect(requests.scene).toEqual([]);
  expect(requests.sculptureImages).toEqual([]);
  await expect(page.locator(".orbit-scene")).toBeVisible();
  expect(await page.locator("main canvas").count()).toBe(0);
});

test("a landscape phone (small touch screen) also loads no 3D module", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, hasTouch: true, isMobile: true, viewport: { width: 844, height: 390 } });
  const page = await context.newPage();
  const requests = await landingRequests(page, { width: 844, height: 390 });
  expect(requests.scene).toEqual([]);
  await context.close();
});

test("a desktop screen loads no 3D module either (the hero is SVG)", async ({ page }) => {
  const requests = await landingRequests(page, { width: 1280, height: 800 });
  expect(requests.scene).toEqual([]);
  expect(requests.sculptureImages).toEqual([]);
});
