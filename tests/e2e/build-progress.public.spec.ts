import { test, expect, type Page } from '@playwright/test';

test.use({ bypassCSP: true, reducedMotion: 'reduce', viewport: { width: 1280, height: 900 } });

const PLAN = [
  'Starting deployment of example/app:main to localhost.',
  '╔═════════════ Nixpacks v1.30 ═════════════╗',
  '║ install    │ npm ci                      ║',
  '║ build      │ npm run build               ║',
  '║ start      │ npm start                   ║',
  '╚══════════════════════════════════════════╝',
  'RUN npm ci',
].join('\n');

const RUNNING_LOG = `${PLAN}\n#8 [stage-0 4/9] RUN --mount=type=cache,target=/root/.npm npm ci\n#8 3.1 added 412 packages, and audited 413 packages in 3s`;
const FAILED_LOG = `${RUNNING_LOG}\n#9 [stage-0 5/9] RUN npm run build\n#9 4.2 > app@1.0.0 build\n#9 6.0 src/main.ts(12,5): error TS2322: Type 'string' is not assignable to type 'number'.\n#9 ERROR: process did not complete successfully: exit code: 2`;
const FINISHED_LOG = `${FAILED_LOG}\nNew container is healthy.\nRolling update completed.`;

export async function openBuildLog(page: Page, baseURL: string, build: Record<string, unknown>) {
  const user = { id: 'fixture-user', email: 'build@example.invalid', name: 'Fixture', role: 'user', status: 'ACTIVE', email_verified: true };
  const deployment = { id: 'fixture-build', name: 'Building example', service_id: 'service', repo_url: 'https://github.com/example/project', branch: 'main', port: 3000, status: 'BUILDING', exposure: 'PUBLIC', domain: 'https://fixture.apps.deployvera.com', service_status: 'ACTIVE', created_at: '2026-11-02' };
  const summary = { id: 'fixture-job', commit: '123abcd', startedAt: '2026-11-02T12:00:00Z', finishedAt: null, durationSeconds: null, trigger: 'MANUAL', failureDiagnosis: null, ...build, log: undefined };
  await page.context().addCookies([{ name: 'deployvera_user', value: encodeURIComponent(JSON.stringify(user)), url: baseURL }]);
  await page.addInitScript(() => { localStorage.setItem('deployvera:panel-tour:v3', 'done'); localStorage.setItem('deployvera_measurement_consent', 'rejected'); });
  await page.route((u) => u.pathname.startsWith('/api/'), async (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path.endsWith('/refresh-token')) return route.fulfill({ json: { user, token: 'fixture-token', expiresInSeconds: 3600 } });
    if (path.endsWith('/me')) return route.fulfill({ json: { user } });
    if (path.endsWith('/account/reauth')) {
      expect(route.request().postDataJSON()).toMatchObject({ password: 'fixture-password' });
      return route.fulfill({ json: { token: 'fixture-reauth', expiresInSeconds: 300, mfaRequired: false } });
    }
    if (path.endsWith('/builds/fixture-job')) return route.fulfill({ json: { build } });
    if (path.endsWith('/builds')) return route.fulfill({ json: { builds: [summary] } });
    if (path.endsWith('/build-settings')) return route.fulfill({ json: { settings: { buildPack: 'nixpacks', port: 3000, baseDirectory: '/', staticDirectory: '/dist', nodeVersion: '22', phpVersion: 'auto', pythonVersion: 'auto', installCommand: 'npm ci', buildCommand: 'npm run build', startCommand: 'npm start' } } });
    if (path.endsWith('/fixture-build') || path.endsWith('/fixture-build/sync')) return route.fulfill({ json: { deployment } });
    return route.fulfill({ json: { deployments: [deployment], services: [], commits: [], builds: [], domains: [], items: [], databases: [], options: [], quota: { used: 0, limit: 3 }, connections: [], invoices: [], tickets: [], settings: {} } });
  });
  await page.goto('/clientarea/deployments/fixture-build#tab=activity');
  const history = page.locator('.panel-glass-card').filter({ has: page.getByRole('heading', { name: 'Derlemeler', exact: true }) });
  const row = history.getByRole('button', { name: /123abcd/ }).first();
  await row.click();
  await page.getByLabel(/Parola|Mevcut/).first().fill('fixture-password');
  await page.getByRole('button', { name: 'Doğrula ve devam et' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  if ((await row.getAttribute('aria-expanded')) !== 'true') await row.click();
  return page.getByRole('region', { name: 'Derleme adımları' });
}

test('running build shows the dependency step as active', async ({ page, baseURL }) => {
  const steps = await openBuildLog(page, baseURL!, { id: 'fixture-job', status: 'in_progress', commit: '123abcd', startedAt: '2026-11-02T12:00:00Z', finishedAt: null, durationSeconds: null, trigger: 'MANUAL', log: RUNNING_LOG, failureDiagnosis: null });
  await expect(steps.getByRole('status')).toHaveText('Bağımlılıklar yükleniyor');
  await expect(steps).toContainText('Adım 2/7');
  await expect(steps.locator('li[aria-current="step"]')).toContainText('Paketler');
});

test('failed build names the step it stopped at and gives a hint', async ({ page, baseURL }) => {
  const steps = await openBuildLog(page, baseURL!, { id: 'fixture-job', status: 'failed', commit: '123abcd', startedAt: '2026-11-02T12:00:00Z', finishedAt: '2026-11-02T12:01:00Z', durationSeconds: 60, trigger: 'MANUAL', log: FAILED_LOG, failureDiagnosis: { code: 'compile', confidence: 'detected' } });
  await expect(steps).toContainText('Uygulama derlenemedi');
  await expect(steps.getByText('Logdaki ilk hatayı inceleyin.')).toBeVisible();
  await expect(steps.locator('li[aria-current="step"] .bp-fill')).toHaveAttribute('data-tone', 'danger');
  await expect(steps.locator('li[aria-current="step"]')).toContainText('Derleme');
});

test('finished build shows Yayında without a step counter', async ({ page, baseURL }) => {
  const steps = await openBuildLog(page, baseURL!, { id: 'fixture-job', status: 'finished', commit: '123abcd', startedAt: '2026-11-02T12:00:00Z', finishedAt: '2026-11-02T12:01:00Z', durationSeconds: 60, trigger: 'MANUAL', log: FINISHED_LOG, failureDiagnosis: null });
  await expect(steps.getByText('Yayında', { exact: true }).first()).toBeVisible();
  await expect(steps).not.toContainText('Adım');
});
