import { expect, test } from '@playwright/test';

test.use({bypassCSP:true});

const deployment = { id:'fixture-deployment',service_id:'fixture-service',name:'memo-web',repo_url:'https://github.com/example/app',branch:'main',port:8080,domain:null,custom_domain:null,status:'STOPPED',auto_deploy:false,created_at:'2026-12-24',last_deployed_at:null,last_error:'DEPLOYMENT_POLICY_BLOCKED:ABUSE_TUNNEL_CLIENT_DOWNLOAD',quarantined_at:'2026-12-24T05:26:31Z',service_status:'ACTIVE',service_is_trial:false,exposure:'PRIVATE' };

test('a quarantined deployment says why it stopped and offers a ticket instead of a dead Start button', async ({page,baseURL}) => {
  await page.setViewportSize({width:390,height:844});
  await page.addInitScript(() => { localStorage.setItem('deployvera_measurement_consent','rejected');localStorage.setItem('deployvera:panel-tour:v3','done'); });
  await page.context().addCookies([{name:'deployvera_user',value:encodeURIComponent(JSON.stringify({id:'fixture-user',email:'fixture@example.invalid',role:'user',name:'Test',surname:'User'})),url:baseURL!}]);
  await page.route(/^https?:\/\/[^/]+\/api\//, async route => {
    const path=new URL(route.request().url()).pathname;
    if(path.endsWith('/refresh-token')) return route.fulfill({json:{token:'fixture-token',expiresInSeconds:3600,user:{id:'fixture-user',email:'fixture@example.invalid',role:'user',name:'Test',surname:'User',status:'ACTIVE',email_verified:true}}});
    if(path.endsWith('/fixture-deployment') || path.endsWith('/sync')) return route.fulfill({json:{deployment}});
    if(path.endsWith('/services')) return route.fulfill({json:{services:[{id:'fixture-service',status:'ACTIVE',plan_kind:'CONTAINER',app_quota:3,label:'Fixture service'}]}});
    return route.fulfill({json:{user:{id:'fixture-user',role:'user'},deployments:[deployment],builds:[],envs:[],logs:'',commits:[],events:[],services:[],rollbackOptions:[]}});
  });
  await page.goto('/clientarea/deployments/fixture-deployment');
  const notice=page.locator('[data-block-notice]');
  await expect(notice).toContainText('Bu dağıtım karantinada');
  await expect(notice).toContainText('cloudflared');
  await expect(notice.getByRole('link',{name:'Destek talebi aç'})).toHaveAttribute('href',/deployment=fixture-deployment/);
  await expect(page.locator('.status-pill').first()).toHaveText('Karantinada');
  const start=page.getByRole('button',{name:'Başlat',exact:true}).first();
  await expect(start).toBeDisabled();
  await expect(start,'a disabled button must not look clickable').toHaveCSS('cursor','not-allowed');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.screenshot({path:'test-results/karantina-mobil.png'});
  await page.setViewportSize({width:1280,height:800});
  await page.screenshot({path:'test-results/karantina-genis.png'});
});
