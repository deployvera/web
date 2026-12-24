import { test, expect } from '@playwright/test';
test.use({bypassCSP:true,reducedMotion:'reduce'});
for(const outcome of ['success','failure','timeout','rollback','reload'] as const) test(`service move: ${outcome}`,async({page,baseURL})=>{
 const user={id:'fixture-user',email:'move@example.invalid',name:'Fixture',role:'user',status:'ACTIVE',email_verified:true};
 let deployment:any={id:'fixture-project',name:'Move example',service_id:'source',repo_url:'https://github.com/example/project',branch:'main',port:3000,status:'LIVE',exposure:'PUBLIC',domain:'https://fixture.apps.deployvera.com',service_status:'ACTIVE',created_at:'2026-10-28'};
 let release!:()=>void;const gate=new Promise<void>(r=>release=r);let requests=0;
 if(outcome==='reload')deployment={...deployment,service_id:'target',status:'STARTING',resource_move_source_service_id:'source',resource_move_job_uuid:'job'};
 await page.clock.install();await page.context().addCookies([{name:'deployvera_user',value:encodeURIComponent(JSON.stringify(user)),url:baseURL!}]);await page.addInitScript(()=>{localStorage.setItem('deployvera:panel-tour:v3','done');localStorage.setItem('deployvera_measurement_consent','rejected')});
 await page.route(u=>u.pathname.startsWith('/api/'),async r=>{
  const path=new URL(r.request().url()).pathname;
  if(path.endsWith('/refresh-token'))return r.fulfill({json:{user,token:'fixture-token',expiresInSeconds:3600}});
  if(path.endsWith('/me'))return r.fulfill({json:{user}});
  if(path.endsWith('/services'))return r.fulfill({json:{services:['source','target'].map(id=>({id,label:id,plan_name:{tr:id},plan_kind:'CONTAINER',status:'ACTIVE',app_quota:3,deployment_count:0}))}});
  if(path.endsWith('/fixture-project/service')){requests++;await gate;
   if(outcome==='failure')return r.fulfill({status:400,json:{code:'TARGET_SERVICE_SHARING_REQUIRED',status:'Sharing required'}});
   deployment={...deployment,service_id:'target',status:'STARTING',resource_move_source_service_id:'source',resource_move_job_uuid:'job'};
   if(outcome==='timeout')return r.fulfill({status:504,json:{code:'GATEWAY_TIMEOUT',status:'Timeout'}});
   return r.fulfill({json:{deployment}});
  }
  if(path.endsWith('/fixture-project')||path.endsWith('/fixture-project/sync'))return r.fulfill({json:{deployment}});
  return r.fulfill({json:{deployments:[],services:[],commits:[],builds:[],domains:[],items:[],databases:[],quota:{used:0,limit:3},connections:[],invoices:[],tickets:[],settings:{}}});
 });
 await page.goto('/clientarea/deployments/fixture-project#tab=settings');
 if(outcome==='reload'){await page.getByRole('button',{name:'Hizmet taşımasını izle'}).click();await expect(page.getByRole('dialog').getByRole('status')).toContainText('Taşıma kabul edildi');expect(requests).toBe(0);return;}
 const move=page.getByRole('button',{name:'Hizmete taşı',exact:true});
 const select=page.locator('select').filter({has:page.locator('option[value="target"]')});await select.selectOption('target');await move.click();
 await page.getByRole('dialog').getByRole('button',{name:'Onayla',exact:true}).click();
 const dialog=page.getByRole('dialog');await expect(dialog.getByRole('status')).toContainText('kontrol ediliyor');
 await expect(dialog.locator('[aria-current=step]')).toContainText('Kontrol ve hazırlık');expect(requests).toBe(1);release();
 if(outcome==='failure'){await expect(dialog.getByRole('alert')).toContainText('Projeyi oluşturan hesabın');await expect(dialog.getByRole('status')).toContainText('tamamlanamadı');expect(requests).toBe(1);return;}
 await expect(dialog.getByRole('status')).toContainText('Taşıma kabul edildi');await expect(dialog.locator('[aria-current=step]')).toContainText('Canlı ortamı doğrulama');
 if(outcome==='rollback'){deployment={...deployment,resource_move_rolling_back:true};await page.clock.fastForward(6100);await expect(dialog.getByRole('status')).toContainText('güvenli dönüş');deployment={...deployment,service_id:'source',status:'LIVE',resource_move_source_service_id:null,resource_move_rolling_back:false,last_error:'resource_move_rolled_back'};await page.clock.fastForward(6100);await expect(dialog.getByRole('status')).toContainText('önceki hizmete dönüldü');}
 else{deployment={...deployment,status:'LIVE',resource_move_source_service_id:null};await page.clock.fastForward(6100);await expect(dialog.getByRole('status')).toContainText('Taşıma tamamlandı');}
 expect(requests).toBe(1);
});

test('moving a paid project to a free service says which features the free plan lacks and explains the refusal',async({page,baseURL})=>{
 const user={id:'fixture-user',email:'move@example.invalid',name:'Fixture',role:'user',status:'ACTIVE',email_verified:true};
 const deployment={id:'fixture-project',name:'Move example',service_id:'source',plan_id:'container-basic',repo_url:'https://github.com/example/project',branch:'main',port:3000,status:'LIVE',exposure:'PUBLIC',service_status:'ACTIVE',created_at:'2026-10-28'};
 await page.context().addCookies([{name:'deployvera_user',value:encodeURIComponent(JSON.stringify(user)),url:baseURL!}]);await page.addInitScript(()=>{localStorage.setItem('deployvera:panel-tour:v3','done');localStorage.setItem('deployvera_measurement_consent','rejected')});
 await page.route(u=>u.pathname.startsWith('/api/'),r=>{
  const path=new URL(r.request().url()).pathname;
  if(path.endsWith('/refresh-token'))return r.fulfill({json:{user,token:'fixture-token',expiresInSeconds:3600}});
  if(path.endsWith('/me'))return r.fulfill({json:{user}});
  if(path.endsWith('/services'))return r.fulfill({json:{services:[['source','container-basic'],['target','container-free']].map(([id,plan_id])=>({id,plan_id,label:id,plan_name:{tr:id},plan_kind:'CONTAINER',status:'ACTIVE',app_quota:3,deployment_count:0}))}});
  if(path.endsWith('/fixture-project/service'))return r.fulfill({status:409,json:{code:'MOVE_TO_FREE_PAID_FEATURES',status:'Paid features'}});
  if(path.endsWith('/fixture-project')||path.endsWith('/fixture-project/sync'))return r.fulfill({json:{deployment}});
  return r.fulfill({json:{deployments:[],services:[],commits:[],builds:[],domains:[],items:[],databases:[],quota:{used:0,limit:3},connections:[],invoices:[],tickets:[],settings:{}}});
 });
 await page.goto('/clientarea/deployments/fixture-project#tab=settings');
 const note=page.getByText('Ücretsiz pakette özel alan adı, otomatik dağıtım, proje şifresi, özel port ve WebSocket yok.');
 const select=page.locator('select').filter({has:page.locator('option[value="target"]')});await expect(select).toBeVisible();await expect(note).toHaveCount(0);
 await select.selectOption('target');await expect(note).toBeVisible();
 await page.getByRole('button',{name:'Hizmete taşı',exact:true}).click();await page.getByRole('dialog').getByRole('button',{name:'Onayla',exact:true}).click();
 await expect(page.getByRole('dialog').getByRole('alert')).toContainText('özel alan adını, proje şifresini ve özel portu kapatın');
});
