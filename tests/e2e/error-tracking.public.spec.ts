import { expect, test, type Page } from '@playwright/test';

test.use({ bypassCSP: true, reducedMotion: 'reduce', viewport: { width: 390, height: 844 } });

const user = { id: 'fixture-user', email: 'fixture@example.invalid', role: 'user', name: 'Fixture', status: 'ACTIVE', email_verified: true };
const service = { id: 'service', label: 'My service', plan_id: 'container-basic', plan_kind: 'CONTAINER', plan_name: { tr: 'Studio', en: 'Studio' }, status: 'ACTIVE', cpu_limit: '2', memory_mb: 2048, disk_gb: 10, app_quota: 3, unit_price: '0', currency: 'TRY', created_at: '2026-12-01' };
const DSN = 'https://abc123secretkey@errors.example.com/7';
const base = { eligible: true, reason: null, enabled: false, status: null, dsn: null, ingestRateLimit: null, retentionDays: 30 };
const on = { ...base, enabled: true, status: 'active', dsn: DSN, ingestRateLimit: { count: 100, windowSeconds: 60 }, retentionDays: 30 };
const issue = (id: string, status = 'unresolved') => ({ id, title: `TypeError ${id}`, culprit: 'app/server.js in handler', level: 'error', count: 12, firstSeen: '2026-12-01T10:00:00Z', lastSeen: new Date(Date.now() - 5 * 60_000).toISOString(), status, type: 'TypeError' });
const event = { eventId: 'e1', timestamp: '2026-12-08T10:00:00Z', message: 'boom', platform: 'node', environment: 'production', release: '1.4.2', tags: [{ key: 'runtime', value: 'node 22' }], request: { url: 'https://app.example.com/api/orders', method: 'POST' }, exception: { type: 'TypeError', value: 'x is undefined', frames: [{ filename: 'node_modules/lib/index.js', function: 'dispatch', lineno: 10, colno: 3, inApp: false }, { filename: 'app/server.js', function: 'handler', lineno: 42, colno: 9, inApp: true }] } };

type Ctl = { get: () => { status: number; body: unknown }; issues?: Record<string, any[]>; calls: string[]; copied?: string; accessClosed?: boolean };

async function setup(page: Page, baseURL: string, ctl: Ctl) {
  await page.context().addCookies([{ name: 'deployvera_user', value: encodeURIComponent(JSON.stringify(user)), url: baseURL }]);
  await page.addInitScript(() => {
    localStorage.setItem('deployvera_measurement_consent', 'rejected');
    localStorage.setItem('deployvera:panel-tour:v3', 'done');
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async (value: string) => { (window as any).__copied = value; } } });
  });
  await page.route(/^https?:\/\/[^/]+\/api\//, async (route) => {
    const url = new URL(route.request().url());
    const path = url.pathname.replace(/^\/api/, '');
    const method = route.request().method();
    if (path.endsWith('/refresh-token')) return route.fulfill({ json: { user, token: 'fixture-token', expiresInSeconds: 3600 } });
    if (path.endsWith('/me')) return route.fulfill({ json: { user } });
    if (path === '/services/service/error-tracking/issues') {
      const status = url.searchParams.get('status') ?? 'unresolved';
      ctl.calls.push(`LIST ${status}`);
      return route.fulfill({ json: { issues: ctl.issues?.[status] ?? [], nextCursor: null } });
    }
    const one = /^\/services\/service\/error-tracking\/issues\/([^/]+)$/.exec(path);
    if (one && method === 'GET') return route.fulfill({ json: { issue: issue(one[1]), latestEvent: event } });
    if (one && method === 'PUT') {
      const body = route.request().postDataJSON();
      ctl.calls.push(`PUT ${one[1]} ${body.status}`);
      return route.fulfill({ json: { issue: issue(one[1], body.status) } });
    }
    if (path === '/services/service/error-tracking/access' && method === 'POST') {
      ctl.calls.push('ACCESS');
      if (ctl.accessClosed) return route.fulfill({ status: 409, json: { status: 'ERROR_TRACKING_ACCESS_CLOSED', code: 'ERROR_TRACKING_ACCESS_CLOSED' } });
      return route.fulfill({ json: { email: user.email, alreadyMember: false, url: 'https://errors.example.com/' } });
    }
    if (path === '/services/service/error-tracking') {
      ctl.calls.push(method);
      if (method === 'DELETE') { ctl.get = () => ({ status: 200, body: base }); return route.fulfill({ status: 204, body: '' }); }
      const { status, body } = ctl.get();
      return route.fulfill({ status, json: body as object });
    }
    if (path === '/services/service') return route.fulfill({ json: { service, deployments: [] } });
    if (path === '/services') return route.fulfill({ json: { services: [service] } });
    return route.fulfill({ json: { services: [service], databases: [], connections: [], deployments: [], invoices: [], tickets: [], quota: { used: 0, limit: 3 } } });
  });
}

const card = (page: Page) => page.getByTestId('error-tracking-card');

test('restricted free plan sees an explanation and an upgrade link', async ({ page, baseURL }) => {
  const ctl: Ctl = { calls: [], get: () => ({ status: 200, body: { ...base, eligible: false, reason: 'free_plan' } }) };
  await setup(page, baseURL!, ctl);
  await page.goto('/clientarea/services/service#tab=settings');
  await expect(card(page)).toContainText('Ücretli planlarda');
  await expect(card(page).getByRole('link', { name: 'Studio’ya geç' })).toHaveAttribute('href', /plan=container-basic/);
  await expect(card(page).getByRole('button', { name: 'Hata takibini aç' })).toHaveCount(0);
});

test('ended trial offers an upgrade link', async ({ page, baseURL }) => {
  const ctl: Ctl = { calls: [], get: () => ({ status: 200, body: { ...base, eligible: false, reason: 'trial_ended' } }) };
  await setup(page, baseURL!, ctl);
  await page.goto('/clientarea/services/service#tab=settings');
  await expect(card(page)).toContainText('Deneme süreniz bitti');
  await expect(card(page).getByRole('link', { name: 'Yükselt' })).toHaveAttribute('href', /\/clientarea\/order/);
});

test('eligible service can turn error tracking on, shows a masked DSN, copies it and turns it off after confirmation', async ({ page, baseURL }) => {
  const ctl: Ctl = { calls: [], get: () => ({ status: 200, body: base }), issues: { unresolved: [] } };
  await setup(page, baseURL!, ctl);
  await page.goto('/clientarea/services/service#tab=settings');
  await expect(card(page)).toContainText('Sentry SDK');
  ctl.get = () => ({ status: 200, body: on });
  // POST returns the enabled state.
  await page.route('**/api/services/service/error-tracking', async (route) => {
    if (route.request().method() === 'POST') { ctl.calls.push('POST'); return route.fulfill({ status: 201, json: on }); }
    return route.fallback();
  });
  await card(page).getByRole('button', { name: 'Hata takibini aç' }).click();
  const dsn = card(page).getByTestId('et-dsn');
  await expect(dsn).toBeVisible();
  await expect(dsn).not.toContainText('abc123secretkey');
  await expect(card(page).getByTestId('et-rate')).toContainText('100 olay / 1 dakika');
  await expect(card(page).getByTestId('et-retention')).toContainText('30 gün');
  await expect(card(page)).toContainText('Çözülmemiş hata yok');
  await card(page).getByRole('button', { name: 'Kopyala' }).first().click();
  expect(await page.evaluate(() => (window as any).__copied)).toBe(DSN);
  await expect(dsn).not.toContainText('abc123secretkey');
  await card(page).getByRole('button', { name: 'Göster' }).click();
  await expect(dsn).toContainText(DSN);
  // Setup guide tabs with keyboard.
  const node = card(page).getByRole('tab', { name: 'Node.js' });
  await node.focus();
  await page.keyboard.press('ArrowRight');
  await expect(card(page).getByRole('tab', { name: 'Python' })).toHaveAttribute('aria-selected', 'true');
  await expect(card(page).locator('pre')).toContainText('sentry_sdk');
  await expect(card(page).locator('pre')).not.toContainText('abc123secretkey');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  // Disable needs confirmation.
  await card(page).getByRole('button', { name: 'Hata takibini kapat' }).click();
  await expect(page.getByRole('dialog')).toContainText('silinir');
  await page.getByRole('dialog').getByRole('button').last().click();
  await expect(card(page).getByRole('button', { name: 'Hata takibini aç' })).toBeVisible();
  expect(ctl.calls).toContain('DELETE');
});

test('issue list tabs, detail with highlighted in-app frames, and status changes', async ({ page, baseURL }) => {
  const ctl: Ctl = { calls: [], get: () => ({ status: 200, body: on }), issues: { unresolved: [issue('i1'), issue('i2')], resolved: [issue('i3', 'resolved')], ignored: [] } };
  await setup(page, baseURL!, ctl);
  await page.goto('/clientarea/services/service#tab=settings');
  const rows = card(page).getByTestId('et-issue');
  await expect(rows).toHaveCount(2);
  await expect(rows.first()).toContainText('TypeError i1');
  await expect(rows.first()).toContainText('12 kez');
  await expect(rows.first()).toContainText('dakika önce');
  await expect(rows.first()).toContainText('Hata');
  await rows.first().getByRole('button', { name: /TypeError i1/ }).click();
  await expect(card(page).locator('tr[data-in-app="true"]')).toHaveCount(1);
  await expect(card(page).locator('tr[data-in-app="true"]')).toContainText('app/server.js:42:9');
  await expect(card(page).locator('tbody tr').first()).toContainText('app/server.js');
  await expect(card(page)).toContainText('POST https://app.example.com/api/orders');
  await expect(card(page)).toContainText('runtime:');
  await expect(card(page)).toContainText('production');
  await card(page).getByRole('button', { name: 'Çözüldü olarak işaretle' }).click();
  await expect(rows).toHaveCount(1);
  expect(ctl.calls).toContain('PUT i1 resolved');
  await card(page).getByRole('tab', { name: 'Çözüldü' }).click();
  await expect(card(page).getByTestId('et-issue')).toHaveCount(1);
  await card(page).getByTestId('et-issue').first().getByRole('button').first().click();
  await card(page).getByRole('button', { name: 'Yeniden aç' }).click();
  await expect(card(page).getByText('Çözüldü olarak işaretlenmiş hata yok.')).toBeVisible();
  expect(ctl.calls).toContain('PUT i3 unresolved');
  await card(page).getByRole('tab', { name: 'Yoksayıldı' }).click();
  await expect(card(page)).toContainText('Yoksayılan hata yok.');
});

test('suspended tracking shows the paused-intake warning', async ({ page, baseURL }) => {
  const ctl: Ctl = { calls: [], get: () => ({ status: 200, body: { ...on, status: 'suspended' } }), issues: { unresolved: [] } };
  await setup(page, baseURL!, ctl);
  await page.goto('/clientarea/services/service#tab=settings');
  await expect(card(page)).toContainText('olay alımı duraklatıldı');
});

test('a 503 ERROR_TRACKING_UNAVAILABLE on read hides the card and leaves the page intact', async ({ page, baseURL }) => {
  const hidden: Ctl = { calls: [], get: () => ({ status: 503, body: { code: 'ERROR_TRACKING_UNAVAILABLE' } }) };
  await setup(page, baseURL!, hidden);
  const read = page.waitForResponse((r) => r.url().endsWith('/services/service/error-tracking'));
  await page.goto('/clientarea/services/service#tab=settings');
  await read;
  await expect(page.getByRole('heading', { name: 'Hizmet adı' })).toBeVisible();
  await expect(card(page)).toHaveCount(0);
});

test('enable returning 503 or 403 shows a calm message', async ({ page, baseURL }) => {
  const ctl: Ctl = { calls: [], get: () => ({ status: 200, body: base }) };
  await setup(page, baseURL!, ctl);
  await page.route('**/api/services/service/error-tracking', async (route) => route.request().method() === 'POST' ? route.fulfill({ status: 503, json: { code: 'ERROR_TRACKING_UNAVAILABLE' } }) : route.fallback());
  await page.goto('/clientarea/services/service#tab=settings');
  await card(page).getByRole('button', { name: 'Hata takibini aç' }).click();
  await expect(card(page)).toContainText('şu anda kullanılamıyor');
  await page.unroute('**/api/services/service/error-tracking');
  await page.route('**/api/services/service/error-tracking', async (route) => route.request().method() === 'POST' ? route.fulfill({ status: 403, json: { code: 'ERROR_TRACKING_NOT_ELIGIBLE', reason: 'trial_ended' } }) : route.fallback());
  await card(page).getByRole('button', { name: 'Hata takibini aç' }).click();
  await expect(card(page)).toContainText('Deneme süreniz bitti');
});

test('load failure shows a retry; list failure is recoverable', async ({ page, baseURL }) => {
  let fail = true;
  const ctl: Ctl = { calls: [], get: () => (fail ? { status: 500, body: { code: 'BOOM' } } : { status: 200, body: base }) };
  await setup(page, baseURL!, ctl);
  await page.goto('/clientarea/services/service#tab=settings');
  await expect(card(page)).toContainText('şu anda yüklenemedi');
  fail = false;
  await card(page).getByRole('button', { name: 'Tekrar dene' }).click();
  await expect(card(page).getByRole('button', { name: 'Hata takibini aç' })).toBeVisible();
});

test('customer can be invited to the GlitchTip interface and gets the sign-in link', async ({ page, baseURL }) => {
  const ctl: Ctl = { calls: [], get: () => ({ status: 200, body: { ...on, webUrl: 'https://errors.example.com/' } }) };
  await setup(page, baseURL!, ctl);
  await page.goto('/clientarea/services/service#tab=settings');
  const web = page.getByTestId('et-web-access');
  await web.getByRole('button', { name: "GlitchTip'e davet et" }).click();
  await expect(web).toContainText(user.email);
  await expect(web.getByRole('link', { name: "GlitchTip'i aç" })).toHaveAttribute('href', 'https://errors.example.com/');
  expect(ctl.calls).toContain('ACCESS');
});

test('closed GlitchTip registration shows an info note instead of an error', async ({ page, baseURL }) => {
  const ctl: Ctl = { calls: [], accessClosed: true, get: () => ({ status: 200, body: { ...on, webUrl: 'https://errors.example.com/' } }) };
  await setup(page, baseURL!, ctl);
  await page.goto('/clientarea/services/service#tab=settings');
  const web = page.getByTestId('et-web-access');
  await web.getByRole('button', { name: "GlitchTip'e davet et" }).click();
  await expect(web.getByTestId('et-web-closed')).toContainText('doğrudan giriş şu an kapalı');
  await expect(web.getByRole('button', { name: "GlitchTip'e davet et" })).toHaveCount(0);
  await expect(card(page)).not.toContainText('ERROR_TRACKING');
  await expect(card(page)).not.toContainText('İşlem tamamlanamadı');
});
