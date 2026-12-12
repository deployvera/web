import { expect, test } from '@playwright/test';
test.use({ bypassCSP: true });

const user = { id: 'fixture-user', email: 'fixture@example.invalid', name: 'Fixture', surname: 'User', role: 'user', status: 'ACTIVE', email_verified: true };
const deployment = { id: 'fixture-app', service_id: 'fixture-service', name: 'Fixture app', repo_url: 'https://github.com/example/app', branch: 'main', port: 3000, domain: 'https://fixture.apps.deployvera.com', custom_domain: null, status: 'LIVE', auto_deploy: false, service_status: 'ACTIVE', service_is_trial: false, created_at: '2026-10-08' };
const base = { port: 3000, isStatic: false, publishDirectory: '/dist', baseDirectory: '/', dockerfileLocation: '/Dockerfile', nodeVersion: 'auto', phpVersion: 'auto', pythonVersion: 'auto', installCommand: '', buildCommand: '', startCommand: '' };

async function open(page: import('@playwright/test').Page, baseURL: string, initial: Record<string, unknown>) {
  await page.context().addCookies([{ name: 'deployvera_user', value: encodeURIComponent(JSON.stringify(user)), url: baseURL }]);
  await page.addInitScript(() => { localStorage.setItem('deployvera:panel-tour:v3', 'done'); localStorage.setItem('deployvera_measurement_consent', 'rejected'); });
  const state: { settings: Record<string, unknown>; patch: any } = { settings: { ...base, ...initial }, patch: null };
  await page.route(/^https?:\/\/[^/]+\/api\//, async (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path.endsWith('/refresh-token')) return route.fulfill({ json: { user, token: 'fixture-token', expiresInSeconds: 3600 } });
    if (path.endsWith('/me')) return route.fulfill({ json: { user } });
    if (path.endsWith('/build-settings')) {
      if (route.request().method() === 'PATCH') { state.patch = route.request().postDataJSON(); state.settings = { ...state.settings, ...state.patch }; }
      return route.fulfill({ json: { settings: state.settings } });
    }
    if (path.endsWith('/fixture-app') || path.endsWith('/sync')) return route.fulfill({ json: { deployment } });
    if (path.endsWith('/services')) return route.fulfill({ json: { services: [] } });
    return route.fulfill({ json: { builds: [], envs: [], events: [], logs: '', commits: [], options: [] } });
  });
  await page.goto('/clientarea/deployments/fixture-app#technical-settings');
  return state;
}

test('a Dockerfile build explains why static mode cannot be switched on', async ({ page, baseURL }) => {
  await open(page, baseURL!, { buildPack: 'dockerfile' });
  const card = page.locator('#build-settings');
  const toggle = card.getByRole('checkbox', { name: /Statik/i });
  await expect(toggle).toBeDisabled();
  await expect(card.getByRole('note')).toContainText('yalnız otomatik derlemede');
});

test('switching an automatic build to static resets the PHP version and saves', async ({ page, baseURL }) => {
  const state = await open(page, baseURL!, { buildPack: 'nixpacks', phpVersion: '8.3' });
  const card = page.locator('#build-settings');
  const toggle = card.getByRole('checkbox', { name: /Statik/i });
  await expect(toggle).toBeEnabled();
  await toggle.check();
  await expect(card.getByLabel('PHP')).toHaveValue('auto');
  await expect(card.getByLabel('PHP')).toBeDisabled();
  await card.getByRole('button', { name: 'Kaydet', exact: true }).click();
  await expect(card.getByRole('status')).toContainText('Ayarlar kaydedildi');
  expect(state.patch.isStatic).toBe(true);
  expect(state.patch.phpVersion).toBe('auto');
});
