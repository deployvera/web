import{test,expect}from '@playwright/test';import fs from 'node:fs';
// the live catalogue shape (Studio and Agency, no free plan, no founder offer), one file per currency
const read=(name:string)=>JSON.parse(fs.readFileSync(new URL(`../fixtures/${name}`,import.meta.url),'utf8'));
const catalogs:Record<string,any>={TRY:read('public-plans-live.json'),USD:read('public-plans-live-usd.json'),EUR:read('public-plans-live-eur.json')};
test.use({bypassCSP:true});
test.beforeEach(async({page})=>{await page.addInitScript(()=>localStorage.setItem('deployvera_measurement_consent','rejected'));});
test('EUR stays selected from public pricing through registration and paid checkout',async({page,baseURL})=>{
 const user={id:'fixture-eur-user',email:'currency@example.invalid',name:'Fixture',surname:'User',role:'user',status:'ACTIVE',email_verified:true,country:'TR',city:'Istanbul',zip:'34000',has_phone:true,has_address:true,has_identity_record:true};
 let submitted:any;
 await page.route(u=>u.pathname.startsWith('/api/'),r=>{
  const u=new URL(r.request().url()),path=u.pathname;
  if(path.endsWith('/plans')){const currency=u.searchParams.get('currency')??'TRY';return r.fulfill({json:catalogs[currency]??catalogs.TRY})}
  if(path.endsWith('/refresh-token'))return r.fulfill({json:{user,token:'fixture-token',expiresInSeconds:3600}});
  if(path.endsWith('/me'))return r.fulfill({json:{user}});
  if(path.endsWith('/services')&&r.request().method()==='POST'){submitted=r.request().postDataJSON();return r.fulfill({json:{service:{id:'eur-service',currency:'EUR',status:'PENDING'},invoice:{id:'eur-invoice',number:'FIXTURE-EUR',total:'4.20',paid:false}}})}
  return r.fulfill({json:{services:[],deployments:[],claimed:false,items:[],tickets:[],invoices:[]}});
 });
 await page.goto('/tr');await page.locator('#plans').scrollIntoViewIfNeeded();await page.locator('#plans').getByRole('button',{name:'Aylık',exact:true}).click();const card=page.locator('.nova-plans article').filter({has:page.getByRole('heading',{name:'Studio',exact:true})});await expect(card.locator('.nova-price')).toContainText('₺790');await page.getByRole('combobox',{name:'Para birimi'}).selectOption('EUR');await expect(card.locator('.nova-price')).toContainText('€27');await card.getByRole('link').click();await expect(page).toHaveURL(/currency=EUR/);await expect(page.locator('input[value=container-basic]')).toBeChecked();
 await page.context().addCookies([{name:'deployvera_user',value:encodeURIComponent(JSON.stringify(user)),url:baseURL!}]);await page.addInitScript(()=>localStorage.setItem('deployvera:panel-tour:v3','done'));
 await page.goto('/clientarea/order?plan=container-standard&currency=EUR');const paid=page.locator('.panel-glass-card').filter({has:page.getByRole('heading',{name:'Agency',exact:true})});await paid.locator('input[name=acceptedTerms]').check();await paid.getByRole('button').click();await expect.poll(()=>submitted?.currency).toBe('EUR');expect(submitted.planId).toBe('container-standard');expect(submitted.legalAcceptance.accepted).toBe(true);await expect(page.getByText('€4,2',{exact:false}).first()).toBeVisible();
});
