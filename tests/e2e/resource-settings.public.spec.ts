import {expect,test} from '@playwright/test';
test.use({bypassCSP:true});
async function session(page:import('@playwright/test').Page,baseURL:string,role='user'){
 const user={id:'fixture-user',email:'fixture@example.invalid',name:'Fixture',surname:'User',role,status:'ACTIVE',email_verified:true};
 await page.context().addCookies([{name:'deployvera_user',value:encodeURIComponent(JSON.stringify(user)),url:baseURL}]);
 await page.addInitScript(()=>{localStorage.setItem('deployvera:panel-tour:v3','done');localStorage.setItem('deployvera_measurement_consent','rejected');sessionStorage.setItem('deployvera_admin_unlock',JSON.stringify({token:'fixture-unlock',expiresAt:Date.now()+1800000,updatedAt:Date.now()}));});
 return user;
}
async function confirmAdminReauth(page:import('@playwright/test').Page){
 await expect(page.getByRole('heading',{name:'Kimliğinizi doğrulayın'})).toBeVisible();
 await page.locator('input[type="password"]').fill('fixture-password');
 // The sixth digit completes the code and submits the dialog by itself.
 await page.getByLabel('Authenticator kodu 1').fill('123456');
}
test('project versions, port, static mode and commands can be saved and redeployed',async({page,baseURL})=>{
 await page.setViewportSize({width:390,height:844});
 const user=await session(page,baseURL!);let redeployed=false;
 const deployment={id:'fixture-app',service_id:'fixture-service',name:'Fixture app',repo_url:'https://github.com/example/app',branch:'main',port:3000,domain:'https://fixture.apps.deployvera.com',custom_domain:null,status:'LIVE',auto_deploy:false,service_status:'ACTIVE',service_is_trial:false,created_at:'2026-10-08'};
 let settings={buildPack:'nixpacks',port:3000,isStatic:false,publishDirectory:'/dist',nodeVersion:'auto',phpVersion:'auto',installCommand:'',buildCommand:'',startCommand:''};
 await page.route(/^https?:\/\/[^/]+\/api\//,async route=>{
  const path=new URL(route.request().url()).pathname;
  if(path.endsWith('/refresh-token'))return route.fulfill({json:{user,token:'fixture-token',expiresInSeconds:3600}});
  if(path.endsWith('/me'))return route.fulfill({json:{user}});
  if(path.endsWith('/build-settings')){if(route.request().method()==='PATCH'){const body=route.request().postDataJSON();settings={...body,port:body.isStatic?80:body.port};deployment.port=settings.port;}return route.fulfill({json:{settings}});}
  if(path.endsWith('/deploy')){redeployed=true;deployment.status='BUILDING';return route.fulfill({json:{deployment}});}
  if(path.endsWith('/fixture-app')||path.endsWith('/sync'))return route.fulfill({json:{deployment}});
  if(path.endsWith('/services'))return route.fulfill({json:{services:[]}});
  return route.fulfill({json:{builds:[],envs:[],events:[],logs:'',commits:[],options:[]}});
 });
 await page.goto('/clientarea/deployments/fixture-app#technical-settings');
 const card=page.locator('#build-settings');
 await expect(card.getByLabel('Node.js sürümü')).toBeVisible();
 await card.getByLabel('Node.js sürümü').selectOption('22');await card.getByLabel('Servis portu',{exact:true}).fill('4000');
 await card.getByText('İleri: kurulum, derleme ve başlatma komutları').click();
 await card.getByLabel('Başlatma komutu',{exact:true}).fill('npm run start');
 await card.getByRole('button',{name:'Kaydet',exact:true}).click();
 await expect(card.getByRole('status')).toHaveText('Ayarlar kaydedildi. Uygulanması için yeniden dağıtın.');
 expect(settings.port).toBe(4000);expect(settings.nodeVersion).toBe('22');expect(settings.startCommand).toBe('npm run start');expect(redeployed).toBe(false);
 await card.getByLabel('Statik frontend / SPA (Vite, React, Vue)').check();
 await expect(card.getByLabel('Servis portu',{exact:true})).toBeDisabled();await expect(card.getByLabel('Servis portu',{exact:true})).toHaveValue('80');
 await card.getByLabel('Yayın klasörü',{exact:true}).fill('/out');
 await card.getByRole('button',{name:'Kaydet ve yeniden dağıt'}).click();
 await expect(card.getByRole('status')).toHaveText('Ayarlar kaydedildi ve dağıtım başlatıldı.');
 expect(settings.isStatic).toBe(true);expect(settings.publishDirectory).toBe('/out');expect(redeployed).toBe(true);
 await expect(card.getByRole('button',{name:'Kaydet',exact:true})).toBeDisabled();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
test('admin can update a customer start command with action-bound reauth',async({page,baseURL})=>{
 const user=await session(page,baseURL!,'admin');
 const deployment={id:'fixture-app',service_id:'fixture-service',user_id:'fixture-user',user_email:'customer@example.invalid',name:'Customer app',repo_url:'https://github.com/example/app',branch:'main',port:3000,domain:'https://fixture.apps.deployvera.com',custom_domain:null,status:'LIVE',auto_deploy:false,last_deployed_at:null,last_error:null,created_at:'2026-10-08',plan_id:'container',service_label:'Container'};
 let settings={buildPack:'nixpacks',port:3000,isStatic:false,publishDirectory:'/dist',nodeVersion:'auto',phpVersion:'auto',installCommand:'',buildCommand:'',startCommand:''};
 let savedBody:Record<string,unknown>|null=null;const reauthBodies:Array<Record<string,unknown>>=[];
 await page.route(/^https?:\/\/[^/]+\/api\//,async route=>{
  const request=route.request(),path=new URL(request.url()).pathname;
  if(path.endsWith('/refresh-token'))return route.fulfill({json:{user,token:'fixture-token',expiresInSeconds:3600}});
  if(path.endsWith('/me'))return route.fulfill({json:{user}});
  if(path.endsWith('/admin/session'))return route.fulfill({json:{unlocked:true,mfaEnabled:true}});
  if(path.endsWith('/admin/reauth')){reauthBodies.push(request.postDataJSON());return route.fulfill({json:{token:`reauth-${reauthBodies.length}`,expiresInSeconds:300}});}
  if(path.endsWith('/build-settings')){
   if(request.method()==='PATCH'){savedBody=request.postDataJSON();settings={...settings,...savedBody};}
   return route.fulfill({json:{settings}});
  }
  if(path.endsWith('/builds'))return route.fulfill({json:{builds:[]}});
  if(path.endsWith('/admin/deployments/fixture-app'))return route.fulfill({json:{userId:'fixture-user',deployment,service:null,tickets:[]}});
  return route.fulfill({json:{}});
 });
 await page.goto('/tiramisu/deployments/fixture-app');
 const card=page.locator('#build-settings');
 await expect(card).toBeVisible();
 await card.getByText('İleri: kurulum, derleme ve başlatma komutları').click();
 await card.getByLabel('Başlatma komutu',{exact:true}).fill('npm run production');
 await card.getByRole('button',{name:'Kaydet',exact:true}).click();
 await confirmAdminReauth(page);
 await expect(card.getByRole('status')).toHaveText('Ayarlar kaydedildi. Uygulanması için yeniden dağıtın.');
 expect(savedBody).toMatchObject({startCommand:'npm run production',redeploy:false});
 expect(reauthBodies.at(-1)).toMatchObject({method:'PATCH',path:'/admin/deployments/fixture-app/build-settings'});
});
test('admin filters customer and project history with clear CPU units',async({page,baseURL})=>{
 await page.setViewportSize({width:390,height:844});const user=await session(page,baseURL!,'admin');const at=new Date().toISOString();const points=[{at,cpuPercent:10,memoryMb:200},{at,cpuPercent:20,memoryMb:300}];
 const report={range:'24h',intervalMinutes:20,latestAt:at,stale:false,systemName:'DeployVera',cpuCount:4,host:{at,cpuPercent:40,memoryMb:5000,totalMemoryMb:7936,swapUsedMb:1000,load:[5,9,8]},hostTimeline:points,
 customers:[{id:'fixture-user',email:'fixture@example.invalid',resourceCount:1,currentCpuPercent:20,currentMemoryMb:300,averageCpuPercent:15,averageMemoryMb:250,peakMemoryMb:300,timeline:points}],
 resources:[{resource_id:'fixture-app',resource_kind:'APPLICATION',user_id:'fixture-user',user_email:'fixture@example.invalid',service_id:'fixture-service',service_label:'Test service',name:'Test project',status:'LIVE',memory_limit_mb:2048,cpu_limit:'1',is_trial:true,is_complimentary:false,current:points[1],averageCpuPercent:15,averageMemoryMb:250,peakCpuPercent:20,peakMemoryMb:300,samples:2,timeline:points}],unmapped:[{name:'coolify',cpuPercent:5,memoryMb:250}]};
 await page.route(/^https?:\/\/[^/]+\/api\//,async route=>{
  const path=new URL(route.request().url()).pathname;
  if(path.endsWith('/refresh-token'))return route.fulfill({json:{user,token:'fixture-token',expiresInSeconds:3600}});
  if(path.endsWith('/me'))return route.fulfill({json:{user}});
  if(path.endsWith('/admin/session'))return route.fulfill({json:{unlocked:true,mfaEnabled:true}});
  if(path.endsWith('/resource-usage'))return route.fulfill({json:{report}});
  return route.fulfill({json:{user}});
 });
 await page.goto('/tiramisu/resource-usage');
 await expect(page.getByRole('heading',{name:'Kaynak kullanımı',exact:true})).toBeVisible();
 await page.getByLabel('Müşteri',{exact:true}).selectOption('fixture-user');await page.getByLabel('Proje / veritabanı',{exact:true}).selectOption('fixture-app');
 await expect(page.getByRole('heading',{name:'Test project',exact:true})).toBeVisible();
 await expect(page.getByRole('img',{name:'CPU (sunucunun yüzdesi) (%)'})).toBeVisible();
 await expect(page.getByText(/%25 yaklaşık 1 vCPU/)).toBeVisible();
 await page.getByText('Platform / eşleştirilemeyen containerlar (1)',{exact:true}).click();await expect(page.getByRole('group').getByText('coolify',{exact:true})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.screenshot({path:'/tmp/deployvera-resource-usage-mobile.png',fullPage:true});
});
