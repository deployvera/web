import {test,expect,type Page} from '@playwright/test';
import fs from 'node:fs';
const catalog=JSON.parse(fs.readFileSync(new URL('../fixtures/public-plans-legacy-free-founder.json',import.meta.url),'utf8'));
async function account(page:Page,baseURL:string){
 const user={id:'fixture',name:'Fixture',surname:'User',email:'fixture@example.invalid',role:'user',status:'ACTIVE',email_verified:true};
 await page.context().addCookies([{name:'deployvera_user',value:encodeURIComponent(JSON.stringify(user)),url:baseURL}]);
 await page.addInitScript(()=>{localStorage.setItem('deployvera:panel-tour:v3','done');localStorage.setItem('deployvera_measurement_consent','rejected');});return user;
}
test('catalog recommends Standard and free is never advertised as paid or discounted',async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('deployvera_measurement_consent','rejected'));
 await page.route('**/api/plans**',r=>r.fulfill({json:{...catalog,founderOffer:{remaining:10,discount_percent:'50'}}}));await page.goto('/docker');
 const standard=page.locator('article').filter({has:page.getByRole('heading',{name:'Konteyner Standart',exact:true})});await expect(standard.getByText('Önerilen',{exact:true})).toBeVisible();
 const eco=page.locator('article').filter({has:page.getByRole('heading',{name:'Konteyner Eko',exact:true})});await expect(eco.getByText('Önerilen',{exact:true})).toHaveCount(0);
 const free=page.locator('article').filter({has:page.getByRole('heading',{name:'Konteyner Ücretsiz',exact:true})});await expect(free).toContainText('Süre sınırı yok');await expect(free).not.toContainText('indirim');await expect(free).not.toContainText('Aylık faturalandırılır');await expect(free).not.toContainText('Standart paket fiyatı');
});
test('invoice action remains one line next to a long invoice description',async({page,baseURL})=>{
 const user=await account(page,baseURL!);const invoices=[{id:'due',number:'DV-2026-0009',description:'Konteyner Başlangıç: deneme süresi sona eriyor; aylık yenileme ve uzun hizmet açıklaması',status:'UNPAID',total:'154.80',currency:'TRY',issued_at:'2026-10-15',due_at:'2026-10-19'},{id:'closed',number:'DV-2026-0008',status:'CANCELLED',total:'77.40',currency:'TRY',issued_at:'2026-10-04',due_at:'2026-10-06'}];
 await page.route(u=>u.pathname.startsWith('/api/'),r=>{const p=new URL(r.request().url()).pathname;return r.fulfill({json:p.endsWith('/refresh-token')?{user,token:'fixture',expiresInSeconds:3600}:p.endsWith('/me')?{user}:{invoices,deployments:[],services:[],tickets:[]}});});
 await page.setViewportSize({width:1200,height:900});await page.goto('/clientarea/invoices');const button=page.getByRole('link',{name:'Ödemeyi tamamla',exact:true});await expect(button).toBeVisible();expect((await button.boundingBox())!.height).toBeLessThan(44);
 await page.setViewportSize({width:390,height:844});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
test('suspended services expose the protected delete confirmation',async({page,baseURL})=>{
 const user=await account(page,baseURL!);const service={id:'suspended',plan_id:'container-basic',plan_name:{tr:'Konteyner Eko',en:'Container Starter'},plan_kind:'CONTAINER',status:'SUSPENDED',billing_cycle:'MONTHLY',cpu_limit:1,memory_mb:2048,disk_gb:10,app_quota:1,unit_price:'199',currency:'TRY',created_at:'2026-10-01'};
 await page.route(u=>u.pathname.startsWith('/api/'),r=>{const p=new URL(r.request().url()).pathname;return r.fulfill({json:p.endsWith('/refresh-token')?{user,token:'fixture',expiresInSeconds:3600}:p.endsWith('/me')?{user}:p.endsWith('/services/suspended')?{service,deployments:[]}:{services:[service],deployments:[],databases:[],connections:[],quota:{used:0,limit:0},invoices:[],tickets:[]}});});
 await page.goto('/clientarea/services/suspended#tab=settings');await page.getByRole('button',{name:'Kaynakları kalıcı sil',exact:true}).click();await expect(page.getByRole('dialog')).toContainText('DELETE');
});
