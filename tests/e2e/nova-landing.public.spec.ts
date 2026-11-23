import { test, expect } from "@playwright/test";
import fs from "node:fs";

// section ids, 390px overflow) and public.spec.ts (theme toggle). Only gaps are covered here.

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
  for (const hash of new Set(hashes)) await expect(page.locator(hash)).toBeAttached();
  await page.locator(".nova-hero").getByRole("link", { name: "Paketler", exact: true }).click();
  await expect(page).toHaveURL(/#plans$/);
  await expect(page.locator("#plans")).toBeInViewport();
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
    expect(href.searchParams.get("currency")).toBe("TRY");
  }
  await page.getByRole("combobox", { name: "Para birimi" }).selectOption("EUR");
  for (const plan of catalog.plans) {
    const href = new URL((await cards.filter({ has: page.getByRole("heading", { name: plan.name.tr, exact: true }) }).getByRole("link").getAttribute("href"))!, "http://x");
    expect(href.searchParams.get("plan")).toBe(plan.id);
    expect(href.searchParams.get("currency")).toBe("EUR");
  }
});

  await page.goto("/tr");
  const cards = page.locator("#plans .nova-plans article");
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
    await expect(caption.getByText("Meltem Tekeli Akdağ", { exact: true })).toBeVisible();
  }
});

  await page.goto("/en");
  await expect(page.locator("nav.site-nav").getByRole("link", { name: "AI", exact: true }).first()).toHaveAttribute("href", "/ai-integration");
});

  await page.goto("/tr");
  await expect(page.locator("#plans .nova-plans article")).toHaveCount(catalog.plans.length);
});
