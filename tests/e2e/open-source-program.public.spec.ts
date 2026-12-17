import { expect, test } from "@playwright/test";

const pages = [
  { path: "/tr/acik-kaynak", lang: "tr", h1: "Açık kaynak projenizin sitesini ücretsiz barındıralım.", indexed: true },
  { path: "/en/open-source", lang: "en", h1: "Free hosting for your open-source project's site.", indexed: true },
  { path: "/zh/open-source", lang: "zh", h1: "为你的开源项目网站提供免费托管。", indexed: true },
  { path: "/de/open-source", lang: "de", h1: "Kostenloses Hosting für die Website Ihres Open-Source-Projekts.", indexed: false },
  { path: "/fr/open-source", lang: "fr", h1: "Hébergement gratuit pour le site de votre projet open source.", indexed: false },
] as const;

for (const page of pages) {
  test(`${page.path}: server-rendered heading, canonical and indexing rule`, async ({ request }) => {
    const response = await request.get(page.path, { headers: { "Accept-Language": "" } });
    expect(response.status()).toBe(200);
    const html = (await response.text()).replaceAll("&#x27;", "'");
    expect(html).toContain(`<html lang="${page.lang}"`);
    expect(html).toContain(page.h1);
    expect(html).toContain(`rel="canonical" href="https://deployvera.com${page.path}"`);
    expect(html.includes('content="noindex, follow"')).toBe(!page.indexed);
    expect(html).not.toMatch(/Reicon/i);
  });
}

test("programme page shows the badge, the apply links and the empty hosted list", async ({ page }) => {
  await page.goto("/en/open-source");
  await expect(page.getByRole("img", { name: "Deployed on DeployVera" }).first()).toBeVisible();
  await expect(page.locator("pre")).toContainText("utm_campaign=deployed-on");
  await expect(page.getByRole("link", { name: "Sign up and apply" })).toHaveAttribute("href", "/register?program=open-source");
  await expect(page.getByRole("link", { name: "I have an account: apply" })).toHaveAttribute("href", /^\/login\?next=%2Fclientarea%2Fsupport%3Fnew%3D1%26department%3DSALES%26program%3Dopen-source$/);
  await expect(page.getByRole("link", { name: "Acceptable Use Policy" })).toHaveAttribute("href", "/legal/acceptable-use");
  await expect(page.getByRole("link", { name: "Send an email" })).toHaveAttribute("href", /^mailto:support@deployvera\.com\?subject=/);
  await expect(page.getByTestId("oss-hosted-empty")).toBeVisible();
});

test("case-study template renders as a noindex draft in development and unknown slugs 404", async ({ page, request }) => {
  await page.goto("/tr/acik-kaynak/ornek-proje");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Örnek proje");
  await expect(page.getByTestId("oss-case-draft")).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex, follow");
  expect((await request.get("/en/open-source/does-not-exist")).status()).toBe(404);
});
