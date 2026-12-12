import { expect, test } from '@playwright/test';
test.use({ bypassCSP: true });

const user = { id: 'fixture-user', email: 'fixture@example.invalid', name: 'Fixture', surname: 'User', role: 'user', status: 'ACTIVE', email_verified: true };
async function session(page: import('@playwright/test').Page, baseURL: string) {
  await page.context().addCookies([{ name: 'deployvera_user', value: encodeURIComponent(JSON.stringify(user)), url: baseURL }]);
  await page.addInitScript(() => { localStorage.setItem('deployvera:panel-tour:v3', 'done'); localStorage.setItem('deployvera_measurement_consent', 'rejected'); });
}

test('new deployment sends the build directory, and the Dockerfile path only for the Dockerfile method', async ({ page, baseURL }) => {
  await session(page, baseURL!);
  const service = { id: 'fixture-service', plan_id: 'container-basic', plan_kind: 'CONTAINER', status: 'ACTIVE', plan_name: 'Starter', max_deployments: 3, app_quota: 3, deployment_count: 0 };
  const bodies: any[] = [];
  await page.route((u) => u.pathname.startsWith('/api/'), (r) => {
    const p = new URL(r.request().url()).pathname;
    if (p.endsWith('/refresh-token')) return r.fulfill({ json: { user, token: 'fixture', expiresInSeconds: 3600 } });
    if (p.endsWith('/me')) return r.fulfill({ json: { user } });
    if (p.endsWith('/gitea/status')) return r.fulfill({ json: { gitea: { connectorAllowed: false } } });
    if (p.endsWith('/services/fixture-service/deployments') && r.request().method() === 'POST') { bodies.push(r.request().postDataJSON()); return r.fulfill({ status: 503, json: { code: 'COOLIFY_UNAVAILABLE' } }); }
    return r.fulfill({ json: { services: [service], deployments: [], github: { configured: false, connected: false }, gitlab: { configured: false, connected: false }, items: [], sessions: [] } });
  });
  await page.goto('/clientarea/deployments/new');
  await page.locator('input[type=url]').fill('https://github.com/example/monorepo');
  await page.getByRole('button', { name: 'Devam et' }).click();
  await expect(page.getByTestId('step-heading')).toHaveText('Ayarlar');
  await page.getByText('Gelişmiş ayarlar', { exact: true }).click();
  await expect(page.getByLabel('Dockerfile yolu')).toHaveCount(0);
  await page.getByLabel('Derleme dizini').fill('services/web');
  await page.getByRole('button', { name: 'Devam et' }).click();
  await page.getByRole('button', { name: 'Dağıtımı oluştur' }).click();
  await expect.poll(() => bodies.length).toBe(1);
  expect(bodies[0].baseDirectory).toBe('services/web');
  expect(bodies[0].dockerfileLocation).toBeUndefined();

  await page.getByRole('button', { name: 'Geri', exact: true }).click();
  await page.getByRole('button', { name: 'Yöntemi değiştir' }).click();
  await page.getByRole('radio', { name: 'Dockerfile', exact: true }).check();
  await expect(page.getByLabel('Dockerfile yolu')).toBeVisible();
  await page.getByLabel('Dockerfile yolu').fill('docker/Dockerfile.prod');
  await page.getByRole('button', { name: 'Devam et' }).click();
  await page.getByRole('button', { name: 'Dağıtımı oluştur' }).click();
  await expect.poll(() => bodies.length).toBe(2);
  expect(bodies[1].baseDirectory).toBe('services/web');
  expect(bodies[1].dockerfileLocation).toBe('docker/Dockerfile.prod');
});

test('build settings show the stored location and save a new one', async ({ page, baseURL }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await session(page, baseURL!);
  const deployment = { id: 'fixture-app', service_id: 'fixture-service', name: 'Fixture app', repo_url: 'https://github.com/example/app', branch: 'main', port: 3000, domain: 'https://fixture.apps.deployvera.com', custom_domain: null, status: 'LIVE', auto_deploy: false, service_status: 'ACTIVE', service_is_trial: false, created_at: '2026-10-08' };
  let settings: any = { buildPack: 'dockerfile', port: 3000, isStatic: false, publishDirectory: '/dist', baseDirectory: '/', dockerfileLocation: '/Dockerfile', nodeVersion: 'auto', phpVersion: 'auto', pythonVersion: 'auto', installCommand: '', buildCommand: '', startCommand: '' };
  let patch: any = null;
  await page.route(/^https?:\/\/[^/]+\/api\//, async (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path.endsWith('/refresh-token')) return route.fulfill({ json: { user, token: 'fixture-token', expiresInSeconds: 3600 } });
    if (path.endsWith('/me')) return route.fulfill({ json: { user } });
    if (path.endsWith('/build-settings')) { if (route.request().method() === 'PATCH') { patch = route.request().postDataJSON(); settings = { ...settings, ...patch }; } return route.fulfill({ json: { settings } }); }
    if (path.endsWith('/fixture-app') || path.endsWith('/sync')) return route.fulfill({ json: { deployment } });
    if (path.endsWith('/services')) return route.fulfill({ json: { services: [] } });
    return route.fulfill({ json: { builds: [], envs: [], events: [], logs: '', commits: [], options: [] } });
  });
  await page.goto('/clientarea/deployments/fixture-app#technical-settings');
  const card = page.locator('#build-settings');
  await expect(card.getByLabel('Derleme dizini')).toHaveValue('/');
  await expect(card.getByLabel('Dockerfile yolu')).toHaveValue('/Dockerfile');
  await card.getByLabel('Derleme dizini').fill('services/api');
  await card.getByLabel('Dockerfile yolu').fill('docker/Dockerfile');
  await card.getByRole('button', { name: 'Kaydet', exact: true }).click();
  await expect(card.getByRole('status')).toContainText('Ayarlar kaydedildi');
  expect(patch.baseDirectory).toBe('services/api');
  expect(patch.dockerfileLocation).toBe('docker/Dockerfile');
});
