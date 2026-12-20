import {test,expect} from '@playwright/test';
import fs from 'node:fs';
const catalog=JSON.parse(fs.readFileSync(new URL('../fixtures/public-plans-live.json',import.meta.url),'utf8'));
test.use({bypassCSP:true});
test('mobile hero prioritizes its action and footer disclosures keep legal links accessible',async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('deployvera_measurement_consent','rejected'));
 await page.route(u=>u.pathname.startsWith('/api/'),r=>r.fulfill({json:catalog}));
 await page.setViewportSize({width:390,height:844});await page.goto('/tr');
 const button=page.locator('.nova-actions').getByRole('link',{name:'Hemen başla'});
 await expect(button).toBeVisible();const bounds=await button.boundingBox();expect(bounds!.y+bounds!.height).toBeLessThan(800);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.screenshot({path:'/tmp/deployvera-airy-after-mobile.png'});
 const legal=page.locator('footer nav[aria-label="Sözleşmeler"]');await legal.scrollIntoViewIfNeeded();
 await expect(legal.locator('details')).not.toHaveAttribute('open','');
 await legal.locator('summary').focus();await page.keyboard.press('Enter');
 await expect(legal.getByRole('link',{name:'Kullanıcı Sözleşmesi',exact:true})).toBeVisible();
 await expect(page.locator('#newsletter-email')).toHaveAttribute('aria-describedby','newsletter-message newsletter-privacy');
 await page.setViewportSize({width:1440,height:1000});await expect(legal.locator('details')).toHaveAttribute('open','');
 await page.locator('footer').scrollIntoViewIfNeeded();await page.screenshot({path:'/tmp/deployvera-airy-after-footer.png'});
});
test('hero and footer follow automatic light and explicit dark themes',async({page})=>{
 await page.route(u=>u.pathname.startsWith('/api/'),r=>r.fulfill({json:catalog}));
 await page.emulateMedia({colorScheme:'light'});await page.goto('/tr');
 expect(await page.locator('main.nova').evaluate(el=>getComputedStyle(el).backgroundColor)).toBe('rgb(243, 244, 240)');
 expect(await page.locator('footer').evaluate(el=>getComputedStyle(el).getPropertyValue('--color-bg').trim())).toBe('#f3f4f0');
 await page.evaluate(()=>document.documentElement.dataset.theme='dark');
 expect(await page.locator('main.nova').evaluate(el=>getComputedStyle(el).backgroundColor)).toBe('rgb(6, 8, 11)');
 await page.setViewportSize({width:1440,height:1000});await expect(page.locator('.orbit-scene')).toBeVisible();
 await expect(page.locator('.nova-hero h1')).toBeVisible();await page.screenshot({path:'/tmp/deployvera-airy-after-desktop.png'});
});
test('trial context shares the priority region and secondary counts stay available',async({page,baseURL})=>{
 const user={id:'fixture',name:'Fixture',surname:'User',email:'fixture@example.invalid',role:'user',status:'ACTIVE',email_verified:true};
 await page.context().addCookies([{name:'deployvera_user',value:encodeURIComponent(JSON.stringify(user)),url:baseURL!}]);
 await page.addInitScript(()=>{localStorage.setItem('deployvera:panel-tour:v3','done');localStorage.setItem('deployvera_measurement_consent','rejected');});
 const services=[{id:'trial',plan_id:'container-standard',plan_name:'Standart',status:'SUSPENDED',is_trial:true,period_ends_at:'2026-10-01',cpu_limit:2,memory_mb:4096,disk_gb:10,app_quota:3,monthly_price:'0',currency:'TRY'}];
 await page.route(u=>u.pathname.startsWith('/api/'),r=>{const p=new URL(r.request().url()).pathname;return r.fulfill({json:p.endsWith('/refresh-token')?{user,token:'fixture',expiresInSeconds:3600}:p.endsWith('/me')?{user}:p.endsWith('/services')?{services}:p.endsWith('/invoices')?{invoices:[{id:'invoice',number:'INV-1',status:'UNPAID',total:'199',currency:'TRY'}]}:{deployments:[],tickets:[],items:[]}});});
 await page.goto('/clientarea?eski=1');const priority=page.getByTestId('dashboard-priority');
 await expect(priority).toContainText('Önceki deneme hizmetiniz sona erdi');await expect(priority.getByRole('link',{name:'Ödemeye git'})).toBeVisible();
 await expect(page.locator('.overview-metrics .panel-metric')).toHaveCount(3);
 await page.locator('details.calm-section > summary').first().click();const account=page.locator('.dashboard-account-summary');await account.locator('summary').click();await expect(account).toContainText('Ödenmemiş fatura');await expect(account.locator('dd').first()).toHaveText('1');
 await priority.getByRole('button',{name:'İşlemleri incele'}).click();await expect(page.locator('#dashboard-attention-items')).toContainText('INV-1');
 await page.screenshot({path:'/tmp/deployvera-airy-after-dashboard.png'});
});

test('landing no longer renders the Veyra introduction and never loads a 3D mesh',async({page})=>{
 const meshes:string[]=[];page.on('request',r=>{if(/\.glb(?:\?|$)/.test(r.url()))meshes.push(r.url());});
 await page.route(u=>u.pathname.startsWith('/api/'),r=>r.fulfill({json:catalog}));
 await page.goto('/tr?veyra=3d');
 await expect(page.locator('#veyra')).toHaveCount(0);await expect(page.locator('a[href="#veyra"]')).toHaveCount(0);
 await expect(page.getByRole('heading',{name:'Veyra ile tanış.',exact:true})).toHaveCount(0);
 await expect(page.locator('.orbit-scene')).toBeVisible();expect(meshes).toHaveLength(0);
});
