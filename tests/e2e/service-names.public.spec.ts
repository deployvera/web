import { test, expect } from '@playwright/test';
test.use({ bypassCSP: true, reducedMotion: 'reduce' });

const user = { id: 'fixture-user', email: 'names@example.invalid', name: 'Fixture', role: 'user', status: 'ACTIVE', email_verified: true };
const service = (id: string, label: string | null) => ({ id, label, plan_name: { tr: 'Konteyner Pro' }, plan_kind: 'CONTAINER', status: 'ACTIVE', app_quota: 5, deployment_count: 1 });

async function setup(page: any, baseURL: string, state: { services: any[]; patches: any[] }) {
  await page.context().addCookies([{ name: 'deployvera_user', value: encodeURIComponent(JSON.stringify(user)), url: baseURL }]);
  await page.addInitScript(() => { localStorage.setItem('deployvera:panel-tour:v3', 'done'); localStorage.setItem('deployvera_measurement_consent', 'rejected'); });
  await page.route((u: URL) => u.pathname.startsWith('/api/'), async (r: any) => {
    const req = r.request();
    const path = new URL(req.url()).pathname;
    if (path.endsWith('/refresh-token')) return r.fulfill({ json: { user, token: 'fixture-token', expiresInSeconds: 3600 } });
    if (path.endsWith('/me')) return r.fulfill({ json: { user } });
    const patch = path.match(/\/services\/([^/]+)$/);
    if (patch && req.method() === 'PATCH') {
      const body = req.postDataJSON();
      state.patches.push({ id: patch[1], body });
      state.services = state.services.map((s) => (s.id === patch[1] ? { ...s, label: body.label || null } : s));
      return r.fulfill({ json: { service: state.services.find((s) => s.id === patch[1]) } });
    }
    if (path.endsWith('/services')) return r.fulfill({ json: { services: state.services } });
    if (path.endsWith('/deployments')) return r.fulfill({ json: { deployments: [{ id: 'p1', name: 'Demo', service_id: 'abcdef1234', repo_url: 'https://github.com/x/y', branch: 'main', port: 3000, status: 'LIVE', exposure: 'PUBLIC', domain: 'https://demo.apps.deployvera.com', created_at: '2026-10-28' }] } });
    return r.fulfill({ json: { databases: [], quotaPerService: 3, connections: [], deployments: [], items: [], quota: { used: 0, limit: 3 }, settings: {} } });
  });
}

test('database form service options show label and plan', async ({ page, baseURL }) => {
  await setup(page, baseURL!, { services: [service('abcdef1234', 'Agency'), service('12345678ab', null)], patches: [] });
  await page.goto('/clientarea/databases?create=1');
  await expect(page.locator('select').first().locator('option')).toHaveText(['Agency — Konteyner Pro · DV-ABCDEF12', 'Konteyner Pro · DV-12345678']);
});

test('projects list: rename service inline', async ({ page, baseURL }) => {
  const state = { services: [service('abcdef1234', null)], patches: [] as any[] };
  await setup(page, baseURL!, state);
  await page.goto('/clientarea/deployments');
  await expect(page.getByRole('heading', { name: 'Konteyner Pro', level: 2 })).toBeVisible();
  await page.getByRole('button', { name: 'Hizmeti yeniden adlandır' }).click();
  const input = page.getByRole('textbox', { name: 'Hizmeti yeniden adlandır' });
  await input.fill('  Agency  ');
  await input.press('Enter');
  await expect(page.getByRole('heading', { name: 'Agency', level: 2 })).toBeVisible();
  expect(state.patches).toEqual([{ id: 'abcdef1234', body: { label: 'Agency' } }]);
  await page.getByRole('button', { name: 'Hizmeti yeniden adlandır' }).click();
  await input.fill('x');
  await input.press('Escape');
  await expect(page.getByRole('heading', { name: 'Agency', level: 2 })).toBeVisible();
  expect(state.patches).toHaveLength(1);
});
