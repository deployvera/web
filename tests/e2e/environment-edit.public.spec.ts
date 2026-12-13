import {test,expect} from '@playwright/test';
test.use({bypassCSP:true,reducedMotion:'reduce',viewport:{width:390,height:844}});
test('runtime diagnosis and editing a saved variable keep account reauthentication and scope',async({page,baseURL})=>{
 const user={id:'fixture-user',email:'fixture@example.invalid',name:'Fixture',role:'user',status:'ACTIVE',email_verified:true};
 const deployment={id:'fixture-edit',name:'Example',service_id:'service',repo_url:'https://github.com/example/project',branch:'main',port:3000,status:'FAILED',last_error:'runtime_crash_loop',exposure:'PUBLIC',auto_deploy:true,domain:'https://fixture.apps.deployvera.com',service_status:'ACTIVE',created_at:'2026-11-04'};
 let envs=[{uuid:'fixture-db-url',key:'DATABASE_URL',value:'postgresql://fixture:old@internal:5432/db',is_buildtime:false}],writes:any[]=[],reauths=0,applies=0;
 await page.context().addCookies([{name:'deployvera_user',value:encodeURIComponent(JSON.stringify(user)),url:baseURL!}]);await page.addInitScript(()=>{localStorage.setItem('deployvera:panel-tour:v3','done');localStorage.setItem('deployvera_measurement_consent','rejected')});
 await page.route(u=>u.pathname.startsWith('/api/'),async route=>{
  const req=route.request(),path=new URL(req.url()).pathname;
  if(path.endsWith('/refresh-token'))return route.fulfill({json:{user,token:'fixture-token',expiresInSeconds:3600}});
  if(path.endsWith('/me'))return route.fulfill({json:{user}});
  if(path.endsWith('/account/reauth')){reauths++;return route.fulfill({json:{token:'fixture-reauth',expiresInSeconds:300}})}
  if(path.endsWith('/runtime-diagnosis'))return route.fulfill({json:{diagnosis:{code:'database_credentials',confidence:'detected'}}});
  if(path.endsWith('/envs/apply')){applies++;return route.fulfill({json:{deployment:{...deployment,status:'QUEUED',last_error:null}}})}
  if(path.endsWith('/envs')){if(req.method()==='POST'){expect(req.headers()['x-account-reauth']).toBe('fixture-reauth');const body=req.postDataJSON();writes.push(body);envs=[{...envs[0],value:body.value}];return route.fulfill({json:{envs,applyMode:'RESTART'}})}return route.fulfill({json:{envs}})}
  if(path.endsWith('/fixture-edit')||path.endsWith('/fixture-edit/sync'))return route.fulfill({json:{deployment}});
  return route.fulfill({json:{deployments:[],services:[],commits:[],builds:[],domains:[],items:[],databases:[],options:[],quota:{used:0,limit:3},connections:[],invoices:[],tickets:[],settings:{}}});
 });
 await page.goto('/clientarea/deployments/fixture-edit#environment');
 await expect(page.getByText('Veritabanı kimlik bilgileri eksik veya geçersiz',{exact:true})).toBeVisible();
 const env=page.locator('#environment');await env.getByRole('button',{name:'Gizli değerleri doğrula ve göster'}).click();
 const authorize=async()=>{const dialog=page.getByRole('dialog');await dialog.locator('input[type=password]').fill('fixture-account-password');await dialog.getByRole('button',{name:'Doğrula ve devam et'}).click();await expect(dialog).toHaveCount(0)};
 await authorize();await env.getByRole('button',{name:'Düzenle DATABASE_URL',exact:true}).click();
 await expect(env.getByRole('textbox',{name:'Ad',exact:true})).toHaveAttribute('readonly','');
 await expect(env.getByRole('checkbox',{name:'Derlemede de kullan',exact:true})).not.toBeChecked();
 await env.getByRole('textbox',{name:'Değer',exact:true}).fill('postgresql://fixture:new@internal:5432/db');await env.getByRole('button',{name:'Değişikliği kaydet',exact:true}).click();
 await expect(page.getByRole('dialog')).toBeVisible();expect(writes).toHaveLength(0);await authorize();
 await expect.poll(()=>writes.length).toBe(1);expect(writes[0]).toMatchObject({key:'DATABASE_URL',value:'postgresql://fixture:new@internal:5432/db',buildTime:false});expect(reauths).toBe(2);
 await env.getByRole('button',{name:'Mevcut imajla uygula',exact:true}).click();await expect.poll(()=>applies).toBe(1);
});
