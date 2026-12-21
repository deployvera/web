import {test,expect} from '@playwright/test';
test.use({bypassCSP:true,reducedMotion:'reduce'});
const at=new Date().toISOString();
const sample={at,cpuPercent:10,memoryMb:512};
const service={id:'service',label:'My service',plan_id:'container-free',plan_kind:'CONTAINER',plan_name:{tr:'Ücretsiz',en:'Free'},status:'ACTIVE',cpu_limit:'2',memory_mb:2048,disk_gb:10,app_quota:3,unit_price:'0',currency:'TRY',created_at:at};
const deployment={id:'project',name:'My project',service_id:'service',repo_url:'https://github.com/example/app',branch:'main',status:'LIVE',service_status:'ACTIVE',port:3000,created_at:at};
const report={range:'24h',intervalMinutes:20,latestAt:at,stale:false,cpuCount:4,services:[{id:'service',label:'My service',cpuLimit:2,memoryLimitMb:2048,status:'ACTIVE'}],resources:[{id:'project',serviceId:'service',name:'My project',kind:'APPLICATION',status:'LIVE',current:sample,timeline:[{...sample,at:new Date(Date.now()-3600_000).toISOString(),memoryMb:256},sample],averageMemoryMb:384,peakMemoryMb:512}]};
async function fixture(page:any,baseURL:string,missing=false){
 const user={id:'owner',email:'owner@example.invalid',name:'Fixture',surname:'User',role:'user',status:'ACTIVE',email_verified:true};
 await page.context().addCookies([{name:'deployvera_user',value:encodeURIComponent(JSON.stringify(user)),url:baseURL}]);await page.addInitScript(()=>{localStorage.setItem('deployvera_measurement_consent','rejected');localStorage.setItem('deployvera:panel-tour:v3','done');});
 const queries:string[]=[];
 await page.route((u:URL)=>u.pathname.startsWith('/api/'),(r:any)=>{const u=new URL(r.request().url()),p=u.pathname;
 if(p.endsWith('/resource-usage')){queries.push(u.searchParams.get('range')!);return r.fulfill(missing?{status:503,json:{code:'RESOURCE_MONITOR_UNAVAILABLE'}}:{json:{report:{...report,range:u.searchParams.get('range')}}});}
 return r.fulfill({json:p.endsWith('/refresh-token')?{user,token:'fixture',expiresInSeconds:3600}:p.endsWith('/me')?{user}:p.endsWith('/deployments/project')||p.endsWith('/sync')?{deployment}:p.endsWith('/services/service')?{service,deployments:[deployment]}:p.endsWith('/services')?{services:[service]}:p.endsWith('/deployments')?{deployments:[deployment]}:{services:[service],deployments:[deployment],invoices:[],tickets:[],items:[],databases:[],builds:[],envs:[],events:[],logs:'',commits:[],options:[],connections:[],quota:{}}});
 });return queries;
}
test('dashboard shows measured usage and filters history without remounting the page',async({page,baseURL})=>{
 const queries=await fixture(page,baseURL!);await page.goto('/clientarea');await page.locator('summary').filter({hasText:/^Kaynak kullanımı$/}).click();const card=page.getByTestId('resource-usage');await expect(card).toContainText('512');await expect(card).toContainText(/0[.,]4/);await expect(card.getByRole('meter')).toHaveCount(2);await card.locator('summary').filter({hasText:/Projelere göre kullanım/}).click();await expect(card.getByRole('link',{name:'My project'})).toBeVisible();
 await page.evaluate(()=>{(window as any).resourceCard=document.querySelector('[data-testid="resource-usage"]');});await card.locator('select').selectOption('1h');await expect.poll(()=>queries.at(-1)).toBe('1h');expect(await page.evaluate(()=>(window as any).resourceCard===document.querySelector('[data-testid="resource-usage"]'))).toBe(true);
 await page.setViewportSize({width:390,height:844});await card.scrollIntoViewIfNeeded();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await page.screenshot({path:'/tmp/deployvera-resource-mobile.png'});
});
test('project details show usage with an explicit shared-service limit',async({page,baseURL})=>{
 await fixture(page,baseURL!);await page.goto('/clientarea/deployments/project');const card=page.getByTestId('resource-usage');await expect(card).toContainText('512');await expect(card).toContainText('Paket limiti: 2 vCPU');await expect(card).toContainText('tüm uygulama ve veritabanları arasında paylaşılır');await expect(card.locator('svg[role="img"]')).toHaveCount(0);
 await page.setViewportSize({width:2560,height:1440});
 const content=(await page.getByTestId('clientarea-content').boundingBox())!;
 expect(content.width).toBe(1664);
 expect(content.x-256).toBeGreaterThanOrEqual(300);
 expect(2560-content.x-content.width).toBeGreaterThanOrEqual(300);
 expect((await page.locator('.dv-detail__main').boundingBox())!.width).toBeGreaterThan(600);
 const queue=page.locator('[data-deployment-queue]');
 const queueToggle=queue.getByRole('button',{name:'Dağıtım kuyruğu',exact:true});
 await expect(queueToggle).toHaveAttribute('aria-expanded','false');
 await queueToggle.click();
 await expect(queue.getByRole('button',{name:/^Sonuçlar/})).toBeVisible();
 await queueToggle.click();
 await page.setViewportSize({width:1440,height:1000});
 const overview=page.getByTestId('deployment-overview');
 const [summary,resource,main]=await page.evaluate(()=>['.dv-summary','[data-testid="deployment-resource-column"]','[data-testid="deployment-overview"]'].map(sel=>document.querySelector(sel)!.getBoundingClientRect().toJSON()));
 // 80rem altında (14" MacBook) özet kartı sekmelerin üstünde yatay bant olur; ana içerik altında başlar.
 expect(main!.y-(summary!.y+summary!.height)).toBeGreaterThanOrEqual(16);
 expect(resource!.x-(main!.x+main!.width)).toBeGreaterThanOrEqual(16);
 expect(Math.abs(resource!.y-main!.y)).toBeLessThan(2);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await card.locator('summary').filter({hasText:'Grafikleri göster'}).click();await expect(card.locator('svg[role="img"]')).toHaveCount(2);
 await card.locator('summary').filter({hasText:'Grafikleri gizle'}).click();await expect(card.locator('svg[role="img"]')).toHaveCount(0);
 for(const width of [390,320]){
  await page.setViewportSize({width,height:844});
  await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  const mobileOverview=(await overview.boundingBox())!,mobileResource=(await card.boundingBox())!;
  expect(mobileOverview.y+mobileOverview.height).toBeLessThan(mobileResource.y);
  expect((await page.locator('.dv-summary .nv-btn-primary').boundingBox())!.height).toBeGreaterThanOrEqual(44);
 }
});
test('missing telemetry is shown as unavailable instead of zero usage',async({page,baseURL})=>{
 await fixture(page,baseURL!,true);await page.goto('/clientarea');const card=page.getByTestId('resource-usage');await expect(card).toContainText('sıfır tüketim anlamına gelmez');await expect(card.getByRole('meter')).toHaveCount(0);await expect(card.locator('svg[role="img"]')).toHaveCount(0);
});
test('service details share the same resource view',async({page,baseURL})=>{
 await fixture(page,baseURL!);await page.goto('/clientarea/services/service#tab=usage');const card=page.getByTestId('resource-usage');await expect(card).toContainText('512');await expect(card).toContainText(/bu hizmetteki/i);expect((await card.boundingBox())!.width).toBeGreaterThan(500);await expect(card.locator('xpath=ancestor::dl')).toHaveCount(0);await expect(card.getByRole('meter')).toHaveCount(2);
});
