import { expect, test, type Page } from '@playwright/test';

test.use({ bypassCSP: true, reducedMotion: 'reduce' });

const KEY = 'deployvera:announce:error-tracking:v1';
const user = { id: 'fixture-user', email: 'fixture@example.invalid', role: 'user', name: 'Fixture', status: 'ACTIVE', email_verified: true };
const service = { id: 'service', label: 'My service', plan_id: 'container-basic', plan_kind: 'CONTAINER', plan_name: { tr: 'Studio', en: 'Studio' }, status: 'ACTIVE', cpu_limit: '2', memory_mb: 2048, disk_gb: 10, app_quota: 3, unit_price: '9', currency: 'TRY', created_at: '2026-12-01' };
const off = { eligible: true, reason: null, enabled: false, status: null, dsn: null, ingestRateLimit: null, retentionDays: 30 };

async function open(page: Page, baseURL: string, tracking: { status: number; body: unknown }) {
  await page.context().addCookies([{ name: 'deployvera_user', value: encodeURIComponent(JSON.stringify(user)), url: baseURL }]);
  await page.addInitScript(() => {
    localStorage.setItem('deployvera_measurement_consent', 'rejected');
    localStorage.setItem('deployvera:panel-tour:v3', 'done');
  });
  await page.route(/^https?:\/\/[^/]+\/api\//, (route) => {
    const path = new URL(route.request().url()).pathname.replace(/^\/api/, '');
    if (path.endsWith('/refresh-token')) return route.fulfill({ json: { user, token: 'fixture-token', expiresInSeconds: 3600 } });
    if (path.endsWith('/me')) return route.fulfill({ json: { user } });
    if (path === '/services/service/error-tracking') return route.fulfill({ status: tracking.status, json: tracking.body });
    if (path === '/services') return route.fulfill({ json: { services: [service] } });
    return route.fulfill({ json: { services: [service], deployments: [], invoices: [], tickets: [], items: [], databases: [], domains: [] } });
  });
}

test('announcement points to the service, can be dismissed and stays dismissed after reload', async ({ page, baseURL }) => {
  await open(page, baseURL!, { status: 200, body: off });
  await page.goto('/clientarea');
  const card = page.getByTestId('announce-error-tracking');
  await expect(card).toBeVisible();
  await expect(card.getByRole('link', { name: 'Hata izlemeyi aç' })).toHaveAttribute('href', '/clientarea/services/service#error-tracking');
  await expect(card.getByRole('link', { name: 'Nasıl çalışır' })).toHaveAttribute('href', '/docs/tr/error-tracking');
  await page.getByTestId('announce-error-tracking-close').click();
  await expect(card).toHaveCount(0);
  expect(await page.evaluate((k) => localStorage.getItem(k), KEY)).toBe('1');
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByTestId('announce-error-tracking')).toHaveCount(0);
});

test('announcement stays hidden when the feature is unavailable or not eligible', async ({ page, baseURL }) => {
  await open(page, baseURL!, { status: 503, body: { error: 'ERROR_TRACKING_UNAVAILABLE' } });
  await page.goto('/clientarea');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByTestId('announce-error-tracking')).toHaveCount(0);
});
