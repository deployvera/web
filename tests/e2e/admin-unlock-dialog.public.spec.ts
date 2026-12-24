import { expect, test, type BrowserContext, type Locator, type Page, type Route } from '@playwright/test';
test.use({ bypassCSP: true });

/**
 * Müşteri panelinde yönetim kilidi gerektiğinde, yönetim paneline gitmeden
 * açılır pencerede doğrulama. API tümüyle taklit edilir.
 */
const UNLOCK_TOKEN = 'dialog-unlock-token';
const GOOD_CODE = '123456';
const WRONG_CODE = '000000';
const LIMITED_CODE = '111111';
const admin = { id: 'fixture-admin', email: 'admin@example.invalid', name: 'Fixture', surname: 'Admin', role: 'admin', status: 'ACTIVE', email_verified: true };
const customer = { ...admin, id: 'fixture-user', email: 'user@example.invalid', role: 'user' };
const PAGE = '/clientarea/deployments';

const deployment = {
  id: 'fixture-app', name: 'fixture-app', service_id: 'fixture-service', repo_url: 'https://github.com/example/app', branch: 'main', port: 3000,
  status: 'LIVE', latest_build: { status: 'finished', commit: '123456789abcdef0' }, service_status: 'ACTIVE', service_is_trial: false, created_at: '2026-10-01',
};

type Api = {
  connectHeaders: Array<string | undefined>;
  statusHeaders: Array<string | undefined>;
  unlockBodies: Array<Record<string, unknown>>;
  sessionUnlocked: { value: boolean };
};

async function prepare(context: BrowserContext, baseURL: string, user: typeof admin) {
  await context.addCookies([{ name: 'deployvera_user', value: encodeURIComponent(JSON.stringify(user)), url: baseURL }]);
  await context.addInitScript(() => { localStorage.setItem('deployvera:panel-tour:v3', 'done'); localStorage.setItem('deployvera_measurement_consent', 'rejected'); });
}

async function mockApi(context: BrowserContext, user: typeof admin, session: Record<string, unknown> = {}): Promise<Api> {
  const state: Api = { connectHeaders: [], statusHeaders: [], unlockBodies: [], sessionUnlocked: { value: false } };
  await context.route((u) => u.pathname.startsWith('/api/'), async (route: Route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname;
    const header = request.headers()['x-admin-unlock'];
    if (path.endsWith('/refresh-token')) return route.fulfill({ json: { user, token: 'fixture-token', expiresInSeconds: 3600 } });
    if (path.endsWith('/me')) return route.fulfill({ json: { user } });
    if (path.endsWith('/admin/session')) {
      if (user.role !== 'admin') return route.fulfill({ status: 404, json: {} });
      return route.fulfill({ json: { mfaEnabled: true, mfaSetupRequired: false, internalMode: false, unlocked: header === UNLOCK_TOKEN, ...session } });
    }
    if (path.endsWith('/admin/unlock')) {
      const body = request.postDataJSON() as Record<string, unknown>;
      state.unlockBodies.push(body);
      if (body.code === GOOD_CODE) return route.fulfill({ json: { status: 'Unlocked', token: UNLOCK_TOKEN, expiresInSeconds: 1800 } });
      if (body.code === LIMITED_CODE) return route.fulfill({ status: 429, json: { code: 'RATE_LIMITED', retryAfterSeconds: 120 } });
      return route.fulfill({ status: 400, json: { code: 'MFA_INVALID', status: 'Kod doğrulanamadı' } });
    }
    if (path.endsWith('/github/connect')) {
      state.connectHeaders.push(header);
      if (header !== UNLOCK_TOKEN) return route.fulfill({ status: 403, json: { code: 'ADMIN_UNLOCK_REQUIRED' } });
      return route.fulfill({ json: { url: '/__github-authorize-stall' } });
    }
    if (path.endsWith('/github/status')) return route.fulfill({ json: { github: { configured: true, connected: false, installUrl: null } } });
    if (path.endsWith('/gitlab/status')) return route.fulfill({ json: { gitlab: { configured: false, connected: false } } });
    if (path.endsWith('/gitea/status')) return route.fulfill({ json: { gitea: { configured: false, connected: false, connectorAllowed: false } } });
    if (path.endsWith('/commit-status')) {
      state.statusHeaders.push(header);
      if (header !== UNLOCK_TOKEN) return route.fulfill({ status: 403, json: { code: 'ADMIN_UNLOCK_REQUIRED' } });
      return route.fulfill({ json: { state: 'current', latest: '123456789abcdef0', deployed: '123456789abcdef0' } });
    }
    if (path.endsWith('/deployments')) return route.fulfill({ json: { deployments: [deployment] } });
    if (path.endsWith('/services')) return route.fulfill({ json: { services: [] } });
    return route.fulfill({ json: { services: [], deployments: [], items: [], sessions: [] } });
  });
  return state;
}

const badgeAction = (page: Page) => page.getByRole('button', { name: /Commit bilgisi için yönetim kilidini aç/ });
const dialogOf = (page: Page) => page.getByRole('dialog', { name: 'Yönetim kilidini aç' });
// Kod altı kutuya yazılır; ilk kutu odak ve autocomplete taşır, 6. hanede kendiliğinden gönderilir.
const codeField = (page: Page) => page.getByLabel('Doğrulama kodu 1', { exact: true });
async function typeCode(page: Page, code: string) {
  await codeField(page).focus();
  await page.keyboard.type(code);
}
const badge = (page: Page) => page.locator('[data-commit-freshness]').first();

async function open(browser: import('@playwright/test').Browser, baseURL: string, user = admin, session: Record<string, unknown> = {}) {
  const context = await browser.newContext({ locale: 'tr-TR', baseURL });
  await prepare(context, baseURL, user);
  const api = await mockApi(context, user, session);
  const page = await context.newPage();
  await page.goto(PAGE);
  await badge(page).scrollIntoViewIfNeeded();
  return { context, api, page };
}

const noHorizontalOverflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
async function inViewport(page: Page, locator: Locator) {
  const box = await locator.boundingBox();
  const size = page.viewportSize()!;
  return Boolean(box && box.x >= 0 && box.y >= 0 && box.x + box.width <= size.width && box.y + box.height <= size.height);
}

test('locked badge opens the dialog, a wrong code keeps it open and the right code retries the read', async ({ browser, baseURL }) => {
  const { context, api, page } = await open(browser, baseURL!);
  await expect(badge(page)).toHaveAttribute('data-commit-freshness', 'locked');
  expect(api.statusHeaders.every((header) => header === undefined)).toBe(true);
  await expect(page.locator('main a[href="/tiramisu"]')).toHaveCount(0);

  await badgeAction(page).click();
  const dialog = dialogOf(page);
  await expect(dialog).toBeVisible();
  await expect(codeField(page)).toBeFocused();
  await expect(codeField(page)).toHaveAttribute('autocomplete', 'one-time-code');
  await expect(codeField(page)).toHaveAttribute('inputmode', 'numeric');
  await expect(dialog.getByRole('link', { name: 'Admin panelini aç' })).toHaveAttribute('href', '/tiramisu');

  await typeCode(page, WRONG_CODE);
  await expect(dialog.getByRole('alert')).toContainText('Kod doğrulanamadı');
  await expect(dialog).toBeVisible();
  await expect(codeField(page)).toHaveValue('');
  await expect(codeField(page)).toBeFocused();
  expect(api.unlockBodies).toEqual([{ code: WRONG_CODE }]);
  expect(api.statusHeaders.every((header) => header === undefined)).toBe(true);

  const before = api.statusHeaders.length;
  await typeCode(page, '123 456');
  await expect(dialog).toBeHidden();
  expect(api.unlockBodies.at(-1)).toEqual({ code: GOOD_CODE });
  await expect(badge(page)).toHaveAttribute('data-commit-freshness', 'current');
  await expect(page.getByText('Son commit yayında')).toBeVisible();
  expect(api.statusHeaders.slice(before).at(-1)).toBe(UNLOCK_TOKEN);
  // Kod ya da jeton adres çubuğuna taşınmaz.
  expect(page.url()).not.toContain(GOOD_CODE);
  expect(page.url()).not.toContain(UNLOCK_TOKEN);
  await context.close();
});

test('too many attempts shows the retry time and the dialog stays usable', async ({ browser, baseURL }) => {
  const { context, page } = await open(browser, baseURL!);
  await badgeAction(page).click();
  await typeCode(page, LIMITED_CODE);
  await expect(dialogOf(page).getByRole('alert')).toContainText(/2 dk/);
  await expect(dialogOf(page)).toBeVisible();
  await expect(codeField(page)).toBeFocused();
  await context.close();
});

test('Escape and the backdrop close the dialog and return focus to the trigger', async ({ browser, baseURL }) => {
  const { context, api, page } = await open(browser, baseURL!);
  await badgeAction(page).click();
  await expect(dialogOf(page)).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialogOf(page)).toBeHidden();
  await expect(badgeAction(page)).toBeFocused();

  await badgeAction(page).click();
  await expect(dialogOf(page)).toBeVisible();
  await page.mouse.click(4, 4); // on the backdrop, outside the dialog box
  await expect(dialogOf(page)).toBeHidden();
  await expect(badgeAction(page)).toBeFocused();
  expect(api.unlockBodies).toEqual([]);
  await context.close();
});

test('a non-admin never gets the unlock action, the dialog or the admin box', async ({ browser, baseURL }) => {
  const { context, page } = await open(browser, baseURL!, customer);
  await expect(badge(page)).toBeVisible();
  await expect(page.locator('[data-admin-unlock-action]')).toHaveCount(0);
  await expect(page.locator('[data-admin-box]')).toHaveCount(0);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await context.close();
});

test('another tab receives the unlock and retries its own locked read', async ({ browser, baseURL }) => {
  const { context, api, page: tabA } = await open(browser, baseURL!);
  const tabB = await context.newPage();
  await tabB.goto(PAGE);
  await badge(tabB).scrollIntoViewIfNeeded();
  await expect(badge(tabB)).toHaveAttribute('data-commit-freshness', 'locked');

  await tabA.bringToFront();
  await badgeAction(tabA).click();
  await typeCode(tabA, GOOD_CODE);
  await expect(dialogOf(tabA)).toBeHidden();

  await expect(badge(tabB)).toHaveAttribute('data-commit-freshness', 'current');
  expect(api.statusHeaders.at(-1)).toBe(UNLOCK_TOKEN);
  await expect(tabB.locator('[data-admin-box="open"]')).toBeVisible();
  await context.close();
});

test('the sidebar admin box opens the dialog while locked and links to /tiramisu once unlocked', async ({ browser, baseURL }) => {
  const { context, page } = await open(browser, baseURL!);
  const box = page.locator('[data-admin-box="locked"]');
  await expect(box).toBeVisible();
  await expect(box).toContainText('Kilitli');
  await box.click();
  await expect(dialogOf(page)).toBeVisible();
  await typeCode(page, GOOD_CODE);
  await expect(dialogOf(page)).toBeHidden();
  const adminLink = page.locator('[data-admin-box="open"]');
  await expect(adminLink).toHaveAttribute('href', '/tiramisu');
  await expect(adminLink.getByLabel('Kilit süresi')).toBeVisible();
  await context.close();
});

test('keyboard-only flow: tab to the action, type the code, it submits on the sixth digit', async ({ browser, baseURL }) => {
  const { context, page } = await open(browser, baseURL!);
  await expect(badge(page)).toHaveAttribute('data-commit-freshness', 'locked');
  await badgeAction(page).focus();
  await page.keyboard.press('Enter');
  await expect(codeField(page)).toBeFocused();
  // The page behind the modal is inert: tabbing only reaches the dialog (or leaves
  // the document for the browser chrome), never the page content underneath.
  for (let i = 0; i < 6; i += 1) {
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => {
      const active = document.activeElement;
      return active === document.body || Boolean(active?.closest('dialog'));
    })).toBe(true);
  }
  await typeCode(page, GOOD_CODE);
  await expect(dialogOf(page)).toBeHidden();
  await expect(badge(page)).toHaveAttribute('data-commit-freshness', 'current');
  await context.close();
});

test('an admin without two-step verification is sent to settings instead of a code form', async ({ browser, baseURL }) => {
  const { context, page } = await open(browser, baseURL!, admin, { mfaEnabled: false, mfaSetupRequired: true });
  await badgeAction(page).click();
  const dialog = dialogOf(page);
  await expect(dialog.getByRole('link', { name: 'Kurulumu başlat' })).toHaveAttribute('href', '/clientarea/settings');
  await expect(codeField(page)).toHaveCount(0);
  await context.close();
});

test('password mode (internal) asks for the password and the 375px dialog does not overflow', async ({ browser, baseURL }) => {
  const { context, page } = await open(browser, baseURL!, admin, { internalMode: true, mfaEnabled: false, mfaSetupRequired: false });
  await page.setViewportSize({ width: 375, height: 667 });
  await badge(page).scrollIntoViewIfNeeded();
  await expect(badge(page)).toHaveAttribute('data-commit-freshness', 'locked');
  await badgeAction(page).click();
  const dialog = dialogOf(page);
  await expect(dialog.getByLabel('Mevcut şifre')).toBeFocused();
  await expect(dialog.getByLabel('Mevcut şifre')).toHaveAttribute('type', 'password');
  expect(await noHorizontalOverflow(page)).toBe(true);
  expect(await inViewport(page, dialog)).toBe(true);
  await context.close();
});

test('the 375px code dialog fits the screen without horizontal scrolling', async ({ browser, baseURL }) => {
  const { context, page } = await open(browser, baseURL!);
  await page.setViewportSize({ width: 375, height: 667 });
  await badge(page).scrollIntoViewIfNeeded();
  await badgeAction(page).click();
  const dialog = dialogOf(page);
  await expect(codeField(page)).toBeFocused();
  expect(await noHorizontalOverflow(page)).toBe(true);
  expect(await inViewport(page, dialog)).toBe(true);
  await expect(dialog.getByRole('button', { name: 'Kilidi aç' })).toBeVisible();
  await context.close();
});

test('a locked GitHub connect error offers the dialog and a manual retry then carries the unlock', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ locale: 'tr-TR', baseURL });
  await prepare(context, baseURL!, admin);
  const api = await mockApi(context, admin);
  await context.route((u) => u.pathname === '/__github-authorize-stall', (route) => route.fulfill({ status: 204 }));
  const page = await context.newPage();
  await page.goto('/clientarea/settings/git-connections');
  const connect = page.getByRole('button', { name: /GitHub ile bağlan/ });
  await connect.click();
  const alert = page.getByRole('alert').filter({ hasText: 'önce yönetim panelinin kilidini açın' });
  await expect(alert).toBeVisible();
  await expect(connect).toBeEnabled();
  await alert.getByRole('button', { name: 'Yönetim kilidini aç' }).click();
  await typeCode(page, GOOD_CODE);
  await expect(dialogOf(page)).toBeHidden();
  // Yazma/yönlendirme işlemi kendiliğinden yeniden gönderilmez; kullanıcıya not kalır.
  await expect(alert.getByRole('status')).toContainText('Kilit açıldı, tekrar deneyin');
  expect(api.connectHeaders).toEqual([undefined]);
  await connect.click();
  await expect.poll(() => api.connectHeaders.length).toBe(2);
  expect(api.connectHeaders[1]).toBe(UNLOCK_TOKEN);
  await context.close();
});
