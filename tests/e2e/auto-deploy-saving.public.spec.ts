import {test,expect} from '@playwright/test';
test.use({bypassCSP:true,reducedMotion:'reduce',viewport:{width:390,height:844}});
test('automatic deployment setting shows verification and sends one write',async({page,baseURL})=>{
 const user={id:'fixture-user',email:'fixture@example.invalid',name:'Fixture',role:'user',status:'ACTIVE',email_verified:true};
 let deployment={id:'fixture-auto',name:'Example',service_id:'service',repo_url:'https://github.com/example/project',branch:'main',port:3000,status:'LIVE',exposure:'PUBLIC',auto_deploy:true,domain:'https://fixture.apps.deployvera.com',service_status:'ACTIVE',created_at:'2026-11-03'};
 let writes=0,finish!:()=>void;const gate=new Promise<void>(resolve=>{finish=resolve});
 await page.context().addCookies([{name:'deployvera_user',value:encodeURIComponent(JSON.stringify(user)),url:baseURL!}]);
 await page.addInitScript(()=>{localStorage.setItem('deployvera:panel-tour:v3','done');localStorage.setItem('deployvera_measurement_consent','rejected')});
 await page.route(u=>u.pathname.startsWith('/api/'),async route=>{
  const path=new URL(route.request().url()).pathname;
  if(path.endsWith('/refresh-token'))return route.fulfill({json:{user,token:'fixture-token',expiresInSeconds:3600}});
  if(path.endsWith('/me'))return route.fulfill({json:{user}});
  if(path.endsWith('/auto-deploy')){writes++;expect(route.request().postDataJSON()).toEqual({enabled:false});await gate;deployment={...deployment,auto_deploy:false};return route.fulfill({json:{deployment}})}
  if(path.endsWith('/fixture-auto')||path.endsWith('/fixture-auto/sync'))return route.fulfill({json:{deployment}});
  return route.fulfill({json:{deployments:[deployment],services:[],commits:[],builds:[],domains:[],items:[],databases:[],options:[],quota:{used:0,limit:3},connections:[],invoices:[],tickets:[],settings:{}}});
 });
 await page.goto('/clientarea/deployments/fixture-auto');
 const toggle=page.getByRole('checkbox',{name:'Otomatik dağıtım',exact:true});await expect(toggle).toBeChecked();await toggle.click();
 await expect(toggle).toBeDisabled();await expect(page.getByText('Ayar kaydediliyor ve doğrulanıyor…',{exact:true})).toBeVisible();expect(writes).toBe(1);
 finish();await expect(toggle).toBeEnabled();await expect(toggle).not.toBeChecked();await expect(page.getByText('Ayar kaydediliyor ve doğrulanıyor…',{exact:true})).toHaveCount(0);expect(writes).toBe(1);
});
