import { test, expect, type Page } from "@playwright/test";
import fs from "node:fs";

const catalog = JSON.parse(fs.readFileSync(new URL("../fixtures/public-plans-legacy-free-founder.json", import.meta.url), "utf8"));

test.use({ bypassCSP: true, reducedMotion: "reduce" });
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("deployvera_measurement_consent", "rejected"));
});

type Mock = { registerBodies: Record<string, unknown>[]; registerReply?: { status: number; json: unknown } };

async function mockApi(page: Page): Promise<Mock> {
  const mock: Mock = { registerBodies: [] };
  await page.route((url) => url.pathname.startsWith("/api/"), (route) => {
    if (new URL(route.request().url()).pathname.endsWith("/register")) {
      mock.registerBodies.push(route.request().postDataJSON());
      return route.fulfill(mock.registerReply ?? { json: { otpSentTo: "fi***@example.invalid", otpChannel: "email", otpExpiresInSeconds: 300 } });
    }
    return route.fulfill({ json: catalog });
  });
  return mock;
}

const next = (page: Page) => page.locator("button[type=submit]");

/** The submit button is disabled until hydration; values typed before that are reset by React. */
async function open(page: Page, path = "/register") {
  await page.goto(path);
  await expect(next(page)).toBeEnabled();
}

async function fillAccount(page: Page, email = "fixture@example.invalid") {
  await page.locator("input[name=fullName]").fill("Fixture Person");
  await page.locator("input[name=email]").fill(email);
  await page.locator("input[name=password]").fill("FixturePassword123!");
}

async function acceptLegal(page: Page) {
  await page.locator("input[name=acceptedTerms]").check();
  await page.locator("input[name=privacyAcknowledged]").check();
}

test("step 1 blocks Continue until name, email and password are valid", async ({ page }) => {
  await mockApi(page);
  await open(page);
  await expect(page.getByRole("heading", { name: "Hesap", level: 2 })).toBeVisible();
  await expect(next(page)).toBeEnabled();
  await next(page).click();
  await expect(page.getByText("Ad ve soyadınızı girin.")).toBeVisible();
  await expect(page.locator("input[name=fullName]")).toBeVisible();
  await expect(page.locator("select[name=source]")).toHaveCount(0);
  await fillAccount(page);
  await next(page).click();
  await expect(page.getByRole("heading", { name: "Sizi tanıyalım", level: 2 })).toBeFocused();
});

test("Enter advances the step like Continue", async ({ page }) => {
  await mockApi(page);
  await open(page);
  await fillAccount(page);
  await page.locator("input[name=password]").press("Enter");
  await expect(page.locator("select[name=source]")).toBeVisible();
});

test("the source question is required, but Prefer not to say lets users continue and sends no source", async ({ page }) => {
  const mock = await mockApi(page);
  await open(page);
  await fillAccount(page);
  await next(page).click();
  await next(page).click();
  await expect(page.locator("#source-error")).toBeVisible();
  await expect(page.locator("input[name=acceptedTerms]")).toHaveCount(0);
  await page.locator("select[name=source]").selectOption("prefer_not");
  await next(page).click();
  await acceptLegal(page);
  await next(page).click();
  await expect.poll(() => mock.registerBodies.length).toBe(1);
  const body = mock.registerBodies[0];
  // Tracked attribution (here the "direct" fallback) stays; only the self-reported override is absent.
  expect((body as { medium?: string }).medium).not.toBe("self_reported");
  expect(body).not.toHaveProperty("campaign");
  expect(body).not.toHaveProperty("socialSecurityNumber");
  await expect(page).toHaveURL(/\/verify-otp/);
});

test("a chosen source is sent as self_reported with the optional note", async ({ page }) => {
  const mock = await mockApi(page);
  await open(page);
  await fillAccount(page);
  await next(page).click();
  await page.locator("select[name=source]").selectOption("friend");
  await page.getByLabel(/ilk nereden duydunuz/).last().fill("Meltem");
  await next(page).click();
  await acceptLegal(page);
  await next(page).click();
  await expect.poll(() => mock.registerBodies.length).toBe(1);
  expect(mock.registerBodies[0]).toMatchObject({ source: "friend", medium: "self_reported", campaign: "Meltem" });
});

test("Back keeps what was typed and chosen", async ({ page }) => {
  await mockApi(page);
  await open(page);
  await fillAccount(page);
  await next(page).click();
  await page.locator("select[name=source]").selectOption("reddit");
  await page.locator("input[name=phone]").fill("5321234567");
  await next(page).click();
  await page.getByRole("button", { name: "Geri" }).click();
  await expect(page.locator("select[name=source]")).toHaveValue("reddit");
  await expect(page.locator("input[name=phone]")).toHaveValue("5321234567");
  await page.getByRole("button", { name: "Geri" }).click();
  await expect(page.locator("input[name=email]")).toHaveValue("fixture@example.invalid");
  await expect(page.locator("input[name=fullName]")).toHaveValue("Fixture Person");
});

test("an email-taken error from the API jumps back to step 1 and shows next to the field", async ({ page }) => {
  const mock = await mockApi(page);
  mock.registerReply = { status: 409, json: { status: "error", code: "EMAIL_TAKEN", message: "taken" } };
  await open(page);
  await fillAccount(page, "taken@example.invalid");
  await next(page).click();
  await page.locator("select[name=source]").selectOption("prefer_not");
  await next(page).click();
  await acceptLegal(page);
  await next(page).click();
  await expect(page.getByRole("heading", { name: "Hesap", level: 2 })).toBeVisible();
  await expect(page.locator("#email-error")).toBeVisible();
  await expect(page.locator("input[name=email]")).toHaveValue("taken@example.invalid");
});

test("signup has no national ID field on any step", async ({ page }) => {
  await mockApi(page);
  await open(page);
  await fillAccount(page);
  for (let i = 0; i < 3; i++) {
    await expect(page.locator("input[name=nationalId]")).toHaveCount(0);
    await expect(page.getByLabel(/TC Kimlik/)).toHaveCount(0);
    if (i === 1) await page.locator("select[name=source]").selectOption("prefer_not");
    if (i < 2) await next(page).click();
  }
});

test("the plan from the landing page shows as a chip and can be changed", async ({ page }) => {
  await mockApi(page);
  await open(page, "/register?plan=container-free");
  const chip = page.getByTestId("signup-plan");
  await expect(chip).toBeVisible();
  await chip.getByRole("button", { name: "Değiştir" }).click();
  await expect(page.locator("input[type=radio][value=container-free]")).toBeChecked();
  await page.locator("label:has(input[type=radio][value=container-free])").click();
  await expect(chip).toBeVisible();
});
