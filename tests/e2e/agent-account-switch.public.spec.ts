import { expect, test, type Page } from "@playwright/test";

/**
 * Ajan OAuth onayı ve /approve sayfası: giriş yapılan hesap (maskeli) görünür,
 * "Başka hesapla bağla / Hesap değiştir" çıkış yapıp aynı sayfaya `next` ile döner.
 * Bulunamadı ekranı onayın sahibi hakkında hiçbir bilgi vermez.
 */
test.use({ bypassCSP: true, reducedMotion: "reduce" });

const user = { id: "fixture-user", email: "yusuf.fixture@example.invalid", name: "Fixture", surname: null, role: "user", status: "ACTIVE", email_verified: true };
const shots = process.env.E2E_SCREENSHOT_DIR;

async function signIn(page: Page, baseURL: string, routes: (path: string) => object | number | null) {
  const calls: string[] = [];
  await page.context().addCookies([{ name: "deployvera_user", value: encodeURIComponent(JSON.stringify(user)), url: baseURL }]);
  await page.addInitScript(() => { localStorage.setItem("deployvera_measurement_consent", "rejected"); });
  await page.route((url) => url.pathname.startsWith("/api/"), (route) => {
    const path = new URL(route.request().url()).pathname;
    const origin = route.request().headers().origin ?? baseURL;
    const headers = { "access-control-allow-origin": origin, "access-control-allow-credentials": "true", "access-control-allow-headers": "*", "access-control-allow-methods": "GET,POST,DELETE,OPTIONS" };
    if (route.request().method() === "OPTIONS") return route.fulfill({ status: 204, headers });
    calls.push(`${route.request().method()} ${path}`);
    if (path.endsWith("/refresh-token")) return route.fulfill({ headers, json: { user, token: "fixture", expiresInSeconds: 3600 } });
    if (path.endsWith("/me")) return route.fulfill({ headers, json: { user } });
    if (path.endsWith("/logout")) return route.fulfill({ headers, json: { status: "ok" } });
    const answer = routes(path);
    if (typeof answer === "number") return route.fulfill({ headers, status: answer, json: { status: "Not found", code: "APPROVAL_NOT_FOUND" } });
    return route.fulfill({ headers, json: answer ?? {} });
  });
  return calls;
}

test("OAuth consent shows the signed-in account and switches account back to the same authorize URL", async ({ page, baseURL }) => {
  const calls = await signIn(page, baseURL!, (path) =>
    path.endsWith("/oauth/authorize/preview") ? { client: { name: "Claude", host_of_redirect: "claude.ai", verified: true, verified_domain: "claude.ai" }, scopes: ["read", "deploy"] } : null);
  const authorize = "/oauth/authorize?response_type=code&client_id=https%3A%2F%2Fclaude.ai%2Foauth%2Fmcp-oauth-client-metadata&redirect_uri=https%3A%2F%2Fclaude.ai%2Fapi%2Fmcp%2Fauth_callback&state=s1&scope=read+deploy&code_challenge=abc&code_challenge_method=S256";
  await page.goto(authorize);
  await expect(page.getByText("Oturum kontrol ediliyor")).toHaveCount(0, { timeout: 30_000 });
  const account = page.getByTestId("account-switch");
  await expect(page.getByRole("heading", { name: /Claude/ })).toBeVisible();
  await expect(account).toContainText("yu***@example.invalid hesabıyla giriş yaptınız.");
  await expect(account).not.toContainText("yusuf.fixture");
  // claude.ai CIMD istemcisi "doğrulanmamış/tanınmayan" görünmez.
  await expect(page.getByText("Doğrulandı: claude.ai")).toBeVisible();
  await expect(page.getByText("Doğrulanmamış uygulama")).toHaveCount(0);
  await expect(page.getByText("Dikkat: tanınmayan uygulama")).toHaveCount(0);
  if (shots) await page.screenshot({ path: `${shots}/1-oauth-authorize-hesap.png`, fullPage: true });

  await account.getByRole("button", { name: "Başka hesapla bağla" }).click();
  await page.waitForURL(/\/login\?/);
  expect(new URL(page.url()).searchParams.get("next")).toBe(authorize);
  expect(calls).toContain("POST /api/logout");
});

test("approval not found tells which account is signed in, never whose approval it is, and offers switching", async ({ page, baseURL }) => {
  const calls = await signIn(page, baseURL!, (path) => (/\/approvals?\/apr_/.test(path) || path.includes("apr_fixture") ? 404 : null));
  await page.goto("/approve/apr_fixture123");
  await expect(page.getByText("Oturum kontrol ediliyor")).toHaveCount(0, { timeout: 30_000 });
  await expect(page.getByRole("heading", { name: "Onay isteği bulunamadı" })).toBeVisible();
  const account = page.getByTestId("account-switch");
  await expect(account).toContainText("Şu an yu***@example.invalid hesabıyla giriş yaptınız; bu onay başka bir hesaba ait olabilir.");
  if (shots) await page.screenshot({ path: `${shots}/2-approve-bulunamadi-hesap.png`, fullPage: true });

  await account.getByRole("button", { name: "Hesap değiştir" }).click();
  await page.waitForURL(/\/login\?/);
  expect(new URL(page.url()).searchParams.get("next")).toBe("/approve/apr_fixture123");
  expect(calls.some((call) => call.endsWith("/logout"))).toBe(true);
});
