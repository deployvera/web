import {test,expect,type Page} from '@playwright/test';
test.use({bypassCSP:true});
async function session(page:Page,baseURL:string,role='user'){
 const user={id:'fixture-user',email:'fixture@example.invalid',name:'Fixture',role,status:'ACTIVE',email_verified:true};
 await page.context().addCookies([{name:'deployvera_user',value:encodeURIComponent(JSON.stringify(user)),url:baseURL}]);
 await page.addInitScript(()=>{localStorage.setItem('deployvera:panel-tour:v3','done');localStorage.setItem('deployvera_measurement_consent','rejected');sessionStorage.setItem('deployvera_admin_unlock',JSON.stringify({token:'fixture-unlock',expiresAt:Date.now()+1800000,updatedAt:Date.now()}));});
 const native:string[]=[];page.on('dialog',async d=>{native.push(d.type());await d.dismiss();});return {user,native};
}
test('in-app prompts and notices retain invoice checks and admin reauthentication',async({page,baseURL})=>{
 const {user,native}=await session(page,baseURL!,'admin');await page.emulateMedia({colorScheme:'dark'});await page.setViewportSize({width:390,height:844});let mutations=0;
 const invoice={id:'invoice',number:'INV-FIXTURE',user_id:'customer',user_email:'customer@example.invalid',status:'UNPAID',currency:'TRY',subtotal:'100',tax_rate:'20',tax_amount:'20',total:'120',issued_at:'2026-10-01',due_at:'2026-11-01',paid_at:null,service_id:'service',description:'Fixture'};
 await page.route(u=>u.pathname.startsWith('/api/'),r=>{const req=r.request(),p=new URL(req.url()).pathname;
  if(p.endsWith('/refresh-token'))return r.fulfill({json:{user,token:'fixture-token',expiresInSeconds:3600}});
  if(p.endsWith('/me'))return r.fulfill({json:{user}});
  if(p.endsWith('/admin/session'))return r.fulfill({json:{unlocked:true,mfaEnabled:true}});
  if(p.includes('/measurement/'))return r.fulfill({status:204});
  if(req.method()!=='GET'){mutations++;return r.fulfill({json:{}});}
  return r.fulfill({json:{invoices:[invoice],deployments:[]}});
 });
 await page.goto('/tiramisu/invoices');const row=page.getByRole('article').filter({hasText:'INV-FIXTURE'});const approve=row.getByRole('button',{name:'Ödendi olarak işaretle',exact:true});
 await approve.click();let dialog=page.getByRole('dialog');await expect(dialog).toBeVisible();await dialog.getByRole('textbox').fill('WRONG');await dialog.getByRole('button',{name:'Devam et',exact:true}).click();
 await expect(dialog).toContainText(/INV-FIXTURE/);await expect(dialog.getByRole('textbox')).toHaveCount(0);await dialog.getByRole('button',{name:'Kapat',exact:true}).last().click();expect(mutations).toBe(0);
 await approve.click();await dialog.getByRole('textbox').fill('INV-FIXTURE');await dialog.getByRole('button',{name:'Devam et',exact:true}).click();await dialog.getByRole('textbox').fill('BANK-REFERENCE');await dialog.getByRole('button',{name:'Devam et',exact:true}).click();
 await expect(dialog.getByRole('button',{name:'Vazgeç',exact:true})).toBeFocused();await page.screenshot({path:'/tmp/deployvera-custom-confirm-mobile.png'});await dialog.getByRole('button',{name:'Onayla',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Kimliğinizi doğrulayın'})).toBeVisible();expect(mutations).toBe(0);expect(native).toEqual([]);
});
test('destructive service prompts require DELETE and keep the reauthentication step',async({page,baseURL})=>{
 const {user,native}=await session(page,baseURL!);let mutations=0;
 const service={id:'service',plan_id:'container-free',plan_kind:'CONTAINER',plan_name:{tr:'Fixture',en:'Fixture',de:'Fixture',fr:'Fixture',zh:'Fixture'},status:'CANCELLED',currency:'TRY',unit_price:'0',app_quota:1,cpu_limit:1,memory_mb:2048,disk_gb:10,created_at:'2026-10-01',is_trial:false};
 await page.route(u=>u.pathname.startsWith('/api/'),r=>{const req=r.request(),p=new URL(req.url()).pathname;
  if(p.endsWith('/refresh-token'))return r.fulfill({json:{user,token:'fixture-token',expiresInSeconds:3600}});if(p.endsWith('/me'))return r.fulfill({json:{user}});
  if(p.includes('/measurement/'))return r.fulfill({status:204});
  if(req.method()!=='GET'){mutations++;return r.fulfill({json:{}});}
  return r.fulfill({json:{service,deployments:[],databases:[],quota:{used:0,limit:1},connections:[],invoices:[]}});
 });
 await page.goto('/clientarea/services/service#tab=settings');const remove=page.getByRole('button',{name:/kaynakları.*sil/i});await remove.click();let dialog=page.getByRole('dialog');await dialog.getByRole('textbox').fill('NO');await dialog.getByRole('button',{name:'Devam et',exact:true}).click();await expect(dialog).toHaveCount(0);expect(mutations).toBe(0);
 await remove.click();await page.keyboard.press('Escape');await expect(dialog).toHaveCount(0);await expect(remove).toBeFocused();
 await remove.click();await dialog.getByRole('textbox').fill('DELETE');await dialog.getByRole('button',{name:'Devam et',exact:true}).click();await expect(page.getByRole('heading',{name:'Güvenlik değişikliğini doğrula'})).toBeVisible();expect(mutations).toBe(0);expect(native).toEqual([]);
});
test('queue separates running jobs, account waiting order and recent outcomes',async({page,baseURL})=>{
 const {user}=await session(page,baseURL!);let version=0,requests=0;
 const item=(id:string,status:string)=>({id,name:id,service_id:'service',repo_url:null,branch:'main',status,created_at:'2026-10-01',last_deployed_at:'2026-10-01',latest_build:null});
 const initial=[item('running','BUILDING'),item('waiting','QUEUED'),{...item('cancelled','LIVE'),latest_build:{id:'cancel',status:'cancelled-by-user',commit:'1234567',createdAt:'2026-10-28',finishedAt:'2026-10-28T10:00:00Z'}},{...item('failed','LIVE'),latest_build:{id:'failure',status:'failed',commit:'abcdef1',createdAt:'2026-10-28',finishedAt:'2026-10-28T10:05:00Z'}},...Array.from({length:9},(_,i)=>item('older-'+i,'LIVE'))];
 const completed=initial.map(d=>d.id==='running'||d.id==='waiting'?{...d,status:'LIVE'}:d);
 await page.route(u=>u.pathname.startsWith('/api/'),r=>{const p=new URL(r.request().url()).pathname;if(p.endsWith('/refresh-token'))return r.fulfill({json:{user,token:'fixture-token',expiresInSeconds:3600}});if(p.endsWith('/me'))return r.fulfill({json:{user}});if(p.endsWith('/deployments')){requests++;return r.fulfill({json:{deployments:version?completed:initial}});}return r.fulfill({json:{services:[],invoices:[],tickets:[]}});});
 await page.setViewportSize({width:1700,height:1000});await page.goto('/clientarea/deployments?eski=1');const queue=page.locator('[data-deployment-queue]');
 // Off the dashboard the card starts collapsed: title, summary and an active-build dot only.
 const toggle=queue.locator('button[aria-expanded]').first();
 await expect(toggle).toHaveAttribute('aria-expanded','false');await expect(toggle).toContainText('Dağıtım kuyruğu');
 await expect(queue.getByRole('status')).toContainText('1 çalışıyor · 1 bekliyor');await expect(queue.locator('[data-queue-active-dot]')).toHaveCount(1);
  await expect(queue.locator('[data-queue-position]')).toBeHidden();await expect(queue.getByRole('button',{name:/Sonuçlar/})).toBeHidden();
 await toggle.click();await expect(toggle).toHaveAttribute('aria-expanded','true');
 await expect(queue.getByRole('status')).toContainText('1 çalışıyor · 1 bekliyor');
 await expect(queue.locator('[data-queue-position="1"]')).toHaveCount(1);await expect(queue.getByRole('link').filter({hasText:'running'}).locator('[data-queue-position]')).toHaveCount(0);
 await queue.getByRole('button',{name:/Sonuçlar/}).click();await expect(queue.locator('[data-attempt-outcome="cancelled"]')).toBeVisible();await expect(queue.locator('[data-attempt-outcome="failed"]')).toBeVisible();await expect(queue).toContainText('Önceki sürüm yayında');await expect(queue.getByRole('link',{name:/Tüm dağıtımlar/})).toHaveAttribute('href','/clientarea/deployments');await expect(queue.getByRole('link',{name:/Tüm dağıtımlar/})).toBeInViewport();
 await page.screenshot({path:'/tmp/deployvera-veyra-queue.png'});
 await page.setViewportSize({width:390,height:580});
 await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 const initialScroll=await page.evaluate(()=>{window.scrollTo({top:180,behavior:'instant'});return window.scrollY;});
 expect(initialScroll).toBeGreaterThan(0);
 const openMenu=page.getByRole('button',{name:/menüyü aç/i});
 await openMenu.click();
 const drawer=page.locator('.workspace-drawer');
 await expect(drawer).toBeVisible();
 expect((await drawer.boundingBox())!.width).toBeLessThanOrEqual(366);
 const content=page.locator('main');
 const lockedTop=(await content.boundingBox())!.y;
 await drawer.hover({position:{x:110,y:270}});
 await page.mouse.wheel(0,450);
 await expect.poll(()=>drawer.evaluate(element=>element.scrollTop)).toBeGreaterThan(0);
 await page.mouse.move(365,300);
 await page.mouse.wheel(0,350);
 expect((await content.boundingBox())!.y).toBe(lockedTop);
 await page.keyboard.press('Escape');
 await expect(drawer).toHaveCount(0);
 await expect.poll(()=>page.evaluate(()=>window.scrollY)).toBe(initialScroll);
 await openMenu.click();
 await drawer.getByRole('link',{name:'Dağıtımlar',exact:true}).click();
 await expect(drawer).toHaveCount(0);
 version=1;const before=requests;await expect.poll(()=>requests,{timeout:12000}).toBeGreaterThan(before);await expect(queue.getByRole('status')).toContainText('Aktif derleme yok.');
});
