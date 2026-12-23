import {test,expect} from '@playwright/test';import fs from 'node:fs';
const catalog=JSON.parse(fs.readFileSync(new URL('../fixtures/public-plans-legacy-free-founder.json',import.meta.url),'utf8'));
test.use({bypassCSP:true,reducedMotion:"reduce"});
test.beforeEach(async({page})=>{await page.addInitScript(()=>localStorage.setItem('deployvera_measurement_consent','rejected'))});
test('permanent free activation needs no billing profile and never posts a paid order',async({page,baseURL})=>{
 const user={id:'fixture-free-user',email:'free@example.invalid',name:'Free',surname:'User',role:'user',status:'ACTIVE',email_verified:true,country:'TR',has_phone:false,has_address:false,has_identity_record:false};
 await page.context().addCookies([{name:'deployvera_user',value:encodeURIComponent(JSON.stringify(user)),url:baseURL!}]);await page.addInitScript(()=>{localStorage.setItem('deployvera:panel-tour:v3','done');localStorage.setItem('deployvera_measurement_consent','rejected')});
 let activations=0,orders=0;const free={id:'free-service',plan_kind:'CONTAINER',plan_id:'container-free',plan_name:catalog.plans[0].name,label:null,status:'ACTIVE',unit_price:'0',currency:'TRY',billing_cycle:'MONTHLY',cpu_limit:1,memory_mb:2048,disk_gb:10,app_quota:1,is_trial:false,period_ends_at:null,started_at:'2026-10-28'};
 await page.route(u=>u.pathname.startsWith('/api/'),r=>{const path=new URL(r.request().url()).pathname;const method=r.request().method();
  if(path.endsWith('/refresh-token'))return r.fulfill({json:{user,token:'fixture-token',expiresInSeconds:3600}});
  if(path.endsWith('/me'))return r.fulfill({json:{user}});
  if(path.endsWith('/plans'))return r.fulfill({json:catalog});
  if(path.endsWith('/services/free')){expect(r.request().postDataJSON().legalAcceptance.accepted).toBe(true);activations++;return r.fulfill({json:{service:free}})}
  if(path.endsWith('/services')&&method==='POST'){orders++;return r.fulfill({status:500,json:{code:'UNEXPECTED_PAID_ORDER'}})}
  if(path.endsWith('/services')&&method==='GET')return r.fulfill({json:{services:activations?[free]:[]}});
  if(path.endsWith('/services/free-service'))return r.fulfill({json:{service:free,deployments:[]}});
  if(path.endsWith('/services/trial'))return r.fulfill({json:{claimed:false}});
  return r.fulfill({json:{services:[free],deployments:[],connections:[],databases:[],quota:{used:0,limit:3},invoices:[],tickets:[],items:[],commits:[],builds:[]}});
 });
 await page.goto('/clientarea/order?plan=container-free');
 const activate=page.getByRole('button',{name:'Ücretsiz etkinleştir',exact:true});await expect(activate).toBeDisabled();await page.locator('div[data-tour=order-plans] input[name=acceptedTerms]').first().check();await expect(activate).toBeEnabled();
 await expect(page.getByText('Süre sınırı yok. Kart ve fatura da yok.',{exact:true})).toBeVisible();await expect(page.getByText(/14 gün/)).toHaveCount(0);
 await activate.click();await expect(page).toHaveURL(/\/clientarea\/deployments\/new\?service=free-service$/);await expect(page.getByRole('button',{name:'Örnek uygulamayı kur'})).toBeVisible();expect(activations).toBe(1);expect(orders).toBe(0);
});
test('registration carries the permanent free selection without trial or discount claims',async({page})=>{await page.route(u=>u.pathname.startsWith('/api/'),r=>r.fulfill({json:catalog}));await page.goto('/register?plan=container-free');await expect(page.getByText(/Süre sınırı yok/).first()).toBeVisible();await expect(page.getByText(/Deneme sonrası devam/)).toHaveCount(0);});

test('registration requires separate unchecked agreement and privacy acknowledgements, with optional marketing',async({page})=>{
 const requests:Record<string,unknown>[]=[];
 await page.route(u=>u.pathname.startsWith('/api/'),r=>{
  if(new URL(r.request().url()).pathname.endsWith('/register')){requests.push(r.request().postDataJSON());return r.fulfill({json:{otpSentTo:'fixture@example.invalid',otpChannel:'email',otpExpiresInSeconds:300}})}
  return r.fulfill({json:catalog});
 });
 await page.goto('/register?plan=container-free');
 await expect(page.locator('input[type=radio][value=container-free]')).toBeChecked();await expect(page.locator('button[type=submit]')).toBeEnabled();
 await page.locator('input[name=fullName]').fill('Fixture Person');await page.locator('input[name=email]').fill('fixture@example.invalid');await page.locator('input[name=password]').fill('FixturePassword123!');
 await page.locator('button[type=submit]').click();await page.locator('select[name=source]').selectOption('prefer_not');await page.locator('button[type=submit]').click();
 const terms=page.locator('input[name=acceptedTerms]'),privacy=page.locator('input[name=privacyAcknowledged]'),marketing=page.locator('input[name=marketingConsent]');
 await expect(terms).not.toBeChecked();await expect(privacy).not.toBeChecked();await expect(marketing).not.toBeChecked();
 await page.locator('button[type=submit]').click();expect(requests).toHaveLength(0);await terms.check();await page.locator('button[type=submit]').click();expect(requests).toHaveLength(0);
 await privacy.check();await page.locator('button[type=submit]').click();await expect.poll(()=>requests.length).toBe(1);
 expect(requests[0].legalAcceptance).toMatchObject({accepted:true,privacyAcknowledged:true});expect(requests[0].marketingConsent).toBe(false);
});

for(const status of ['ACTIVE','SUSPENDED','CANCELLED','TERMINATED','SHARED'])test(`free plan ownership is explicit for ${status} services`,async({page,baseURL})=>{
 const user={id:'fixture-existing-free-user',email:'free@example.invalid',name:'Free',surname:'User',role:'user',status:'ACTIVE',email_verified:true,country:'TR'};
 const service={id:'existing-free-service',plan_id:'container-free',plan_name:catalog.plans[0].name,status:status==='SHARED'?'ACTIVE':status,shared_access:status==='SHARED',unit_price:'0',currency:'TRY',cpu_limit:1,memory_mb:2048,disk_gb:10,app_quota:1,is_trial:false,period_ends_at:null};
 let activations=0;
 await page.context().addCookies([{name:'deployvera_user',value:encodeURIComponent(JSON.stringify(user)),url:baseURL!}]);
 await page.addInitScript(()=>{localStorage.setItem('deployvera:panel-tour:v3','done');localStorage.setItem('deployvera_measurement_consent','rejected')});
 await page.route(u=>u.pathname.startsWith('/api/'),r=>{
  const path=new URL(r.request().url()).pathname;
  if(path.endsWith('/refresh-token'))return r.fulfill({json:{user,token:'fixture',expiresInSeconds:3600}});
  if(path.endsWith('/me'))return r.fulfill({json:{user}});
  if(path.endsWith('/plans'))return r.fulfill({json:catalog});
  if(path.endsWith('/services/free')){activations++;return r.fulfill({status:500,json:{code:'UNEXPECTED_ACTIVATION'}})}
  if(path.endsWith('/services/existing-free-service'))return r.fulfill({json:{service,deployments:[]}});
  if(path.endsWith('/services/trial'))return r.fulfill({json:{claimed:false}});
  return r.fulfill({json:{services:[service],deployments:[],connections:[],databases:[],quota:{used:0,limit:3},invoices:[],tickets:[],items:[],commits:[],builds:[]}});
 });
 await page.goto('/clientarea/order?plan=container-free');
 await expect(page.getByText('Hesap başına yalnızca 1 ücretsiz paket.',{exact:false})).toBeVisible();
 if(status==='TERMINATED'||status==='SHARED'){
  await expect(page.getByRole('button',{name:'Ücretsiz etkinleştir',exact:true})).toBeDisabled();
  await expect(page.getByRole('button',{name:'Ücretsiz paketini aç',exact:true})).toHaveCount(0);
 }else{
  const open=page.getByRole('button',{name:'Ücretsiz paketini aç',exact:true});await expect(open).toBeEnabled();
  const card=open.locator('..');await expect(card.locator('input[name=acceptedTerms]')).toHaveCount(0);
  await open.click();await expect(page).toHaveURL(/\/clientarea\/services\/existing-free-service$/);
 }
 expect(activations).toBe(0);
});
