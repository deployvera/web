import { test, expect, type Page } from '@playwright/test';

test.use({ bypassCSP: true, reducedMotion: 'reduce' });

const SIZES = [
  { width: 1512, height: 860 },
  { width: 1352, height: 760 },
  { width: 1280, height: 720 },
  { width: 1728, height: 1000 },
];
const SHOTS = process.env.MACBOOK_SHOTS;
const HOST = 'demo-web-8fba7a.apps.deployvera.com';

async function open(page: Page, baseURL: string, path: string) {
  const user = { id: 'fixture-user', email: 'mac@example.invalid', name: 'Fixture', role: 'user', status: 'ACTIVE', email_verified: true };
  const deployment = { id: 'fixture-mac', name: 'demo-web', service_id: 'service', repo_url: 'https://github.com/example/demo-web', branch: 'main', port: 3000, status: 'LIVE', exposure: 'PUBLIC', domain: `https://${HOST}`, service_status: 'ACTIVE', created_at: '2026-11-02', last_deployed_at: '2026-12-20T10:00:00Z' };
  await page.context().addCookies([{ name: 'deployvera_user', value: encodeURIComponent(JSON.stringify(user)), url: baseURL }]);
  await page.addInitScript(() => { localStorage.setItem('deployvera:panel-tour:v3', 'done'); localStorage.setItem('deployvera_measurement_consent', 'rejected'); });
  await page.route((u) => u.pathname.startsWith('/api/'), async (route) => {
    const p = new URL(route.request().url()).pathname;
    if (p.endsWith('/refresh-token')) return route.fulfill({ json: { user, token: 'fixture-token', expiresInSeconds: 3600 } });
    if (p.endsWith('/me')) return route.fulfill({ json: { user } });
    if (p.endsWith('/fixture-mac') || p.endsWith('/fixture-mac/sync')) return route.fulfill({ json: { deployment } });
    if (p.endsWith('/shared-deployments')) return route.fulfill({ json: { deployments: [] } });
    return route.fulfill({ json: { deployments: [deployment], services: [], commits: [], builds: [], domains: [], items: [], databases: [], options: [], quota: { used: 0, limit: 3 }, connections: [], invoices: [], tickets: [], settings: {} } });
  });
  await page.goto(path);
  await page.waitForLoadState('networkidle');
}

const noHorizontalOverflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

for (const size of SIZES) {
  test(`deployment detail fits at ${size.width}x${size.height}`, async ({ page, baseURL }) => {
    await page.setViewportSize(size);
    await open(page, baseURL!, '/clientarea/deployments/fixture-mac');

    const domain = page.locator('.dv-summary__subtitle a').first();
    await expect.soft(domain).toContainText(HOST);
    const ellipsized = await domain.evaluate((el) => getComputedStyle(el).textOverflow === 'ellipsis' || el.scrollWidth > el.clientWidth);
    expect.soft(ellipsized, 'domain must not be truncated').toBe(false);

    await page.getByRole('button', { name: /Diğer|More|eylem/i }).first().click();
    const items = page.getByRole('menuitem');
    await expect.soft(items.first()).toBeVisible();
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/detail-menu-${size.width}.png` });
    const count = await items.count();
    expect.soft(count).toBeGreaterThan(0);
    for (let i = 0; i < count; i++) {
      const item = items.nth(i);
      const box = (await item.boundingBox())!;
      expect.soft(box.x).toBeGreaterThanOrEqual(0);
      expect.soft(box.y).toBeGreaterThanOrEqual(0);
      expect.soft(box.x + box.width).toBeLessThanOrEqual(size.width);
      expect.soft(box.y + box.height).toBeLessThanOrEqual(size.height);
      const hit = await item.evaluate((el, [x, y]) => {
        const top = document.elementFromPoint(x, y);
        return !!top && (el === top || el.contains(top));
      }, [box.x + box.width / 2, box.y + box.height / 2]);
      expect.soft(hit, `menu item ${i} must be the topmost element`).toBe(true);
      await expect.soft(item).toHaveText(/^\S/);
    }
    await page.keyboard.press('Escape');

    for (const tab of ['overview', 'activity', 'environment', 'access', 'settings']) {
      await page.goto(`/clientarea/deployments/fixture-mac#tab=${tab}`);
      await page.waitForTimeout(400);
      expect.soft(await noHorizontalOverflow(page), `horizontal overflow on tab ${tab}`).toBeLessThanOrEqual(0);
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/detail-${tab}-${size.width}.png` });
    }
  });
}

test('clientarea list pages do not overflow horizontally', async ({ page, baseURL }) => {
  for (const size of SIZES) {
    await page.setViewportSize(size);
    for (const path of ['deployments', 'databases', 'services', 'invoices']) {
      await open(page, baseURL!, `/clientarea/${path}`);
      expect.soft(await noHorizontalOverflow(page), `${path} @${size.width}`).toBeLessThanOrEqual(0);
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/${path}-${size.width}.png` });
    }
  }
});
