import { expect, test, type BrowserContext, type Page, type Route } from '@playwright/test';
test.use({ bypassCSP: true });

/**
 * Aynı tarayıcı bağlamında iki sekme: GitHub bağlantısı yönetilirken ikinci
 * sekme açıldığında yönetim kilidinin düşmesi, yenileme yarışı ve OAuth dönüş
 * hatası sonrası düğmelerin kilitli kalması.
 */
const user = { id: 'fixture-admin', email: 'admin@example.invalid', name: 'Fixture', surname: 'Admin', role: 'admin', status: 'ACTIVE', email_verified: true };
const UNLOCK_TOKEN = 'unlock-token-fixture';
const GIT_PAGE = '/clientarea/settings/git-connections';

async function prepare(context: BrowserContext, baseURL: string) {
  await context.addCookies([{ name: 'deployvera_user', value: encodeURIComponent(JSON.stringify(user)), url: baseURL }]);
  await context.addInitScript(() => { localStorage.setItem('deployvera:panel-tour:v3', 'done'); localStorage.setItem('deployvera_measurement_consent', 'rejected'); });
}

/** Yalnız bu sekmenin sessionStorage'ına kilidi yazar (sekmeler arası paylaşılmaz). */
async function holdUnlock(page: Page) {
  await page.addInitScript(([token]) => {
    if (!sessionStorage.getItem('deployvera_admin_unlock')) {
      sessionStorage.setItem('deployvera_admin_unlock', JSON.stringify({ token, expiresAt: Date.now() + 25 * 60_000, updatedAt: 1 }));
    }
  }, [UNLOCK_TOKEN]);
}

const service = { id: 'fixture-service', plan_id: 'container-basic', plan_kind: 'CONTAINER', status: 'ACTIVE', plan_name: 'Starter', max_deployments: 3, app_quota: 3, deployment_count: 0 };

type Api = { connectHeaders: Array<string | undefined>; refreshActive: { now: number; max: number }; connectStatus: { value: number } };

async function mockApi(context: BrowserContext, options: { refreshDelayMs?: number } = {}): Promise<Api> {
  const state: Api = { connectHeaders: [], refreshActive: { now: 0, max: 0 }, connectStatus: { value: 200 } };
  await context.route((u) => u.pathname.startsWith('/api/'), async (route: Route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname;
    if (path.endsWith('/refresh-token')) {
      state.refreshActive.now += 1;
      state.refreshActive.max = Math.max(state.refreshActive.max, state.refreshActive.now);
      await new Promise((resolve) => setTimeout(resolve, options.refreshDelayMs ?? 0));
      state.refreshActive.now -= 1;
      return route.fulfill({ json: { user, token: 'fixture-token', expiresInSeconds: 3600 } });
    }
    if (path.endsWith('/me')) return route.fulfill({ json: { user } });
    if (path.endsWith('/github/connect')) {
      const header = request.headers()['x-admin-unlock'];
      state.connectHeaders.push(header);
      if (state.connectStatus.value !== 200) return route.fulfill({ status: state.connectStatus.value, json: { code: 'GITHUB_UNAVAILABLE' } });
      if (header !== UNLOCK_TOKEN) return route.fulfill({ status: 403, json: { code: 'ADMIN_UNLOCK_REQUIRED' } });
      return route.fulfill({ json: { url: '/__github-authorize-stall' } });
    }
    if (path.endsWith('/github/status')) return route.fulfill({ json: { github: { configured: true, connected: false, installUrl: null } } });
    if (path.endsWith('/gitlab/status')) return route.fulfill({ json: { gitlab: { configured: false, connected: false } } });
    if (path.endsWith('/gitea/status')) return route.fulfill({ json: { gitea: { configured: false, connected: false, connectorAllowed: false } } });
    if (path.endsWith('/services')) return route.fulfill({ json: { services: [service] } });
    return route.fulfill({ json: { services: [], deployments: [], items: [], sessions: [] } });
  });
  // 204: tarayıcı gezinmez, sayfa yerinde kalır (GitHub'dan geri dönüşü taklit eder).
  await context.route((u) => u.pathname === '/__github-authorize-stall', (route) => route.fulfill({ status: 204 }));
  return state;
}

const connectButton = (page: Page) => page.getByRole('button', { name: /GitHub ile bağlan|Bağlanıyor/ });

test('opening a second tab does not drop the management unlock of the first tab', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ locale: 'tr-TR', baseURL });
  await prepare(context, baseURL!);
  const api = await mockApi(context);
  const tabA = await context.newPage();
  await holdUnlock(tabA);
  await tabA.goto(GIT_PAGE);
  await expect(connectButton(tabA)).toBeEnabled();

  const tabB = await context.newPage(); // no unlock in its own sessionStorage
  await tabB.goto('/clientarea');
  await tabB.waitForTimeout(2500); // sidebar timers tick in the second tab

  await tabA.bringToFront();
  await connectButton(tabA).click();
  await expect.poll(() => api.connectHeaders.length).toBe(1);
  expect(api.connectHeaders[0]).toBe(UNLOCK_TOKEN);
  await expect(tabA.getByRole('alert')).toHaveCount(0);
  await context.close();
});

test('a freshly opened second tab adopts the unlock and can manage GitHub too', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ locale: 'tr-TR', baseURL });
  await prepare(context, baseURL!);
  const api = await mockApi(context);
  const tabA = await context.newPage();
  await holdUnlock(tabA);
  await tabA.goto(GIT_PAGE);
  await expect(connectButton(tabA)).toBeEnabled();

  const tabB = await context.newPage();
  await tabB.goto(GIT_PAGE);
  await expect(connectButton(tabB)).toBeEnabled();
  await connectButton(tabB).click();
  await expect.poll(() => api.connectHeaders.length).toBe(1);
  expect(api.connectHeaders[0]).toBe(UNLOCK_TOKEN);
  await context.close();
});

test('two tabs that need a new access token never call refresh-token at the same time', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ locale: 'tr-TR', baseURL });
  await prepare(context, baseURL!);
  const api = await mockApi(context, { refreshDelayMs: 400 });
  const [tabA, tabB] = await Promise.all([context.newPage(), context.newPage()]);
  await Promise.all([tabA.goto(GIT_PAGE), tabB.goto(GIT_PAGE)]);
  await expect(connectButton(tabA)).toBeEnabled();
  await expect(connectButton(tabB)).toBeEnabled();
  expect(api.refreshActive.max).toBe(1);
  await context.close();
});

test('a failed GitHub start re-enables the button and a retry works', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ locale: 'tr-TR', baseURL });
  await prepare(context, baseURL!);
  const api = await mockApi(context);
  const page = await context.newPage();
  await holdUnlock(page);
  await page.goto(GIT_PAGE);
  api.connectStatus.value = 502;
  await connectButton(page).click();
  await expect(page.getByRole('alert')).toBeVisible();
  await expect(connectButton(page)).toBeEnabled();
  api.connectStatus.value = 200;
  await connectButton(page).click();
  await expect.poll(() => api.connectHeaders.length).toBe(2);
  await context.close();
});

test('coming back from the GitHub screen via the back button does not leave the button stuck', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ locale: 'tr-TR', baseURL });
  await prepare(context, baseURL!);
  await mockApi(context);
  const page = await context.newPage();
  await holdUnlock(page);
  await page.goto(GIT_PAGE);
  await connectButton(page).click();
  await expect(page.getByRole('button', { name: /Bağlanıyor/ })).toBeDisabled();
  // bfcache geri dönüşü: sayfa aynı React durumuyla geri gelir.
  await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })));
  await expect(connectButton(page)).toBeEnabled();
  await context.close();
});

test('OAuth return with an error keeps the new-deployment GitHub controls usable', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ locale: 'tr-TR', baseURL });
  await prepare(context, baseURL!);
  const api = await mockApi(context);
  const page = await context.newPage();
  await holdUnlock(page);
  await page.goto('/clientarea/deployments/new?github=error&code=GITHUB_STATE_INVALID');
  await expect(page.getByRole('alert').first()).toBeVisible();
  await page.getByRole('button', { name: 'GitHub deposu' }).click();
  const connect = page.getByRole('button', { name: "GitHub'a bağlan" });
  await expect(connect).toBeEnabled();
  await connect.click();
  await expect.poll(() => api.connectHeaders.length).toBe(1);
  await context.close();
});
