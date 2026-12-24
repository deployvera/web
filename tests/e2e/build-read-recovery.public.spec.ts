import {test,expect} from '@playwright/test';
test.use({bypassCSP:true,reducedMotion:'reduce',viewport:{width:390,height:844}});
test('provider read failures never claim no build exists; manual and automatic retries recover',async({page,baseURL})=>{
 const user={id:'fixture-user',email:'build@example.invalid',name:'Fixture',role:'user',status:'ACTIVE',email_verified:true};
 const deployment={id:'fixture-build',name:'Building example',service_id:'service',repo_url:'https://github.com/example/project',branch:'main',port:3000,status:'BUILDING',exposure:'PUBLIC',domain:'https://fixture.apps.deployvera.com',service_status:'ACTIVE',created_at:'2026-11-02'};
 let historyReads=0,settingsReads=0,deployWrites=0,historyFails=true,settingsFails=true;
 await page.clock.install();await page.context().addCookies([{name:'deployvera_user',value:encodeURIComponent(JSON.stringify(user)),url:baseURL!}]);await page.addInitScript(()=>{localStorage.setItem('deployvera:panel-tour:v3','done');localStorage.setItem('deployvera_measurement_consent','rejected')});
 await page.route(u=>u.pathname.startsWith('/api/'),async route=>{
  const path=new URL(route.request().url()).pathname;
  if(path.endsWith('/refresh-token'))return route.fulfill({json:{user,token:'fixture-token',expiresInSeconds:3600}});
  if(path.endsWith('/me'))return route.fulfill({json:{user}});
  if(path.endsWith('/deploy')&&route.request().method()==='POST')deployWrites++;
  if(path.endsWith('/builds')){historyReads++;if(historyFails)return route.fulfill({status:502,json:{code:'COOLIFY_UNAVAILABLE'}});return route.fulfill({json:{builds:[{id:'fixture-running-job',status:'in_progress',commit:'123abcd',startedAt:'2026-11-02T12:00:00Z',finishedAt:null,durationSeconds:null,trigger:'MANUAL'}]}});}
  if(path.endsWith('/build-settings')){settingsReads++;if(settingsFails)return route.fulfill({status:502,json:{code:'COOLIFY_UNAVAILABLE'}});return route.fulfill({json:{settings:{buildPack:'nixpacks',port:3000,baseDirectory:'/',staticDirectory:'/dist',nodeVersion:'22',phpVersion:'auto',pythonVersion:'auto',installCommand:'npm ci',buildCommand:'npm run build',startCommand:'npm start'}}});}
  if(path.endsWith('/fixture-build')||path.endsWith('/fixture-build/sync'))return route.fulfill({json:{deployment}});
  return route.fulfill({json:{deployments:[deployment],services:[],commits:[],builds:[],domains:[],items:[],databases:[],options:[],quota:{used:0,limit:3},connections:[],invoices:[],tickets:[],settings:{}}});
 });
 await page.goto('/clientarea/deployments/fixture-build#tab=activity');
 const history=page.getByTestId('deployment-activity');
 await expect(history.getByRole('alert')).toContainText('Altyapıdan yanıt alınamadı');await expect(history.getByText('Henüz derleme yapılmadı.',{exact:true})).toHaveCount(0);
 historyFails=false;await history.getByRole('button',{name:'Tekrar dene',exact:true}).click();await expect(history.getByText('123abcd',{exact:false})).toBeVisible();await expect(history.getByRole('alert')).toHaveCount(0);
 await page.getByRole('tab',{name:'Ayarlar'}).click();const settings=page.locator('#build-settings');await expect(settings.getByRole('alert')).toContainText('Altyapıdan yanıt alınamadı');await expect(settings).not.toContainText('yeni derleme kuyruğa alınmadı');
 settingsFails=false;await page.clock.fastForward(16000);await expect(settings.getByRole('alert')).toHaveCount(0);await expect(settings.locator('input').first()).toBeVisible();
 expect(historyReads).toBeGreaterThan(1);expect(settingsReads).toBeGreaterThan(1);expect(deployWrites).toBe(0);
});
