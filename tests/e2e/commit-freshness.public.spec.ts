import { test, expect } from "@playwright/test";
test.use({ bypassCSP: true });
test("client area distinguishes current, older, active and unverified commits", async ({
  page,
  baseURL,
}) => {
  const user = {
    id: "fixture-user",
    email: "fixture@example.invalid",
    name: "Fixture",
    role: "admin",
    status: "ACTIVE",
    email_verified: true,
  };
  await page
    .context()
    .addCookies([
      {
        name: "deployvera_user",
        value: encodeURIComponent(JSON.stringify(user)),
        url: baseURL!,
      },
    ]);
  await page.addInitScript(() =>
    localStorage.setItem("deployvera:panel-tour:v3", "done"),
  );
    id,
    name: id,
    service_id: "fixture-service",
    repo_url: "https://github.com/example/" + id,
    branch: "main",
    port: 3000,
    status: id === "active" ? "BUILDING" : "LIVE",
    latest_build: {status:"finished",commit:"123456789abcdef0"},
    // List rows from older API versions omit the optional capability flag.
    service_status: "ACTIVE",
    service_is_trial: false,
    created_at: "2026-10-01",
  }));
  await page.route(
    (u) => u.pathname.startsWith("/api/"),
    (route) => {
      if (path.endsWith("/refresh-token"))
        return route.fulfill({
          json: { user, token: "fixture-token", expiresInSeconds: 3600 },
        });
      if (path.endsWith("/me")) return route.fulfill({ json: { user } });
      if (path.endsWith("/deployments"))
        return route.fulfill({ json: { deployments } });
      if (path.endsWith("/services"))
        return route.fulfill({ json: { services: [] } });
      if (path.includes("/locked/") && path.endsWith("/commit-status")) return route.fulfill({status:403,json:{code:"ADMIN_UNLOCK_REQUIRED"}});
      if (path.includes("/partial/") && path.endsWith("/commit-status")) return route.fulfill({json:{state:"unknown",latest:null,deployed:"123456789abcdef0",sourceError:"GIT_CONNECTION_UNAVAILABLE"}});
      if (path.includes("/unknown/"))
        return route.fulfill({ status: 503, json: { message: "Unavailable" } });
      if (path.endsWith("/commit-status")) return route.fulfill({json:{state:path.includes("/current/")?"current":"behind", latest:"abcdef1234567890",deployed:path.includes("/current/")?"abcdef1":"1234567"}});
      if (path.endsWith("/repository-commits"))
        return route.fulfill({
          json: { commits: [{ sha: "abcdef1234567890" }] },
        });
      if (path.endsWith("/builds"))
        return route.fulfill({
          json: {
            builds: [
              { status: "cancelled", commit: "abcdef1234567890" },
              {
                status: "finished",
                commit: path.includes("/current/") ? "abcdef1" : "1234567",
              },
            ],
          },
        });
      return route.fulfill({ json: {} });
    },
  );
  await page.goto("/clientarea/deployments");
    await page
      .locator(".panel-glass-card")
      .filter({ has: page.getByRole("heading", { name: state, exact: true }) })
      .locator("[data-commit-freshness]")
      .scrollIntoViewIfNeeded();
    await expect(
    ).toHaveCount(1);
  }

  const locked=page.locator('[data-commit-freshness="locked"]');await locked.scrollIntoViewIfNeeded();
  await expect(page.locator('a a')).toHaveCount(0);
  await page.screenshot({
    path: "/tmp/deployvera-commit-freshness.png",
    fullPage: true,
  });
});
