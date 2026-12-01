import { expect, test, type Page } from "@playwright/test";
import fs from "node:fs";

const catalog = JSON.parse(fs.readFileSync(new URL("../fixtures/public-plans-live-usd.json", import.meta.url), "utf8"));

test.use({ bypassCSP: true });

async function landingRequests(page: Page, size: { width: number; height: number }) {
  const urls: string[] = [];
  page.on("request", (request) => urls.push(request.url()));
  await page.addInitScript(() => localStorage.setItem("deployvera_measurement_consent", "rejected"));
  await page.route((url) => url.pathname.startsWith("/api/"), (route) => route.fulfill({ json: catalog }));
  await page.setViewportSize(size);
  await page.goto("/en", { waitUntil: "load" });
  return {
  };
}

  const requests = await landingRequests(page, { width: 390, height: 844 });
  expect(requests.scene).toEqual([]);
});

  const context = await browser.newContext({ baseURL, hasTouch: true, isMobile: true, viewport: { width: 844, height: 390 } });
  const page = await context.newPage();
  const requests = await landingRequests(page, { width: 844, height: 390 });
  expect(requests.scene).toEqual([]);
  await context.close();
});

  const requests = await landingRequests(page, { width: 1280, height: 800 });
});
