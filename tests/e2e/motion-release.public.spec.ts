import { test, expect } from "@playwright/test";
import fs from "node:fs";
const catalog = JSON.parse(
  fs.readFileSync(
    new URL("../fixtures/public-plans-live.json", import.meta.url),
    "utf8",
  ),
);
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem("deployvera_measurement_consent", "rejected"),
  );
  await page.route(
    (url) => url.pathname.startsWith("/api/"),
    (route) =>
      route.fulfill({
        json: new URL(route.request().url()).pathname.endsWith("/plans")
          ? catalog
          : {},
      }),
  );
});
test("new main landing has one clear hero, real proof, plans and working FAQ", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/tr");
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(
    page.getByRole("heading", { name: "Bilgisayarı kapatınca müşterinin botu da mı susuyor?" }),
  ).toBeVisible();
  // The colleague's quote sits small in the proof section (the hero carries no card any more).
  await expect(
    page.locator("#live-proof .nova-quote").getByText("Meltem Tekeli Akdağ", { exact: true }),
  ).toBeVisible();
  await expect(page.locator("#offer-heading")).toBeVisible();
  // Orbit hero: original inline-SVG scene, no video, no canvas, no WebGL.
  await expect(page.locator(".nova-hero .orbit-scene")).toBeAttached();
  await expect(page.locator(".nova-hero video, .nova-hero canvas")).toHaveCount(0);
  for (const id of ["ai-agents", "live-proof", "docker", "plans", "faq"]) await expect(page.locator(`#${id}`)).toBeAttached();
  await expect(page.locator("#veyra")).toHaveCount(0);
  // live catalogue: no free plan, so the hero offers a plain start
  await expect(page.locator(".nova-hero .nova-actions").getByRole("link", { name: "Hemen başla" })).toHaveAttribute("href", /\/register\?plan=container-basic/);
  await expect(page.getByTestId("trial-line")).toHaveCount(0);
  await page.locator("#plans").scrollIntoViewIfNeeded();
  await expect(page.locator(".nova-plans article")).toHaveCount(2); // Studio and Agency; Private is a contact link under the cards
  await expect(page.locator(".nova-founder")).toHaveCount(0);
  await expect(page.locator(".nova-plans .is-free")).toHaveCount(0);
  await expect(page.getByTestId("trial-badge")).toHaveCount(0);
  await page.locator("#faq summary").first().click();
  await expect(page.locator("#faq details[open]")).toHaveCount(1);
  await page.evaluate(() =>
    document
      .querySelectorAll("[data-reveal]")
      .forEach((e) => e.classList.add("is-visible")),
  );
  await page.screenshot({
    path: "/tmp/deployvera-motion-page.png",
    fullPage: false,
    animations: "disabled",
  });
  await page.goto("/tr");
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({
    path: "/tmp/deployvera-motion-hero.png",
    animations: "disabled",
  });
});
test("all languages work on narrow screens with reduced motion", async ({
  page,
  baseURL,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  for (const lang of ["tr", "en", "de", "fr", "zh"]) {
    await page
      .context()
      .addCookies([{ name: "deployvera_lang", value: lang, url: baseURL! }]);
    await page.goto("/");
    await expect(page.locator("h1")).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    expect(await page.locator("#faq summary").count()).toBeGreaterThanOrEqual(5);
    expect(await page.locator("main").textContent()).not.toMatch(
      /undefined|footer\.description|plans\.month/,
    );
  }
  await page.goto("/tr");
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({
    path: "/tmp/deployvera-motion-mobile.png",
    animations: "disabled",
  });
});

test('native page scroll moves the hero away; nothing pins the viewport and no WebGL is mounted',async({page})=>{
 await page.setViewportSize({width:1440,height:960});await page.goto('/tr');
 expect(await page.locator('canvas').count()).toBe(0);
 const titleTop=await page.locator('#offer-heading').evaluate(e=>e.getBoundingClientRect().top);
 expect(await page.locator('.nova-hero').evaluate(e=>getComputedStyle(e).position)).not.toBe('sticky');
 await expect(page.locator('#veyra')).toHaveCount(0);
 await page.locator('#docker').scrollIntoViewIfNeeded();
 expect(await page.locator('#offer-heading').evaluate(e=>e.getBoundingClientRect().top)).toBeLessThan(titleTop-100);
 await expect(page.locator('#docker .nova-steps li')).toHaveCount(3);
 await expect(page.locator('#docker .nova-steps li').first()).toBeVisible();
 await page.evaluate(()=>scrollTo(0,0));
 await page.emulateMedia({reducedMotion:'reduce'});await page.reload();await expect(page.locator('.orbit-scene')).toBeVisible();expect(await page.locator('.orbit-hero .orbit-ln-i').first().evaluate(e=>getComputedStyle(e).animationName)).toBe('none');
 await page.locator('#docker').scrollIntoViewIfNeeded();
 for(const el of await page.locator('#docker [data-reveal]').all())await expect(el).toHaveCSS('opacity','1');
});

test('phone hero scene stays inside the viewport and the copy never overflows',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto('/tr');
 const stage=page.locator('.orbit-scene');await expect(stage).toBeVisible();
 for(const width of [320,375,390,430,680]){
  await page.setViewportSize({width,height:844});
  const art=await stage.boundingBox(),copy=await page.locator('.nova-hero-copy').boundingBox();
  expect(art!.x).toBeGreaterThanOrEqual(-1);expect(art!.x+art!.width).toBeLessThanOrEqual(width+1);
  expect(copy!.x).toBeGreaterThanOrEqual(-1);expect(copy!.x+copy!.width).toBeLessThanOrEqual(width+1);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
});
