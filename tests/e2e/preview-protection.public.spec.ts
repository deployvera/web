import{test,expect}from '@playwright/test';
test.use({bypassCSP:true,reducedMotion:"reduce"});
test('preview password needs account reauthentication and stays pending until the live challenge is verified',async({page,baseURL})=>{
 await page.setViewportSize({width:390,height:844});
 const user={id:'fixture-user',email:'preview@example.invalid',name:'Fixture',role:'user',status:'ACTIVE',email_verified:true};
 const deployment={id:'fixture-preview',name:'Client preview',service_id:'fixture-service',repo_url:'https://github.com/example/preview',branch:'main',port:3000,status:'LIVE',exposure:'PUBLIC',domain:'https://fixture.apps.deployvera.com',service_status:'ACTIVE',created_at:'2026-10-28'};
 let configured=false,verified=false,submitted:any,reauth=false;
 await page.clock.install();await page.context().addCookies([{name:'deployvera_user',value:encodeURIComponent(JSON.stringify(user)),url:baseURL!}]);await page.addInitScript(()=>{localStorage.setItem('deployvera:panel-tour:v3','done');localStorage.setItem('deployvera_measurement_consent','rejected')});
 await page.route(u=>u.pathname.startsWith('/api/'),r=>{
  const path=new URL(r.request().url()).pathname;
  if(path.endsWith('/refresh-token'))return r.fulfill({json:{user,token:'fixture-token',expiresInSeconds:3600}});
  if(path.endsWith('/me'))return r.fulfill({json:{user}});
  if(path.endsWith('/account/reauth')){reauth=true;expect(r.request().postDataJSON().path).toBe('/deployments/fixture-preview/preview-auth');return r.fulfill({json:{token:'fixture-account-reauth',expiresInSeconds:300,mfaRequired:false}})}
  if(path.endsWith('/preview-auth')){
   if(r.request().method()==='PATCH'){expect(reauth).toBe(true);submitted=r.request().postDataJSON();configured=true;return r.fulfill({json:{previewAuth:{configured:true,applying:true}}})}
   return r.fulfill({json:{previewAuth:{supported:true,reason:null,configured,username:'client',liveProtected:verified}}});
  }
  if(path.endsWith('/fixture-preview')||path.endsWith('/fixture-preview/sync'))return r.fulfill({json:{deployment}});
  return r.fulfill({json:{deployments:[deployment],services:[],commits:[],builds:[],domains:[],items:[],databases:[],quota:{used:0,limit:3},connections:[],invoices:[],tickets:[],settings:{}}});
 });
 await page.goto('/clientarea/deployments/fixture-preview#tab=access');await expect(page.getByRole('region',{name:'Erişim ve güvenlik',exact:true})).toBeVisible();
 await expect(page.getByRole('tablist',{name:'Proje bölümleri'}).getByRole('tab')).toHaveCount(5);
 await expect(page.getByRole('tab',{name:'Alan adı ve erişim',exact:true})).toHaveAttribute('aria-selected','true');
 const card=page.locator('.panel-glass-card').filter({has:page.getByRole('heading',{name:'Projeye giriş şifresi',exact:true})});await card.scrollIntoViewIfNeeded();await expect(card.getByText('Şifre koruması kapalı',{exact:true})).toBeVisible();
 await expect(card.locator('input[name=previewPassword]')).toBeHidden();
 await card.getByText('Şifre ayarları',{exact:true}).click();
 await card.locator('input[name=previewUsername]').fill('client');await card.locator('input[name=previewPassword]').fill('Fixture-preview-password-123');await card.getByRole('button',{name:'Şifreyi kaydet ve uygula'}).click();expect(submitted).toBeUndefined();
 const dialog=page.getByRole('dialog');await expect(dialog).toBeVisible();await dialog.locator('input[type=password]').fill('Fixture-account-password-123');await dialog.getByRole('button',{name:'Doğrula ve devam et'}).click();
 await expect(card.getByText('Şifre uygulanıyor; henüz doğrulanmadı',{exact:true})).toBeVisible();expect(submitted).toMatchObject({enabled:true,username:'client',password:'Fixture-preview-password-123'});await expect(card.locator('input[name=previewPassword]')).toHaveValue('');
 verified=true;await page.clock.fastForward(31000);await expect(card.getByText('Şifre isteği doğrulandı',{exact:true})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

for(const on of [false,true])test(`free plan: ${on?'existing password and port can still be removed':'password and port cards are locked'}`,async({page,baseURL})=>{
 const user={id:'fixture-user',email:'preview@example.invalid',name:'Fixture',role:'user',status:'ACTIVE',email_verified:true};
 const deployment={id:'fixture-preview',name:'Client preview',service_id:'fixture-service',plan_id:'container-free',repo_url:'https://github.com/example/preview',branch:'main',port:3000,status:'LIVE',exposure:'PUBLIC',domain:'https://fixture.apps.deployvera.com',service_status:'ACTIVE',created_at:'2026-10-28'};
 await page.context().addCookies([{name:'deployvera_user',value:encodeURIComponent(JSON.stringify(user)),url:baseURL!}]);await page.addInitScript(()=>{localStorage.setItem('deployvera:panel-tour:v3','done');localStorage.setItem('deployvera_measurement_consent','rejected')});
 await page.route(u=>u.pathname.startsWith('/api/'),r=>{
  const path=new URL(r.request().url()).pathname;
  if(path.endsWith('/refresh-token'))return r.fulfill({json:{user,token:'fixture-token',expiresInSeconds:3600}});
  if(path.endsWith('/me'))return r.fulfill({json:{user}});
  if(path.endsWith('/preview-auth'))return r.fulfill({json:{previewAuth:{supported:true,reason:null,configured:on,username:'client',liveProtected:on}}});
  if(path.endsWith('/public-port'))return r.fulfill({json:{available:true,publicPort:on?{publicPort:30001,targetPort:3000,protocol:'TCP',address:'203.0.113.1:30001'}:null}});
  if(path.endsWith('/fixture-preview')||path.endsWith('/fixture-preview/sync'))return r.fulfill({json:{deployment}});
  return r.fulfill({json:{deployments:[deployment],services:[],commits:[],builds:[],domains:[],items:[],databases:[],quota:{used:0,limit:3},connections:[],invoices:[],tickets:[],settings:{}}});
 });
 await page.goto('/clientarea/deployments/fixture-preview#tab=access');
 const card=(name:string)=>page.locator('.panel-glass-card').filter({has:page.getByRole('heading',{name,exact:true})});
 const password=card('Projeye giriş şifresi'),port=card('Doğrudan port (gerçek IP)');
 await expect(password.locator('input')).toHaveCount(0);await expect(port.locator('input, select')).toHaveCount(0);
 await expect(password.getByRole('link',{name:"Studio'ya geç"})).toBeVisible();
 await expect(password.getByRole('button',{name:'Şifre korumasını kaldır'})).toHaveCount(on?1:0);
 await expect(port.getByRole('button',{name:'Port yuvasını bırak'})).toHaveCount(on?1:0);
 if(on){await expect(port.getByRole('button',{name:'Port yuvasını bırak'})).toBeEnabled();await password.getByRole('button',{name:'Şifre korumasını kaldır'}).click();await expect(page.getByRole('dialog')).toBeVisible()}
 else await expect(port.getByRole('link',{name:"Studio'ya geç"})).toBeVisible();
});
