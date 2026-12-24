import { defineConfig, devices } from "@playwright/test";

const baseURL = process.env.E2E_BASE_URL ?? "http://127.0.0.1:5173";
const port = new URL(baseURL).port || "5173";

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: false,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL,
    // Mevcut metin testleri Türkçe arayüzü doğruluyor. Tarayıcı dilinden
    // otomatik seçim ayrıca özel en-US context testiyle sınanıyor.
    locale: "tr-TR",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  webServer: {
    command: `npm run dev -- --host 127.0.0.1 --port ${port}`,
    url: baseURL,
    env: {
      ...process.env,
      // Local live-API opt-in files must not redirect the default test server
      // to production. Proxy tests can explicitly select a fixture/staging API.
      DEV_API_PROXY_TARGET: process.env.E2E_API_PROXY_TARGET ?? "",
      VITE_API_URL: process.env.E2E_API_URL ?? (process.env.E2E_API_PROXY_TARGET ? "/api" : "http://127.0.0.1:8000/api"),
      // Ölçüm güvenliği testi gerçek Google hesabına veri göndermeden init
      // davranışını ve dataLayer içeriğini doğrular.
      VITE_GA4_MEASUREMENT_ID: process.env.E2E_GA4_MEASUREMENT_ID ?? "G-E2E-TEST",
    },
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
  projects: [
    {
      name: "public",
      use: { ...devices["Desktop Chrome"] },
      testMatch: /public\.spec\.ts/,
    },
    {
      name: "authenticated",
      use: { ...devices["Desktop Chrome"] },
      testMatch: /authenticated\.spec\.ts/,
    },
    {
      name: "admin",
      use: { ...devices["Desktop Chrome"] },
      testMatch: /admin\.spec\.ts/,
      timeout: 90_000,
    },
  ],
});
