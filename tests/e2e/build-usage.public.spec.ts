import {test,expect} from '@playwright/test';
test.use({bypassCSP:true,reducedMotion:'reduce'});
test('active build measurements are separate from runtime and missing data is not zero',async({page,baseURL})=>{
 const user={id:'fixture-user',email:'fixture@example.invalid',name:'Fixture',role:'user',status:'ACTIVE',email_verified:true};
 const deployment={id:'fixture-build-project',name:'Preview',service_id:'fixture-service',service_status:'ACTIVE',status:'BUILDING',repo_url:'https://github.com/example/app',branch:'main',domain:'https://preview.apps.test',port:3000,build_pack:'dockerfile',coolify_resource_kind:'APPLICATION',exposure:'PUBLIC'};
 await page.clock.install();
 const at=new Date().toISOString();let current:{at:string;cpuVcpu:number;memoryMb:number}|null={at,cpuVcpu:.6,memoryMb:128};
 await page.context().addCookies([{name:'deployvera_user',value:encodeURIComponent(JSON.stringify(user)),url:baseURL!}]);await page.addInitScript(()=>{localStorage.setItem('deployvera:panel-tour:v3','done');localStorage.setItem('deployvera_measurement_consent','rejected')});
 await page.route(u=>u.pathname.startsWith('/api/'),r=>{
  const p=new URL(r.request().url()).pathname;
  if(p.endsWith('/refresh-token'))return r.fulfill({json:{user,token:'fixture',expiresInSeconds:3600}});
  if(p.endsWith('/me'))return r.fulfill({json:{user}});
  if(p.endsWith('/resource-usage'))return r.fulfill({json:{buildUsage:{scope:'BUILD_HELPER_ONLY',buildId:'fixture-build',status:'in_progress',sampledAt:at,current,peakMemoryMb:144,peakCpuVcpu:.7}}});
  if(p.endsWith('/builds'))return r.fulfill({json:{builds:[{id:'fixture-build',status:'in_progress',commit:'a'.repeat(40),startedAt:at,finishedAt:null,trigger:'MANUAL'}],hasMore:false}});
  if(p.endsWith('/preview-auth'))return r.fulfill({json:{previewAuth:{supported:true,configured:false,username:'preview',liveProtected:false}}});
  if(p.endsWith('/fixture-build-project')||p.endsWith('/fixture-build-project/sync'))return r.fulfill({json:{deployment}});
  return r.fulfill({json:{deployments:[deployment],services:[],commits:[],builds:[],domains:[],items:[],databases:[],quota:{used:0,limit:3},connections:[],invoices:[],tickets:[],settings:{}}});
 });
 await page.goto('/clientarea/deployments/fixture-build-project#tab=activity');const usage=page.getByRole('region',{name:'Derleme kaynak ölçümü'});await expect(usage).toBeVisible();await expect(usage).toContainText('0,6 vCPU');await expect(usage).toContainText('128 MB');await expect(usage).toContainText('144 MB');await expect(usage).toContainText('paylaşılan Docker derleme motorunun toplam tüketimini kapsamaz');
 current=null;await page.clock.fastForward(31000);await expect(usage).toContainText('Eksik ölçümler sıfır olarak gösterilmez.');await expect(usage.locator('dd').first()).toHaveText('—');
});
