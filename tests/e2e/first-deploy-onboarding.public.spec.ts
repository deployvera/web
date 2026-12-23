import { expect, test, type Page } from "@playwright/test";
import fs from "node:fs";

const catalog = JSON.parse(fs.readFileSync(new URL("../fixtures/public-plans-live-usd.json", import.meta.url), "utf8"));

test.use({ bypassCSP: true, reducedMotion: "reduce" });

const baseUser = {
  id: "fixture-agency-user",
  email: "agency@example.invalid",
  name: "Ada",
  surname: "Lovelace",
  role: "user",
  status: "ACTIVE",
  email_verified: true,
  country: "",
};

type Fixture = {
  lang: "en" | "tr";
  services?: Record<string, unknown>[];
  deployments?: Record<string, unknown>[];
  /** Mutable: PATCH /me merges into it, so the profile page behaves like the real API. */
  user?: typeof baseUser;
};

async function openPanel(page: Page, baseURL: string, fixture: Fixture) {
  const state = { user: { ...baseUser, ...fixture.user }, trialStarted: false, trialPosts: 0 };
  const services = () => fixture.services ?? [];
  await page.context().addCookies([
    { name: "deployvera_user", value: encodeURIComponent(JSON.stringify(state.user)), url: baseURL },
    { name: "deployvera_lang", value: fixture.lang, url: baseURL },
  ]);
  await page.addInitScript(() => {
    localStorage.setItem("deployvera:panel-tour:v3", "done");
    localStorage.setItem("deployvera_measurement_consent", "rejected");
  });
  await page.route((url) => url.pathname.startsWith("/api/"), (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname;
    const method = request.method();
    if (path.endsWith("/refresh-token")) return route.fulfill({ json: { user: state.user, token: "fixture-token", expiresInSeconds: 3600 } });
    if (path.endsWith("/me") && method === "PATCH") {
      state.user = { ...state.user, ...request.postDataJSON() };
      return route.fulfill({ json: { user: state.user } });
    }
    if (path.endsWith("/me")) return route.fulfill({ json: { user: state.user } });
    if (path.endsWith("/plans")) return route.fulfill({ json: catalog });
    if (path.endsWith("/services/trial") && method === "POST") {
      state.trialPosts += 1;
      state.trialStarted = true;
      return route.fulfill({ json: { status: "ACTIVE", service: { id: "trial-service", status: "ACTIVE", is_trial: true } } });
    }
    if (path.endsWith("/services/trial")) return route.fulfill({ json: { claimed: state.trialStarted } });
    if (path.endsWith("/services")) return route.fulfill({ json: { services: services() } });
    if (path.endsWith("/deployments")) return route.fulfill({ json: { deployments: fixture.deployments ?? [] } });
    return route.fulfill({ json: { services: services(), deployments: [], connections: [], databases: [], quota: { used: 0, limit: 3 }, invoices: [], tickets: [], items: [], commits: [], builds: [], referrals: null, domains: [], options: [], settings: {}, security: { latest: null, history: [] } } });
  });
  return state;
}

const trialService = {
  id: "svc-trial",
  plan_id: "container-basic",
  plan_name: { tr: "Studio", en: "Studio" },
  status: "ACTIVE",
  is_trial: true,
  unit_price: "29.00",
  currency: "USD",
  billing_cycle: "MONTHLY",
  app_quota: 3,
  plan_kind: "CONTAINER",
};

test("the profile page stays put without a returnTo and ignores targets outside the panel", async ({ page, baseURL }) => {
  await openPanel(page, baseURL!, { lang: "en", user: { ...baseUser, country: "United States" } });
  await page.goto("/clientarea/profile");
  await expect(page.getByTestId("profile-return-notice")).toHaveCount(0);
  await page.goto("/clientarea/profile?returnTo=%2Ftiramisu");
  await expect(page.getByTestId("profile-return-notice")).toHaveCount(0);
});

test("a customer on a trial service is offered the first deployment together", async ({ page, baseURL }) => {
  await openPanel(page, baseURL!, { lang: "en", services: [trialService] });
  await page.goto("/clientarea");
  const help = page.getByRole("link", { name: "Ask for help" });
  await expect(help).toBeVisible();
  const target = new URL((await help.getAttribute("href"))!, "https://deployvera.com");
  expect(target.pathname).toBe("/clientarea/support");
  expect(target.searchParams.get("new")).toBe("1");
  expect(target.searchParams.get("department")).toBe("TECHNICAL");
  expect(target.searchParams.get("subject")).toBe("First deployment together");
});

test("the free plan gets the assisted setup offer and installs the sample app in one click", async ({ page, baseURL }) => {
  await openPanel(page, baseURL!, { lang: "en", services: [{ ...trialService, id: "svc-free", plan_id: "container-free", is_trial: false, unit_price: "0" }] });
  await page.goto("/clientarea?eski=1");
  await expect(page.getByText("Follow your next step here.")).toBeVisible();
  await expect(page.getByRole("link", { name: "Ask for help" })).toBeVisible();
  const created: any[] = [];
  await page.route((url) => url.pathname.endsWith("/services/svc-free/deployments"), (route) => {
    created.push(route.request().postDataJSON());
    return route.fulfill({ json: { deployment: { id: "dep-sample" }, buildStarted: true } });
  });
  await page.getByRole("button", { name: "Install the sample app" }).click();
  await expect(page).toHaveURL(/\/clientarea\/deployments\/dep-sample$/);
  expect(created).toHaveLength(1);
  expect(created[0]).toMatchObject({ repoUrl: "https://github.com/deployvera/hello-deployvera", port: 3000 });
});

test("a customer with no service sees a primary call to action on the empty dashboard", async ({ page, baseURL }) => {
  await openPanel(page, baseURL!, { lang: "en", services: [] });
  await page.goto("/clientarea?eski=1");
  const add = page.locator("main").getByRole("link", { name: "Add a service" }).last();
  await expect(add).toBeVisible();
  await expect(add).toHaveClass(/nv-btn-primary/);
  const orderStep = page.getByRole("link", { name: "Activate a plan" });
  await expect(orderStep).toHaveAttribute("href", "/clientarea/order?category=container");
});

test("a runtime failure offers a support request prefilled with the deployment and the diagnosed cause", async ({ page, baseURL }) => {
  const deployment = {
    id: "fixture-failed", name: "Example", service_id: "svc-trial", repo_url: "https://github.com/example/project", branch: "main", port: 3000,
    status: "FAILED", last_error: "runtime_crash_loop", exposure: "PUBLIC", auto_deploy: true, domain: "https://fixture.apps.deployvera.com",
    service_status: "ACTIVE", created_at: "2026-11-04",
  };
  await openPanel(page, baseURL!, { lang: "en", services: [trialService], deployments: [deployment] });
  await page.route((url) => url.pathname.startsWith("/api/") && url.pathname.endsWith("/runtime-diagnosis"), (route) => route.fulfill({ json: { diagnosis: { code: "database_credentials", confidence: "detected" } } }));
  await page.route((url) => url.pathname.startsWith("/api/") && (url.pathname.endsWith("/fixture-failed") || url.pathname.endsWith("/fixture-failed/sync")), (route) => route.fulfill({ json: { deployment } }));
  await page.goto("/clientarea/deployments/fixture-failed");
  await expect(page.getByText("Database credentials are missing or invalid", { exact: true })).toBeVisible();
  const help = page.getByRole("link", { name: "Get help with this error" });
  await expect(help).toHaveCount(1);
  await expect(help).toBeVisible();
  const target = new URL((await help.getAttribute("href"))!, "https://deployvera.com");
  expect(target.pathname).toBe("/clientarea/support");
  expect(target.searchParams.get("department")).toBe("TECHNICAL");
  expect(target.searchParams.get("deployment")).toBe("fixture-failed");
  expect(target.searchParams.get("subject")).toBe("Deployment problem: Database credentials are missing or invalid");
});

for (const lang of ["en", "tr"] as const) {
  test(`signup never asks for a national ID (${lang})`, async ({ page, baseURL }) => {
    await page.context().addCookies([{ name: "deployvera_lang", value: lang, url: baseURL! }]);
    await page.addInitScript(() => localStorage.setItem("deployvera_measurement_consent", "rejected"));
    await page.route((url) => url.pathname.startsWith("/api/"), (route) => route.fulfill({ json: catalog }));
    await page.goto("/register");
    await expect(page.locator("input[name=fullName]")).toBeVisible();
    await expect(page.locator("input[name=nationalId]")).toHaveCount(0);
  });
}
