import { test, expect } from "@playwright/test";
import fs from "node:fs";

// Complements motion-release.public.spec.ts (hero heading and primary CTA, live product visual,
// section ids, 390px overflow) and public.spec.ts (theme toggle). Only gaps are covered here.
// Live catalogue shape: Studio and Agency, no free plan, no founder offer.
const catalog = JSON.parse(fs.readFileSync(new URL("../fixtures/public-plans-live.json", import.meta.url), "utf8"));
// Code-path coverage for the free plan and sub-gigabyte limits keeps its own clearly named fixture.
const legacyCatalog = JSON.parse(fs.readFileSync(new URL("../fixtures/public-plans-legacy-free-founder.json", import.meta.url), "utf8"));

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("deployvera_measurement_consent", "rejected"));
  await page.route(
    (url) => url.pathname.startsWith("/api/"),
    (route) => route.fulfill({ json: new URL(route.request().url()).pathname.endsWith("/plans") ? catalog : {} }),
  );
});

test("in-page anchors from the hero and footer resolve to real sections", async ({ page }) => {
  await page.goto("/tr");
  const hashes = await page.locator('main a[href^="#"], footer a[href^="/#"]').evaluateAll((links) =>
    links.map((link) => link.getAttribute("href")!.replace(/^\//, "")),
  );
  expect(hashes).toEqual(expect.arrayContaining(["#plans"]));
  expect(hashes).not.toContain("#veyra");
  for (const hash of new Set(hashes)) await expect(page.locator(hash)).toBeAttached();
  await page.locator(".nova-hero").getByRole("link", { name: "Paketler", exact: true }).click();
  await expect(page).toHaveURL(/#plans$/);
  await expect(page.locator("#plans")).toBeInViewport();
  // The landing's closing section is its single call to action: the shared footer hides its own CTA block here.
  await expect(page.locator("footer .site-footer-brand h2")).toBeHidden();
  await expect(page.locator('[data-track="closing-start"]')).toBeVisible();
});

test("pricing cards come from the API fixture and every CTA keeps plan, period and currency", async ({ page }) => {
  await page.goto("/tr");
  const cards = page.locator("#plans .nova-plans article");
  await expect(cards).toHaveCount(catalog.plans.length);
  for (const plan of catalog.plans) {
    const card = cards.filter({ has: page.getByRole("heading", { name: plan.name.tr, exact: true }) });
    await expect(card).toHaveCount(1);
    const href = new URL((await card.getByRole("link").getAttribute("href"))!, "http://x");
    expect(href.pathname).toBe("/register");
    expect(href.searchParams.get("plan")).toBe(plan.id);
    expect(href.searchParams.get("period")).toBe("yearly");
    expect(href.searchParams.get("currency")).toBe("TRY");
  }
  // Yıllık varsayılan: aylık karşılık kuruşa yuvarlanır (₺658,333 gibi üç hane yok).
  for (const text of await page.locator("#plans .nova-price").allTextContents()) expect(text).not.toMatch(/,\d{3}/);
  await page.locator("#plans").getByRole("button", { name: "Aylık", exact: true }).click();
  await page.getByRole("combobox", { name: "Para birimi" }).selectOption("EUR");
  for (const plan of catalog.plans) {
    const href = new URL((await cards.filter({ has: page.getByRole("heading", { name: plan.name.tr, exact: true }) }).getByRole("link").getAttribute("href"))!, "http://x");
    expect(href.searchParams.get("plan")).toBe(plan.id);
    expect(href.searchParams.get("period")).toBe("monthly");
    expect(href.searchParams.get("currency")).toBe("EUR");
  }
});

test("live catalogue: Studio shows no trial, Agency follows, and no free plan or founder banner appears", async ({ page }) => {
  await page.goto("/tr");
  const cards = page.locator("#plans .nova-plans article");
  const studio = cards.filter({ has: page.getByRole("heading", { name: "Studio", exact: true }) });
  await expect(studio.getByTestId("trial-badge")).toHaveCount(0);
  await expect(page.locator("#plans").getByTestId("auto-renew-notice")).toContainText("kendiliğinden yenilenir");
  await expect(studio.getByText("2 vCPU", { exact: true })).toBeVisible();
  await expect(studio.getByText("2 GB RAM", { exact: true })).toBeVisible();
  const agency = cards.filter({ has: page.getByRole("heading", { name: "Agency", exact: true }) });
  await expect(agency.getByText("3 vCPU", { exact: true })).toBeVisible();
  await expect(agency.getByText("4 GB RAM", { exact: true })).toBeVisible();
  await expect(page.locator(".nova-hero .nova-button-primary")).toContainText("Hemen başla");
  await expect(page.locator(".nova-founder")).toHaveCount(0);
  await expect(page.locator("main")).not.toContainText(/Konteyner (Ücretsiz|Eko|Standart|Pro)/);
  await page.goto("/en");
  await expect(page.locator(".nova-hero .nova-button-primary")).toContainText("Get started");
});

test("legacy catalogue with an open free plan: sub-gigabyte RAM in MB and fractional vCPU in the reader's locale", async ({ page }) => {
  await page.route((url) => url.pathname.startsWith("/api/"), (route) => route.fulfill({ json: new URL(route.request().url()).pathname.endsWith("/plans") ? legacyCatalog : {} }));
  await page.goto("/tr");
  const cards = page.locator("#plans .nova-plans article");
  const free = cards.filter({ has: page.getByRole("heading", { name: legacyCatalog.plans[0].name.tr, exact: true }) });
  await expect(free.getByText("0,5 vCPU", { exact: true })).toBeVisible();
  await expect(free.getByText("512 MB RAM", { exact: true })).toBeVisible();
  await page.goto("/en");
  await expect(page.locator("#plans .nova-plans article").first().getByText("0.5 vCPU", { exact: true })).toBeVisible();
});

test("footer newsletter form is present with an accessible label", async ({ page }) => {
  await page.goto("/tr");
  const form = page.locator(".site-footer-newsletter form");
  await expect(form).toHaveCount(1);
  const input = form.getByLabel("E-posta adresi");
  await expect(input).toHaveAttribute("type", "email");
  await expect(input).toHaveAttribute("id", "newsletter-email");
  await expect(input).toHaveAttribute("aria-describedby", /newsletter-message/);
  await expect(form.getByRole("button", { name: "Abone ol" })).toBeEnabled();
});

test("testimonial shows the localized role on /tr and /en", async ({ page }) => {
  for (const [path, role] of [["/tr", "IoT Yazılım Geliştirme Takım Lideri"], ["/en", "IoT Software Development Team Lead"]] as const) {
    await page.goto(path);
    const caption = page.locator("#live-proof .nova-quote figcaption");
    await expect(caption.getByText("Meltem Tekeli Akdağ", { exact: true })).toBeVisible();
    await expect(caption).toContainText(role);
  }
});

test("hero has one primary action next to the plans link, an MCP pill; the Claude directory badge sits in #ai-agents; #ai-agents follows the product strip", async ({ page }) => {
  await page.goto("/en");
  await expect(page.locator(".nova-hero .nova-button-primary")).toHaveCount(1);
  await expect(page.locator(".nova-hero .nova-actions a")).toHaveCount(2);
  await expect(page.locator(".nova-hero .nova-actions").getByRole("link", { name: "Plans" })).toHaveAttribute("href", "#plans");
  await expect(page.locator(".nova-hero .orbit-pill")).toHaveAttribute("href", "#ai-agents");
  await expect(page.locator(".nova-hero .orbit-pill-chip")).toHaveText("MCP");
  await expect(page.locator(".nova-hero .orbit-pill-label")).toHaveText("Listed in the Claude connector directory");
  await expect(page.locator(".nova-hero").getByTestId("mcp-directory-badge")).toHaveCount(0);
  const badge = page.locator("#ai-agents").getByTestId("mcp-directory-badge");
  await expect(badge).toHaveText("Listed in the Claude connector directory");
  await expect(badge).toHaveAttribute("href", "https://claude.ai/directory/connectors/deployvera");
  await expect(badge).toHaveAttribute("target", "_blank");
  await expect(badge).toHaveAttribute("rel", "noopener noreferrer");
  await expect(page.locator("main")).not.toContainText(/approved|certified|official connector/i);
  await expect(page.locator("#ai-agents").getByRole("link", { name: "View in Claude directory" })).toHaveAttribute("href", "https://claude.ai/directory/connectors/deployvera");
  await expect(page.getByTestId("home-ai-agents")).toContainText("deploy for you");
  await expect(page.locator("#ai-agents").getByRole("link", { name: "Deploy from your coding assistant" })).toHaveAttribute("href", "/ai-integration");
  await expect(page.locator("nav.site-nav").getByRole("link", { name: "AI", exact: true }).first()).toHaveAttribute("href", "/ai-integration");
  // Hero, the coding-assistant (MCP) section right after the product strip, then proof, how it works and what is included.
  const order = await page.evaluate(() => ["offer-heading", "process-heading", "agents-heading", "plans-heading"].map((id) => document.getElementById(id)!.getBoundingClientRect().top + scrollY));
  for (let i = 1; i < order.length; i++) expect(order[i - 1]).toBeLessThan(order[i]);
});

test("dedicated setup is a quiet contact link under the plan cards, not a priced card", async ({ page }) => {
  await page.goto("/tr");
  await expect(page.locator("#plans").getByRole("link", { name: "Bize yaz" })).toHaveAttribute("href", "/contact");
  await expect(page.locator("#plans .nova-plans article")).toHaveCount(catalog.plans.length);
});
