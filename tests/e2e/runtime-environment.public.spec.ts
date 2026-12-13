import{test,expect}from'@playwright/test';
test.use({bypassCSP:true,reducedMotion:'reduce'});
test('runtime environment applies without a source deployment; build variables request rebuilding',async({page,baseURL})=>{
 const user={id:'fixture-user',email:'env@example.invalid',name:'Fixture',role:'user',status:'ACTIVE',email_verified:true};
 const deployment={id:'fixture-env',name:'Runtime example',service_id:'service',repo_url:'https://github.com/example/project',branch:'main',port:3000,status:'LIVE',exposure:'PUBLIC',domain:'https://fixture.apps.deployvera.com',service_status:'ACTIVE',created_at:'2026-11-02'};
 let runtimeApplies=0,builds=0;const writes:any[]=[];
 await page.context().addCookies([{name:'deployvera_user',value:encodeURIComponent(JSON.stringify(user)),url:baseURL!}]);await page.addInitScript(()=>{localStorage.setItem('deployvera:panel-tour:v3','done');localStorage.setItem('deployvera_measurement_consent','rejected')});
 await page.route(u=>u.pathname.startsWith('/api/'),r=>{const path=new URL(r.request().url()).pathname;
  if(path.endsWith('/refresh-token'))return r.fulfill({json:{user,token:'fixture-token',expiresInSeconds:3600}});
  if(path.endsWith('/me'))return r.fulfill({json:{user}});
  if(path.endsWith('/account/reauth'))return r.fulfill({json:{token:'fixture-reauth',expiresInSeconds:300}});
  if(path.endsWith('/envs/apply')){runtimeApplies++;return r.fulfill({json:{deployment:{...deployment,status:'QUEUED'}}})}
  if(path.endsWith('/deploy')&&r.request().method()==='POST'){builds++;return r.fulfill({json:{deployment:{...deployment,status:'QUEUED'}}})}
  if(path.endsWith('/envs')&&r.request().method()==='POST'){const body=r.request().postDataJSON();writes.push(body);return r.fulfill({json:{envs:[{uuid:'env',key:body.key,value:body.value,is_buildtime:body.buildTime}],applyMode:body.buildTime?'REBUILD':'RESTART'}})}
  if(path.endsWith('/fixture-env')||path.endsWith('/fixture-env/sync'))return r.fulfill({json:{deployment}});
  return r.fulfill({json:{deployments:[],services:[],commits:[],builds:[],domains:[],items:[],databases:[],options:[],envs:[],quota:{used:0,limit:3},connections:[],invoices:[],tickets:[],settings:{}}});
 });
 await page.goto('/clientarea/deployments/fixture-env#environment');const env=page.locator('#environment');
 const importArea=env.getByRole('textbox',{name:'.env dosyası yükle',exact:true,includeHidden:true});
 await expect(importArea).toBeHidden();
 await env.locator('summary').filter({hasText:'.env dosyası yükle'}).click();
 await importArea.fill('CACHE_TEST=value');
 await expect(env.getByRole('button',{name:'Hepsini kaydet',exact:true})).toBeEnabled();
 await importArea.clear();
 await env.locator('summary').filter({hasText:'.env dosyası yükle'}).click();
 for(const key of ['API_URL','NEXT_PUBLIC_API_URL']){
  await env.getByPlaceholder('Ad',{exact:true}).fill(key);await env.getByPlaceholder('Değer',{exact:true}).fill('http://fixture-internal:4000');
  const build=key.startsWith('NEXT_PUBLIC_');await expect(env.getByRole('checkbox',{name:'Derlemede de kullan',exact:true})).toBeChecked({checked:build});
  await env.getByRole('button',{name:'Değişken ekle',exact:true}).click();const dialog=page.getByRole('dialog');await dialog.locator('input[type=password]').fill('fixture-account-password');await dialog.getByRole('button',{name:'Doğrula ve devam et'}).click();
  await expect.poll(()=>writes.length).toBe(build?2:1);expect(writes.at(-1).buildTime).toBe(build);
  await env.getByRole('button',{name:build?'Derle ve uygula':'Mevcut imajla uygula',exact:true}).click();
 }
 expect(runtimeApplies).toBe(1);expect(builds).toBe(1);
});
