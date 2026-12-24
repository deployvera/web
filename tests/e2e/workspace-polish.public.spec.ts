import {test,expect} from '@playwright/test';
import fs from 'node:fs';
test.use({bypassCSP:true});
async function login(page:any,baseURL:string,role='user'){
 const user={id:'fixture-user',email:'owner@example.invalid',name:'Fixture',surname:'User',role,status:'ACTIVE',email_verified:true};
 await page.context().addCookies([{name:'deployvera_user',value:encodeURIComponent(JSON.stringify(user)),url:baseURL}]);
 await page.addInitScript(()=>{localStorage.setItem('deployvera:panel-tour:v3','done');localStorage.setItem('deployvera_measurement_consent','rejected');sessionStorage.setItem('deployvera_admin_unlock',JSON.stringify({token:'fixture-unlock',expiresAt:Date.now()+1800000,updatedAt:Date.now()}));});
 return user;
}
test('cancelled attempts stay cancelled while the previous version stays live',async({page,baseURL})=>{
 const user=await login(page,baseURL!);
 const deployments=[{id:'cancelled',name:'Cancelled app',service_id:'fixture-service',repo_url:null,branch:'main',status:'LIVE',created_at:'2026-10-01',last_deployed_at:'2026-10-01',latest_build:{id:'attempt',status:'cancelled-by-user',createdAt:'2026-10-28',finishedAt:'2026-10-28T10:00:00Z'}}];
 await page.route(u=>u.pathname.startsWith('/api/'),r=>{const p=new URL(r.request().url()).pathname;return r.fulfill({json:p.endsWith('/refresh-token')?{user,token:'fixture-token',expiresInSeconds:3600}:p.endsWith('/me')?{user}:p.endsWith('/deployments')?{deployments}:{services:[],tickets:[],invoices:[]}})});
 await page.setViewportSize({width:1700,height:1000});await page.goto('/clientarea/deployments');
 const queue=page.locator('[data-deployment-queue]');const toggle=queue.locator('button[aria-expanded]').first();await expect(toggle).toHaveAttribute('aria-expanded','false');await toggle.click();await expect(toggle).toHaveAttribute('aria-expanded','true');await expect(queue.locator('[data-attempt-outcome="cancelled"]')).toBeVisible();await expect(queue).toContainText('Önceki sürüm yayında');
 await page.screenshot({path:'/tmp/deployvera-cancelled-queue.png'});
});
test('audit groups customers and opens details only on request',async({page,baseURL})=>{
 const user=await login(page,baseURL!,'admin');let url='';
 const entries=[{id:'event',actor_id:'customer',actor_email:'customer@example.invalid',actor_role:'user',source:'USER',action:'DEPLOYMENT_CREATE',target_type:'deployment',target_id:'example-app',detail:{httpStatus:201,route:'/deployments'},success:true,ip:'127.0.0.1',user_agent:'Fixture browser',created_at:'2026-10-28T10:00:00Z'}];
 await page.route(u=>u.pathname.startsWith('/api/'),r=>{const p=new URL(r.request().url()).pathname;if(p.endsWith('/admin/audit'))url=r.request().url();return r.fulfill({json:p.endsWith('/refresh-token')?{user,token:'fixture-token',expiresInSeconds:3600}:p.endsWith('/me')?{user}:p.endsWith('/admin/session')?{unlocked:true,mfaEnabled:true}:p.endsWith('/admin/audit')?{entries}:{deployments:[]}})});
 await page.goto('/tiramisu/audit');await expect(page.getByRole('heading',{name:'customer@example.invalid'})).toBeVisible();expect(url).toContain('includeOwn=0');
 await expect(page.getByText('Fixture browser')).not.toBeVisible();await page.locator('.audit-timeline button').first().click();await expect(page.getByRole('dialog')).toBeVisible();await expect(page.getByRole('dialog')).toContainText('Fixture browser');await page.keyboard.press('Escape');await expect(page.getByRole('dialog')).not.toBeVisible();
 await page.screenshot({path:'/tmp/deployvera-audit-compact.png'});
});
test('founder offer shows both prices, and all favicons use the versioned brand identity',async({page})=>{
 const catalog=JSON.parse(fs.readFileSync(new URL('../fixtures/public-plans-legacy-free-founder.json',import.meta.url),'utf8'));catalog.founderOffer={total:10,claimed:1,remaining:9,discount_percent:'50'};
 await page.route(u=>u.pathname.startsWith('/api/'),r=>r.fulfill({json:catalog}));await page.goto('/tr');await page.locator('#plans').scrollIntoViewIfNeeded();await page.locator('#plans').getByRole('button',{name:'Aylık',exact:true}).click();
 await expect(page.locator('.nova-founder')).toContainText('50');await expect(page.locator('.nova-regular-price')).toHaveCount(3);await expect(page.locator('.nova-plans article').nth(1).locator('.nova-price')).toContainText('124,5');
 const links=await page.locator('link[rel~="icon"],link[rel="apple-touch-icon"]').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('href')));expect(links.length).toBeGreaterThan(2);expect(links.every(h=>h?.includes('/brand/identity/folio-'))).toBe(true);
});

test('build history pages on the server instead of growing an unbounded list',async({page,baseURL})=>{
 const user=await login(page,baseURL!);let skip=-1;
 const deployment={id:'history-app',name:'History app',service_id:'fixture-service',repo_url:'https://github.com/example/app',commit_deploy_supported:true,branch:'main',port:3000,status:'LIVE',service_status:'ACTIVE',created_at:'2026-10-01',last_deployed_at:'2026-10-28'};
 const builds=Array.from({length:25},(_,i)=>({id:`build-${i}`,status:'finished',commit:`abcdef${String(i).padStart(2,'0')}`,commitMessage:`history-${i}`,startedAt:'2026-10-01T10:00:00Z',finishedAt:'2026-10-01T10:01:00Z',durationSeconds:60,trigger:'MANUAL'}));
 builds[0].status='queued';
 await page.route(u=>u.pathname.startsWith('/api/'),r=>{const u=new URL(r.request().url()),p=u.pathname;
  if(p.endsWith('/repository-commits'))return r.fulfill({json:{commits:[{sha:'abcdef000000',shortSha:'abcdef0',message:'latest'}]}});
  if(p.endsWith('/commit-status'))return r.fulfill({json:{state:'behind',latest:'abcdef000000',deployed:'123456700000'}});
  if(p.endsWith('/builds')){skip=Number(u.searchParams.get('skip')??0);return r.fulfill({json:{builds:builds.slice(skip,skip+10)}})}
  return r.fulfill({json:p.endsWith('/refresh-token')?{user,token:'fixture-token',expiresInSeconds:3600}:p.endsWith('/me')?{user}:p.endsWith('/history-app')||p.endsWith('/sync')?{deployment}:{services:[],items:[],builds:[],envs:[],events:[],logs:'',commits:[],options:[]}});
 });
 await page.goto('/clientarea/deployments/history-app#tab=activity');await expect(page.getByText('Commit sırada; henüz yayına alınmadı.')).toBeVisible();await expect(page.getByText('history-0',{exact:false}).first()).toBeVisible();await page.getByRole('button',{name:'Daha eski derlemeler',exact:true}).click();await expect.poll(()=>skip).toBe(10);await expect(page.getByText('history-10',{exact:false}).first()).toBeVisible();await page.getByRole('button',{name:'Daha yeni',exact:true}).click();await expect.poll(()=>skip).toBe(0);
});

test('dashboard highlights the permanent free plan with the untinted mascot artwork and glass',async({page,baseURL})=>{
 const user=await login(page,baseURL!);await page.emulateMedia({colorScheme:'dark'});
 await page.route(u=>u.pathname.startsWith('/api/'),r=>{const p=new URL(r.request().url()).pathname;return r.fulfill({json:p.endsWith('/refresh-token')?{user,token:'fixture-token',expiresInSeconds:3600}:p.endsWith('/me')?{user}:{services:[],deployments:[],tickets:[],invoices:[],items:[]}})});
 await page.goto('/clientarea?eski=1');const card=page.getByTestId('permanent-free-notice');await expect(card).toContainText('Süre sınırı yok');await expect(card.getByRole('link')).toHaveAttribute('href','/clientarea/order?plan=container-free');
 await expect(page.locator('.vera-portrait')).toHaveCount(1);for(const portrait of await page.locator('.vera-portrait').all()){await expect(portrait).toBeVisible();expect(await portrait.evaluate(e=>getComputedStyle(e).filter)).toBe('none');}
 expect(await page.locator('.client-glass-shell').evaluate(e=>getComputedStyle(e,'::before').backgroundImage)).toBe('none');
 await page.screenshot({path:'/tmp/deployvera-client-glass-free.png'});
 await page.setViewportSize({width:390,height:844});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await expect(card.getByRole('link')).toBeVisible();
 await page.screenshot({path:'/tmp/deployvera-client-glass-free-mobile.png'});
});

test('dashboard integrates the queue with metrics and hides the free offer for paid customers', async ({ page, baseURL }, testInfo) => {
  const user = await login(page, baseURL!);
  const service = {
    id: 'paid-service', plan_id: 'container-standard', label: 'Paid service',
    plan_name: { tr: 'Standart', en: 'Standard' }, status: 'ACTIVE', app_quota: 6,
    unit_price: '349', currency: 'TRY', plan_kind: 'CONTAINER',
  };
  const deployment = {
    id: 'latest-build', name: 'a-long-application-name-for-a-narrow-dashboard',
    branch: 'main', service_id: service.id, status: 'LIVE',
  };
  let buildStatus = 'LIVE';
  let deploymentsUnavailable = false;
  let releaseFirstLoad: () => void = () => {};
  const firstLoad = new Promise<void>(resolve => { releaseFirstLoad = resolve; });
  await page.route(u => u.pathname.startsWith('/api/'), async route => {
    const path = new URL(route.request().url()).pathname;
    if (path.endsWith('/refresh-token')) return route.fulfill({ json: { user, token: 'fixture-token', expiresInSeconds: 3600 } });
    if (path.endsWith('/me')) return route.fulfill({ json: { user } });
    if (path.endsWith('/deployments')) {
      await firstLoad;
      if (deploymentsUnavailable) return route.fulfill({ status: 503, json: { code: 'COOLIFY_UNAVAILABLE' } });
      return route.fulfill({ json: { deployments: [{ ...deployment, status: buildStatus }] } });
    }
    return route.fulfill({ json: { services: [service], deployments: [], invoices: [], tickets: [], items: [] } });
  });
  await page.setViewportSize({ width: 1700, height: 1000 });
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
  await page.goto('/clientarea?eski=1');
  // The queue and metrics live in the collapsed "Tüm ayrıntılar" section while nothing needs attention.
  const openDetails = () => page.locator('details.calm-section:not([open]) > summary', { hasText: 'Tüm ayrıntılar' }).click({ timeout: 2000 }).catch(() => {});
  await openDetails();

  const queue = page.locator('[data-deployment-queue]');
  const toggle = queue.getByRole('button', { name: 'Dağıtım kuyruğu', exact: true });
  const metrics = page.locator('[data-tour="summary"]');
  try {
    await expect(queue.getByRole('status')).toHaveText('Durum alınıyor…');
    await expect(page.getByTestId('permanent-free-notice')).toHaveCount(0);
  } finally {
    releaseFirstLoad();
  }
  await expect(queue.getByRole('status')).toHaveText('Aktif derleme yok.');
  await expect(page.getByText(service.label, { exact: true })).toBeVisible();
  await expect(page.getByTestId('permanent-free-notice')).toHaveCount(0);
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  const queueBox = (await queue.boundingBox())!;
  const metricsBox = (await metrics.boundingBox())!;
  // The metrics are the queue card's lead slot: they sit inside the queue card, not above it.
  expect(await queue.locator('[data-tour="summary"]').count()).toBe(1);
  expect(metricsBox.x).toBeGreaterThanOrEqual(queueBox.x);
  expect(metricsBox.y).toBeGreaterThanOrEqual(queueBox.y);
  expect(metricsBox.x + metricsBox.width).toBeLessThanOrEqual(queueBox.x + queueBox.width + 1);
  expect(metricsBox.y + metricsBox.height).toBeLessThanOrEqual(queueBox.y + queueBox.height + 1);
  await page.screenshot({ path: testInfo.outputPath('dashboard-1700x1000.png') });

  await toggle.focus();
  await page.keyboard.press('Enter');
  await expect(queue.getByRole('button', { name: /Sonuçlar 1/ })).toBeVisible();
  await expect(queue.getByRole('link', { name: new RegExp(deployment.name) })).toHaveAttribute('href', '/clientarea/deployments/latest-build');
  const refresh = queue.getByRole('button', { name: 'Dağıtım kuyruğunu yenile' });
  deploymentsUnavailable = true;
  await refresh.click();
  await expect(queue.getByRole('status')).toHaveText('Durum görüntülenemiyor.');
  await expect(queue.getByRole('alert')).toBeVisible();
  await expect(page.getByText(service.label, { exact: true })).toBeVisible();

  deploymentsUnavailable = false;
  buildStatus = 'QUEUED';
  await page.reload();
  await openDetails();
  await expect(queue.getByRole('status')).toContainText('1 bekliyor');
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(queue.locator('[data-queue-position="1"]')).toBeVisible();

  await page.setViewportSize({ width: 390, height: 844 });
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  await expect(page.getByRole('link', { name: 'Paketini etkinleştir' })).toHaveAttribute('href', '/clientarea/services/paid-service');
  await page.screenshot({ path: testInfo.outputPath('dashboard-390x844.png') });

  await page.context().clearCookies();
  await page.goto('/clientarea');
  await expect(page).toHaveURL(/\/login\?next=/);
  await expect(queue).toHaveCount(0);
});

test('deployment filters retain search, mounted content and fetched data',async({page,baseURL})=>{
 const user=await login(page,baseURL!);let reads=0;
 const deployments=[{id:'filter-live',name:'Fixture live',service_id:'fixture-service',repo_url:null,branch:'main',status:'LIVE',created_at:'2026-10-01'},{id:'filter-building',name:'Fixture building',service_id:'fixture-service',repo_url:null,branch:'main',status:'BUILDING',created_at:'2026-10-01'}];
 await page.route(u=>u.pathname.startsWith('/api/'),r=>{const p=new URL(r.request().url()).pathname;if(p.endsWith('/refresh-token'))return r.fulfill({json:{user,token:'fixture-token',expiresInSeconds:3600}});if(p.endsWith('/me'))return r.fulfill({json:{user}});if(p.endsWith('/deployments')||p.endsWith('/services'))reads++;return r.fulfill({json:p.endsWith('/deployments')?{deployments}:{services:[],invoices:[],tickets:[]}});});
 await page.goto('/clientarea/deployments');const search=page.getByRole('searchbox');await search.fill('Fixture');
 await search.evaluate(el=>el.setAttribute('data-retained-input','true'));const before=reads;
 await page.locator('[data-tour="deployments-summary"] button').nth(1).click();await expect(page).toHaveURL(/status=live/);await expect(search).toHaveValue('Fixture');await expect(search).toHaveAttribute('data-retained-input','true');
 await expect(page.locator('main').getByRole('heading',{name:'Fixture live',exact:true})).toBeVisible();await expect(page.locator('main').getByRole('heading',{name:'Fixture building',exact:true})).toHaveCount(0);
 expect(reads).toBe(before);await page.goBack();await expect(page).not.toHaveURL(/status=/);await expect(search).toHaveValue('Fixture');expect(reads).toBe(before);
});

test('Git providers expose OAuth without requiring personal tokens',async({page,baseURL})=>{
 const user=await login(page,baseURL!);
 await page.route(u=>u.pathname.startsWith('/api/'),r=>{const p=new URL(r.request().url()).pathname;return r.fulfill({json:p.endsWith('/refresh-token')?{user,token:'fixture-token',expiresInSeconds:3600}:p.endsWith('/me')?{user}:p.endsWith('/github/status')?{github:{configured:true,connected:false}}:p.endsWith('/gitlab/status')?{gitlab:{configured:true,connected:false}}:p.endsWith('/gitea/status')?{gitea:{connectorAllowed:false,configured:false}}:{deployments:[],services:[],invoices:[],tickets:[]}});});
 await page.goto('/clientarea/settings/git-connections');await expect(page.getByRole('button',{name:'GitHub ile bağlan (OAuth)',exact:true})).toBeVisible();await expect(page.getByRole('button',{name:'GitLab ile bağlan (OAuth)',exact:true})).toBeVisible();await expect(page.getByText('Token veya geliştirici uygulaması oluşturmanız gerekmez.',{exact:false}).first()).toBeVisible();await expect(page.getByRole('heading',{name:'Gitea',exact:true})).toHaveCount(0);
});
