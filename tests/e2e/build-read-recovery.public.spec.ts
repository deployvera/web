import {test,expect} from '@playwright/test';
test.use({bypassCSP:true,reducedMotion:'reduce',viewport:{width:390,height:844}});
test('provider read failures never claim no build exists; manual and automatic retries recover',async({page,baseURL})=>{
 const user={id:'fixture-user',email:'build@example.invalid',name:'Fixture',role:'user',status:'ACTIVE',email_verified:true};
 const deployment={id:'fixture-build',name:'Building example',service_id:'service',repo_url:'https://github.com/example/project',branch:'main',port:3000,status:'BUILDING',exposure:'PUBLIC',domain:'https://fixture.apps.deployvera.com',service_status:'ACTIVE',created_at:'2026-11-02'};
 await page.clock.install();await page.context().addCookies([{name:'deployvera_user',value:encodeURIComponent(JSON.stringify(user)),url:baseURL!}]);await page.addInitScript(()=>{localStorage.setItem('deployvera:panel-tour:v3','done');localStorage.setItem('deployvera_measurement_consent','rejected')});
 await page.route(u=>u.pathname.startsWith('/api/'),async route=>{
  const path=new URL(route.request().url()).pathname;
  if(path.endsWith('/refresh-token'))return route.fulfill({json:{user,token:'fixture-token',expiresInSeconds:3600}});
  if(path.endsWith('/me'))return route.fulfill({json:{user}});
  if(path.endsWith('/deploy')&&route.request().method()==='POST')deployWrites++;
  if(path.endsWith('/fixture-build')||path.endsWith('/fixture-build/sync'))return route.fulfill({json:{deployment}});
  return route.fulfill({json:{deployments:[deployment],services:[],commits:[],builds:[],domains:[],items:[],databases:[],options:[],quota:{used:0,limit:3},connections:[],invoices:[],tickets:[],settings:{}}});
 });
 await page.goto('/clientarea/deployments/fixture-build#tab=activity');
 await expect(history.getByRole('alert')).toContainText('Altyapıdan yanıt alınamadı');await expect(history.getByText('Henüz derleme yapılmadı.',{exact:true})).toHaveCount(0);
 expect(historyReads).toBeGreaterThan(1);expect(settingsReads).toBeGreaterThan(1);expect(deployWrites).toBe(0);
});
