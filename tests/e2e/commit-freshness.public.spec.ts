import { test, expect } from "@playwright/test";
test.use({ bypassCSP: true });
test("client area distinguishes current, older, active and unverified commits", async ({
  page,
  baseURL,
}) => {
  await page.clock.install();
  const requests = new Map<string, number>();
  const forced: string[] = [];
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
  const deployments = ["current", "behind", "active", "unknown", "locked", "partial", "reconnect", "forbidden", "ratelimited", "unsupported"].map((id) => ({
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
      const url = new URL(route.request().url());
      const path = url.pathname;
      if (path.endsWith('/commit-status')) {
        requests.set(path, (requests.get(path) ?? 0) + 1);
        if (url.searchParams.get('refresh') === '1') forced.push(path);
      }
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
      const sourceErrors: Record<string, string | null> = { reconnect: "GIT_RECONNECT_REQUIRED", forbidden: "GIT_ACCESS_FORBIDDEN", ratelimited: "GIT_RATE_LIMITED", unsupported: null };
      const sourceCase = Object.keys(sourceErrors).find((id) => path.includes(`/${id}/`));
      if (sourceCase && path.endsWith("/commit-status")) return route.fulfill({json:{state:"unknown",latest:null,deployed:"123456789abcdef0",sourceError:sourceErrors[sourceCase]}});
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
  for (const state of ["current", "behind", "active", "unknown", "locked", "partial", "reconnect", "forbidden", "ratelimited", "unsupported"]) {
    await page
      .locator(".panel-glass-card")
      .filter({ has: page.getByRole("heading", { name: state, exact: true }) })
      .locator("[data-commit-freshness]")
      .scrollIntoViewIfNeeded();
    await expect(
      page.locator(".panel-glass-card").filter({has:page.getByRole("heading",{name:state,exact:true})}).locator(`[data-commit-freshness="${["partial", "reconnect", "forbidden", "ratelimited", "unsupported"].includes(state) ? "unknown" : state}"]`),
    ).toHaveCount(1);
  }

  const card = (id: string) => page.locator(".panel-glass-card").filter({has:page.getByRole("heading",{name:id,exact:true})}).locator("[data-commit-freshness]");
  // sourceError decides what the user is told: link only when they can act on it.
  for (const [id, label] of [["partial", "Git bağlantısını kontrol et"], ["forbidden", "Git bağlantısını kontrol et"], ["reconnect", "GitHub bağlantını yenile"]]) {
    await card(id).scrollIntoViewIfNeeded();
    await expect(card(id).getByRole("link", {name: label, exact: true})).toHaveAttribute("href", "/clientarea/settings");
    await expect(card(id)).toContainText("Commit karşılaştırması yapılamıyor");
  }
  // Reconnect/check notices also offer a quick refresh and a way to change the repository link.
  await card("reconnect").scrollIntoViewIfNeeded();
  await expect(card("reconnect").locator("[data-git-refresh]")).toHaveText("Yenile");
  await expect(card("reconnect").locator("[data-git-change-link]")).toHaveAttribute("href", "/clientarea/deployments/reconnect#deployment-settings");
  await expect(card("ratelimited").locator("[data-git-change-link]")).toHaveCount(0);
  await card("ratelimited").scrollIntoViewIfNeeded();
  await expect(card("ratelimited")).toContainText("GitHub geçici olarak istek sınırında; birazdan yeniden denenecek");
  await expect(card("ratelimited").getByRole("link")).toHaveCount(0);
  await expect(card("unsupported").locator("[data-git-refresh]")).toHaveCount(0);
  await card("unsupported").scrollIntoViewIfNeeded();
  await expect(card("unsupported")).toContainText("Commit karşılaştırması yapılamıyor");
  await expect(card("unsupported")).not.toContainText("bağlantı");
  await expect(card("unsupported").getByRole("link")).toHaveCount(0);

  const locked=page.locator('[data-commit-freshness="locked"]');await locked.scrollIntoViewIfNeeded();
  await expect(locked.getByRole('button',{name:/yönetim kilidini aç/})).toBeVisible();await expect(locked.getByRole('link')).toHaveCount(0);await expect(locked).toContainText('1234567');
  await expect(page.locator('a a')).toHaveCount(0);
  const current = page.locator('[data-commit-freshness="current"]');
  for (let index=0;index<3;index++) {
    await locked.scrollIntoViewIfNeeded();
    await expect(current).toContainText('Son commit yayında');
    await current.scrollIntoViewIfNeeded();
  }
  expect(requests.get('/api/deployments/current/commit-status')).toBe(1);
  // The installed fake clock also runs in real time, so leave ~10s of slack
  // before the 180s poll instead of 1s (the old margin made this flaky under load).
  await page.clock.fastForward(165_000);
  expect(requests.get('/api/deployments/current/commit-status')).toBe(1);
  await page.clock.fastForward(16_000);
  await expect.poll(()=>requests.get('/api/deployments/current/commit-status')).toBe(2);
  await page.getByRole('button',{name:'Yenile',exact:true}).first().click();
  await expect.poll(()=>forced.includes('/api/deployments/current/commit-status')).toBe(true);

  await page.screenshot({
    path: "/tmp/deployvera-commit-freshness.png",
    fullPage: true,
  });
});
