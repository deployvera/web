import { expect, test } from '@playwright/test';
test.use({ bypassCSP: true });

const user = { id: 'fixture-user', email: 'fixture@example.invalid', name: 'Fixture', surname: 'User', role: 'user', status: 'ACTIVE', email_verified: true };
const deployment = { id: 'fixture-app', service_id: 'fixture-service', name: 'Fixture app', repo_url: 'https://github.com/example/app', branch: 'main', port: 3000, domain: 'https://fixture.apps.deployvera.com', custom_domain: null, status: 'LIVE', auto_deploy: false, service_status: 'ACTIVE', service_is_trial: false, created_at: '2026-10-08' };
const settings = { buildPack: 'railpack', port: 3000, isStatic: false, publishDirectory: '/dist', baseDirectory: '/', dockerfileLocation: '/Dockerfile', nodeVersion: 'auto', phpVersion: 'auto', pythonVersion: 'auto', installCommand: '', buildCommand: '', startCommand: '' };

async function open(page: import('@playwright/test').Page, baseURL: string, dependencyPatch: boolean) {
  await page.context().addCookies([{ name: 'deployvera_user', value: encodeURIComponent(JSON.stringify(user)), url: baseURL }]);
  await page.addInitScript(() => { localStorage.setItem('deployvera:panel-tour:v3', 'done'); localStorage.setItem('deployvera_measurement_consent', 'rejected'); });
  const state = { dependencyPatch, puts: [] as unknown[] };
  await page.route(/^https?:\/\/[^/]+\/api\//, async (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path.endsWith('/refresh-token')) return route.fulfill({ json: { user, token: 'fixture-token', expiresInSeconds: 3600 } });
    if (path.endsWith('/me')) return route.fulfill({ json: { user } });
    if (path.endsWith('/dependency-patch')) {
      const body = route.request().postDataJSON();
      state.puts.push(body); state.dependencyPatch = body.enabled;
      return route.fulfill({ json: { status: 'ok', dependencyPatch: body.enabled } });
    }
    if (path.endsWith('/build-settings')) return route.fulfill({ json: { settings: { ...settings, dependencyPatch: state.dependencyPatch } } });
    if (path.endsWith('/fixture-app') || path.endsWith('/sync')) return route.fulfill({ json: { deployment } });
    if (path.endsWith('/services')) return route.fulfill({ json: { services: [] } });
    return route.fulfill({ json: { builds: [], envs: [], events: [], logs: '', commits: [], options: [] } });
  });
  await page.goto('/clientarea/deployments/fixture-app#technical-settings');
  return state;
}

test('turning automatic security patches off sends enabled=false', async ({ page, baseURL }) => {
  const state = await open(page, baseURL!, true);
  const toggle = page.getByRole('switch', { name: /Otomatik güvenlik yamaları/ });
  await expect(toggle).toBeChecked();
  await toggle.click();
  await expect(page.locator('#dependency-patch').getByRole('status')).toContainText('Kaydedildi');
  await expect(toggle).not.toBeChecked();
  expect(state.puts).toEqual([{ enabled: false }]);
});

test('turning automatic security patches back on sends enabled=true', async ({ page, baseURL }) => {
  const state = await open(page, baseURL!, false);
  const toggle = page.getByRole('switch', { name: /Otomatik güvenlik yamaları/ });
  await expect(toggle).not.toBeChecked();
  await toggle.click();
  await expect(page.locator('#dependency-patch').getByRole('status')).toContainText('Kaydedildi');
  await expect(toggle).toBeChecked();
  expect(state.puts).toEqual([{ enabled: true }]);
});
