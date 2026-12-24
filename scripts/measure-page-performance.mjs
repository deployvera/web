// Run against a local production preview, not Vite's development server.
import { chromium } from "@playwright/test";

const url = process.argv[2] ?? "http://127.0.0.1:4193/tr";
const browser = await chromium.launch();
const results = [];
try {
  for (let run = 0; run < 3; run++) {
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: "tr-TR" });
    // Identical preferences make Vary: Cookie test a genuine warm-cache hit.
    await context.addCookies([{ name: "deployvera_lang", value: "tr", url }]);
    const page = await context.newPage();
    const cdp = await context.newCDPSession(page);
    await cdp.send("Network.enable");
    // 750 kbit/s down, 250 kbit/s up; throughput arguments are bytes/second.
    await cdp.send("Network.emulateNetworkConditions", {
      offline: false, latency: 150, downloadThroughput: 93750, uploadThroughput: 31250,
    });
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await page.addInitScript(() => {
      window.benchmarkLcp = 0;
      new PerformanceObserver(list => {
        window.benchmarkLcp = list.getEntries().at(-1).startTime;
      }).observe({ type: "largest-contentful-paint", buffered: true });
    });
    for (const mode of ["cold", "warm"]) {
      await page.goto(url, { waitUntil: "networkidle", timeout: 90_000 });
      await page.waitForTimeout(1000);
      results.push({ run, mode, ...await page.evaluate(() => ({
        fcp: performance.getEntriesByName("first-contentful-paint")[0]?.startTime,
        lcp: window.benchmarkLcp,
        htmlBytes: performance.getEntriesByType("navigation")[0].transferSize,
        jsBytes: performance.getEntriesByType("resource")
          .filter(resource => resource.name.endsWith(".js"))
          .reduce((sum, resource) => sum + resource.transferSize, 0),
      })) });
    }
    await context.close();
  }
  console.log(JSON.stringify(results, null, 2));
} finally {
  await browser.close();
}
