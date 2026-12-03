import { expect, test, type Page } from "@playwright/test";

test.use({ bypassCSP: true, reducedMotion: "reduce" });

const user = { id: "fixture-user", email: "agency@example.invalid", name: "Ada", surname: "Lovelace", role: "user", status: "ACTIVE", email_verified: true, country: "US" };
const service = { id: "fixture-service", plan_id: "container-basic", plan_kind: "CONTAINER", status: "ACTIVE", plan_name: { tr: "Studio", en: "Studio" }, app_quota: 3, deployment_count: 0 };

type Provider = { configured: boolean; connected: boolean; login?: string };

/** Mocks the API for the wizard's first step with chosen GitHub/GitLab status. */
async function openWizard(page: Page, baseURL: string, providers: { github: Provider; gitlab: Provider }) {
  await page.context().addCookies([
    { name: "deployvera_user", value: encodeURIComponent(JSON.stringify(user)), url: baseURL },
    { name: "deployvera_lang", value: "en", url: baseURL },
  ]);
  await page.addInitScript(() => {
    localStorage.setItem("deployvera:panel-tour:v3", "done");
    localStorage.setItem("deployvera_measurement_consent", "rejected");
  });
  await page.route((url) => url.pathname.startsWith("/api/"), (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path.endsWith("/refresh-token")) return route.fulfill({ json: { user, token: "fixture", expiresInSeconds: 3600 } });
    if (path.endsWith("/me")) return route.fulfill({ json: { user } });
    if (path.endsWith("/github/status")) return route.fulfill({ json: { github: providers.github } });
    if (path.endsWith("/gitlab/status")) return route.fulfill({ json: { gitlab: providers.gitlab } });
    if (path.endsWith("/gitea/status")) return route.fulfill({ json: { gitea: { connectorAllowed: false } } });
    if (path.endsWith("/services")) return route.fulfill({ json: { services: [service] } });
    return route.fulfill({ json: { services: [service], deployments: [], items: [], repositories: [], builds: [], quota: { used: 0, limit: 3 } } });
  });
  await page.goto("/clientarea/deployments/new");
  await expect(page.getByTestId("step-heading")).toBeVisible({ timeout: 30_000 });
}

const tab = (page: Page, name: string) => page.getByRole("button", { name, exact: true });

test("a provider that can be connected opens first, with a primary one-click connect and the public URL path last", async ({ page, baseURL }) => {
  await openWizard(page, baseURL!, { github: { configured: true, connected: false }, gitlab: { configured: true, connected: false } });
  await expect(tab(page, "GitHub repository")).toHaveAttribute("aria-pressed", "true");
  const connect = page.getByRole("button", { name: "Connect GitHub" });
  await expect(connect).toBeVisible();
  await expect(connect).toHaveClass(/nv-btn-primary/);
  const labels = await page.locator("form button[aria-pressed]").allTextContents();
  expect(labels.map((label) => label.trim())).toEqual(["GitHub repository", "GitLab repository", "Public repository"]);
  await expect(page.locator("input[type=url]")).toHaveCount(0);
});

test("a connected GitHub account opens on its repository list", async ({ page, baseURL }) => {
  await openWizard(page, baseURL!, { github: { configured: true, connected: true, login: "ada" }, gitlab: { configured: true, connected: false } });
  await expect(tab(page, "GitHub repository")).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByText("@ada")).toBeVisible();
});

test("a connected GitLab account opens on GitLab when GitHub is not connected", async ({ page, baseURL }) => {
  await openWizard(page, baseURL!, { github: { configured: true, connected: false }, gitlab: { configured: true, connected: true, login: "ada" } });
  await expect(tab(page, "GitLab repository")).toHaveAttribute("aria-pressed", "true");
});

test("without any provider the public URL path is the default and still works", async ({ page, baseURL }) => {
  await openWizard(page, baseURL!, { github: { configured: false, connected: false }, gitlab: { configured: false, connected: false } });
  await expect(tab(page, "Public repository")).toHaveAttribute("aria-pressed", "true");
  const url = page.locator("input[type=url]");
  await expect(url).toBeVisible();
  await url.fill("https://github.com/example/my-shop");
  await expect(url).toHaveValue("https://github.com/example/my-shop");
});

test("choosing the public repository tab sticks and is not overridden by the provider status", async ({ page, baseURL }) => {
  await openWizard(page, baseURL!, { github: { configured: true, connected: false }, gitlab: { configured: true, connected: false } });
  await tab(page, "Public repository").click();
  await expect(page.locator("input[type=url]")).toBeVisible();
  await page.waitForTimeout(800);
  await expect(tab(page, "Public repository")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("input[type=url]")).toBeVisible();
});
