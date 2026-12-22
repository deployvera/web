import { test, expect } from "@playwright/test";

test.use({ bypassCSP: true, reducedMotion: "reduce", viewport: { width: 1100, height: 900 } });

const SECRET = "dvra_FIXTUREFIXTUREFIXTUREFIXTUREFIXTUREFIXTURE12";
const P1 = "11111111-1111-4111-8111-111111111111";
const P2 = "22222222-2222-4222-8222-222222222222";
const future = new Date(Date.now() + 20 * 86_400_000).toISOString();

test("create shows the token once, revoke re-authenticates, secret never persists", async ({ page, baseURL }) => {
  const user = { id: "fixture-user", email: "fixture@example.invalid", name: "Fixture", role: "user", status: "ACTIVE", email_verified: true };
  let tokens: Array<Record<string, unknown>> = [{
    id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa", name: "Eski jeton", prefix: "dvra_AbCdE", createdAt: "2026-10-01T00:00:00Z",
    expiresAt: future, lastUsedAt: null, revokedAt: null, allowLogs: false, deploymentIds: [P1],
  }];
  const creates: Array<{ body: unknown; reauth: string | undefined }> = [];
  const revokes: string[] = [];
  const intents: Array<{ method: string; path: string }> = [];
  const urls: string[] = [];

  await page.context().addCookies([{ name: "deployvera_user", value: encodeURIComponent(JSON.stringify(user)), url: baseURL! }]);
  await page.addInitScript(() => {
    localStorage.setItem("deployvera:panel-tour:v3", "done");
    localStorage.setItem("deployvera_measurement_consent", "rejected");
  });
  page.on("framenavigated", (frame) => urls.push(frame.url()));
  await page.route((u) => u.pathname.startsWith("/api/"), async (route) => {
    const req = route.request();
    const path = new URL(req.url()).pathname;
    if (path.endsWith("/refresh-token")) return route.fulfill({ json: { user, token: "fixture-token", expiresInSeconds: 3600 } });
    if (path.endsWith("/me")) return route.fulfill({ json: { user } });
    if (path.endsWith("/account/reauth")) { intents.push(req.postDataJSON()); return route.fulfill({ json: { token: "fixture-reauth", expiresInSeconds: 300 } }); }
    if (path.endsWith("/deployments")) return route.fulfill({ json: { deployments: [{ id: P1, name: "Mağaza" }, { id: P2, name: "Blog" }] } });
    if (path.endsWith("/assistant-tokens") && req.method() === "POST") {
      creates.push({ body: req.postDataJSON(), reauth: req.headers()["x-account-reauth"] });
      const record = { id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb", name: "Veyra", prefix: "dvra_FIXTU", createdAt: new Date().toISOString(), expiresAt: future, lastUsedAt: null, revokedAt: null, allowLogs: false, deploymentIds: [P2] };
      tokens = [record, ...tokens];
      return route.fulfill({ status: 201, json: { status: "Assistant token created", token: SECRET, assistantToken: record } });
    }
    if (path.endsWith("/assistant-tokens")) return route.fulfill({ json: { status: "ok", assistantTokens: tokens } });
    if (/\/assistant-tokens\/[^/]+$/.test(path) && req.method() === "DELETE") {
      expect(req.headers()["x-account-reauth"]).toBe("fixture-reauth");
      const id = path.split("/").pop()!;
      revokes.push(id);
      tokens = tokens.map((t) => (t.id === id ? { ...t, revokedAt: new Date().toISOString() } : t));
      return route.fulfill({ json: { status: "Assistant token revoked" } });
    }
    return route.fulfill({ json: {} });
  });

  await page.goto("/clientarea/settings/veyra-tokens");
  await expect(page.getByRole("heading", { name: "Veyra erişim jetonları", level: 1 })).toBeVisible();
  await expect(page.getByText("Eski jeton")).toBeVisible();
  await expect(page.getByText("Günlükler kapalı")).toBeVisible();
  await page.screenshot({ path: "test-results/veyra-list.png" });

  await page.getByRole("button", { name: "Jeton oluştur" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Devam et ve doğrula" }).click();
  await expect(dialog.getByText("En az bir proje seçin.")).toBeVisible();
  expect(creates).toHaveLength(0);

  await dialog.getByLabel("Jeton adı").fill("  Veyra  ");
  await dialog.getByRole("checkbox", { name: "Blog" }).check();
  await dialog.getByRole("radio", { name: "90 gün" }).check();
  await expect(dialog.getByRole("switch", { name: "Günlük erişimine izin ver" })).toHaveAttribute("aria-checked", "false");
  await page.screenshot({ path: "test-results/veyra-form.png" });
  await dialog.getByRole("button", { name: "Devam et ve doğrula" }).click();

  const reauth = page.getByRole("dialog");
  await reauth.locator("input[type=password]").fill("fixture-account-password");
  await reauth.getByRole("button", { name: "Doğrula ve devam et" }).click();

  const reveal = page.getByRole("dialog", { name: "Jetonunuz hazır" });
  await expect(reveal.getByLabel("Erişim jetonu")).toHaveValue(SECRET);
  await expect(reveal.getByText(/bir daha göremeyeceksiniz/)).toBeVisible();
  expect(creates).toEqual([{ body: { name: "Veyra", deploymentIds: [P2], expiresInDays: 90, allowLogs: false }, reauth: "fixture-reauth" }]);
  expect(intents[0]).toMatchObject({ method: "POST", path: "/assistant-tokens" });
  await page.screenshot({ path: "test-results/veyra-reveal.png" });
  await reveal.getByRole("button", { name: "Kopyaladım, kapat" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Onayla" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Veyra", level: 3 })).toBeVisible();

  // Sır hiçbir yerde kalmaz: depolama, URL geçmişi ve sayfa metni.
  const leaked = await page.evaluate((secret) => [
    JSON.stringify({ ...localStorage }), JSON.stringify({ ...sessionStorage }), document.cookie, location.href, document.body.innerText,
  ].some((value) => value.includes(secret)), SECRET);
  expect(leaked).toBe(false);
  expect(urls.some((url) => url.includes(SECRET))).toBe(false);

  await page.getByRole("button", { name: "Eski jeton jetonunu iptal et" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Onayla" }).click();
  const revokeAuth = page.getByRole("dialog");
  await revokeAuth.locator("input[type=password]").fill("fixture-account-password");
  await revokeAuth.getByRole("button", { name: "Doğrula ve devam et" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Jeton iptal edildi." })).toBeFocused();
  expect(revokes).toEqual(["aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa"]);
  expect(intents[1]).toMatchObject({ method: "DELETE", path: "/assistant-tokens/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa" });
  await expect(page.locator(".status-pill", { hasText: "Durum: İptal edildi" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Eski jeton jetonunu iptal et" })).toHaveCount(0);
  await page.screenshot({ path: "test-results/veyra-revoked.png" });
});

test("admin accounts see an explanation and cannot create", async ({ page, baseURL }) => {
  const user = { id: "fixture-admin", email: "admin@example.invalid", name: "Admin", role: "admin", status: "ACTIVE", email_verified: true };
  await page.context().addCookies([{ name: "deployvera_user", value: encodeURIComponent(JSON.stringify(user)), url: baseURL! }]);
  await page.addInitScript(() => {
    localStorage.setItem("deployvera:panel-tour:v3", "done");
    localStorage.setItem("deployvera_measurement_consent", "rejected");
  });
  await page.route((u) => u.pathname.startsWith("/api/"), async (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path.endsWith("/refresh-token")) return route.fulfill({ json: { user, token: "fixture-token", expiresInSeconds: 3600 } });
    if (path.endsWith("/me")) return route.fulfill({ json: { user } });
    if (path.endsWith("/assistant-tokens")) return route.fulfill({ json: { status: "ok", assistantTokens: [] } });
    return route.fulfill({ json: { deployments: [] } });
  });
  await page.goto("/clientarea/settings/veyra-tokens");
  await expect(page.getByText("Yönetici hesapları jeton oluşturamaz")).toBeVisible();
  await expect(page.getByRole("button", { name: "Jeton oluştur" })).toBeDisabled();
  await expect(page.getByText("Henüz jetonunuz yok")).toBeVisible();
});
