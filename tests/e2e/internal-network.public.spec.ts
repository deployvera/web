import { expect, test } from '@playwright/test';

test.use({bypassCSP:true});

const deployment = { id:'fixture-deployment',service_id:'fixture-service',name:'Internal API',repo_url:'https://github.com/example/app',branch:'main',port:3000,domain:'https://fixture.apps.deployvera.com',custom_domain:null,status:'LIVE',auto_deploy:false,created_at:'2026-10-08',last_deployed_at:null,last_error:null,service_status:'ACTIVE',service_is_trial:false,exposure:'PUBLIC',internal_endpoint:{host:'dv-fixture123',port:3000,address:'dv-fixture123:3000',scope:'SERVICE'} };

test('internal endpoint and access mode stay usable on a narrow panel', async ({page,baseURL}) => {
  await page.setViewportSize({width:390,height:844});
  await page.addInitScript(() => { Object.defineProperty(navigator, 'clipboard', {configurable:true,value:{writeText:async(value:string)=>{(window as any).__copiedInternal=value}}}); localStorage.setItem('deployvera_measurement_consent','rejected');localStorage.setItem('deployvera:panel-tour:v3','done'); });
  await page.context().addCookies([{name:'deployvera_user',value:encodeURIComponent(JSON.stringify({id:'fixture-user',email:'fixture@example.invalid',role:'user',name:'Test',surname:'User'})),url:baseURL!}]);
  let current={...deployment};
  await page.route(/^https?:\/\/[^/]+\/api\//, async route => {
    const path=new URL(route.request().url()).pathname;
    if(path.endsWith('/refresh-token')) return route.fulfill({json:{token:'fixture-token',expiresInSeconds:3600,user:{id:'fixture-user',email:'fixture@example.invalid',role:'user',name:'Test',surname:'User',status:'ACTIVE',email_verified:true}}});
    if(path.endsWith('/exposure')) { const body=route.request().postDataJSON();expect(body).toEqual({exposure:'PRIVATE'});current={...current,exposure:'PRIVATE'};return route.fulfill({json:{deployment:current}}); }
    if(path.endsWith('/fixture-deployment') || path.endsWith('/sync')) return route.fulfill({json:{deployment:current}});
    if(path.endsWith('/services')) return route.fulfill({json:{services:[{id:'fixture-service',status:'ACTIVE',plan_kind:'CONTAINER',app_quota:3,label:'Fixture service'}]}});
    return route.fulfill({json:{user:{id:'fixture-user',role:'user'},deployments:[current],builds:[],envs:[],logs:'',commits:[],events:[],services:[],rollbackOptions:[]}});
  });
  await page.goto('/clientarea/deployments/fixture-deployment#tab=access');
  await expect(page.getByText('http://dv-fixture123:3000',{exact:true})).toBeVisible();
  const endpointRow=page.getByText('http://dv-fixture123:3000',{exact:true}).locator('..');
  await endpointRow.getByRole('button',{name:'İç adresi kopyala',exact:true}).click();
  expect(await page.evaluate(()=>(window as any).__copiedInternal)).toBe('http://dv-fixture123:3000');
  await expect(page.getByRole('link',{name:'Projeye git'})).toBeVisible();
  await page.getByRole('button',{name:'Dış erişimi kapat',exact:true}).click();
  await expect(page.getByRole('button',{name:'İnternete aç',exact:true})).toBeVisible();
  await expect(page.getByRole('link',{name:'Projeye git'})).toHaveCount(0);
  await expect(page.getByText('Alan adı bağlamak için önce uygulamayı internete açın.')).toBeVisible();
  await expect(page.getByText('http://dv-fixture123:3000',{exact:true})).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
