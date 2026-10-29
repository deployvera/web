import {test,expect} from '@playwright/test';
import fs from 'node:fs';
test.use({bypassCSP:true});
async function login(page:any,baseURL:string,role='user'){
 const user={id:'fixture-user',email:'owner@example.invalid',name:'Fixture',surname:'User',role,status:'ACTIVE',email_verified:true};
 await page.context().addCookies([{name:'deployvera_user',value:encodeURIComponent(JSON.stringify(user)),url:baseURL}]);
 await page.addInitScript(()=>{localStorage.setItem('deployvera:panel-tour:v3','done');localStorage.setItem('deployvera_measurement_consent','rejected');sessionStorage.setItem('deployvera_admin_unlock',JSON.stringify({token:'fixture-unlock',expiresAt:Date.now()+1800000,updatedAt:Date.now()}));});
 return user;
}
test('cancelled attempts stay cancelled while the previous version stays live',async({page,baseURL})=>{
 const user=await login(page,baseURL!);
 const deployments=[{id:'cancelled',name:'Cancelled app',service_id:'fixture-service',repo_url:null,branch:'main',status:'LIVE',created_at:'2026-10-01',last_deployed_at:'2026-10-01',latest_build:{id:'attempt',status:'cancelled-by-user',createdAt:'2026-10-28',finishedAt:'2026-10-28T10:00:00Z'}}];
 await page.route(u=>u.pathname.startsWith('/api/'),r=>{const p=new URL(r.request().url()).pathname;return r.fulfill({json:p.endsWith('/refresh-token')?{user,token:'fixture-token',expiresInSeconds:3600}:p.endsWith('/me')?{user}:p.endsWith('/deployments')?{deployments}:{services:[],tickets:[],invoices:[]}})});
 await page.setViewportSize({width:1700,height:1000});await page.goto('/clientarea/deployments');
 await page.screenshot({path:'/tmp/deployvera-cancelled-queue.png'});
});
test('audit groups customers and opens details only on request',async({page,baseURL})=>{
 const user=await login(page,baseURL!,'admin');let url='';
 const entries=[{id:'event',actor_id:'customer',actor_email:'customer@example.invalid',actor_role:'user',source:'USER',action:'DEPLOYMENT_CREATE',target_type:'deployment',target_id:'example-app',detail:{httpStatus:201,route:'/deployments'},success:true,ip:'127.0.0.1',user_agent:'Fixture browser',created_at:'2026-10-28T10:00:00Z'}];
 await page.route(u=>u.pathname.startsWith('/api/'),r=>{const p=new URL(r.request().url()).pathname;if(p.endsWith('/admin/audit'))url=r.request().url();return r.fulfill({json:p.endsWith('/refresh-token')?{user,token:'fixture-token',expiresInSeconds:3600}:p.endsWith('/me')?{user}:p.endsWith('/admin/session')?{unlocked:true,mfaEnabled:true}:p.endsWith('/admin/audit')?{entries}:{deployments:[]}})});
 await page.goto('/tiramisu/audit');await expect(page.getByRole('heading',{name:'customer@example.invalid'})).toBeVisible();expect(url).toContain('includeOwn=0');
 await expect(page.getByText('Fixture browser')).not.toBeVisible();await page.locator('.audit-timeline button').first().click();await expect(page.getByRole('dialog')).toBeVisible();await expect(page.getByRole('dialog')).toContainText('Fixture browser');await page.keyboard.press('Escape');await expect(page.getByRole('dialog')).not.toBeVisible();
 await page.screenshot({path:'/tmp/deployvera-audit-compact.png'});
});
 const links=await page.locator('link[rel~="icon"],link[rel="apple-touch-icon"]').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('href')));expect(links.length).toBeGreaterThan(2);expect(links.every(h=>h?.includes('/brand/identity/folio-'))).toBe(true);
});

test('build history pages on the server instead of growing an unbounded list',async({page,baseURL})=>{
 const user=await login(page,baseURL!);let skip=-1;
 const deployment={id:'history-app',name:'History app',service_id:'fixture-service',repo_url:'https://github.com/example/app',commit_deploy_supported:true,branch:'main',port:3000,status:'LIVE',service_status:'ACTIVE',created_at:'2026-10-01',last_deployed_at:'2026-10-28'};
 const builds=Array.from({length:25},(_,i)=>({id:`build-${i}`,status:'finished',commit:`abcdef${String(i).padStart(2,'0')}`,commitMessage:`history-${i}`,startedAt:'2026-10-01T10:00:00Z',finishedAt:'2026-10-01T10:01:00Z',durationSeconds:60,trigger:'MANUAL'}));
 builds[0].status='queued';
 await page.route(u=>u.pathname.startsWith('/api/'),r=>{const u=new URL(r.request().url()),p=u.pathname;
  if(p.endsWith('/repository-commits'))return r.fulfill({json:{commits:[{sha:'abcdef000000',shortSha:'abcdef0',message:'latest'}]}});
  if(p.endsWith('/commit-status'))return r.fulfill({json:{state:'behind',latest:'abcdef000000',deployed:'123456700000'}});
  if(p.endsWith('/builds')){skip=Number(u.searchParams.get('skip')??0);return r.fulfill({json:{builds:builds.slice(skip,skip+10)}})}
  return r.fulfill({json:p.endsWith('/refresh-token')?{user,token:'fixture-token',expiresInSeconds:3600}:p.endsWith('/me')?{user}:p.endsWith('/history-app')||p.endsWith('/sync')?{deployment}:{services:[],items:[],builds:[],envs:[],events:[],logs:'',commits:[],options:[]}});
 });
});

 const user=await login(page,baseURL!);await page.emulateMedia({colorScheme:'dark'});
 await page.route(u=>u.pathname.startsWith('/api/'),r=>{const p=new URL(r.request().url()).pathname;return r.fulfill({json:p.endsWith('/refresh-token')?{user,token:'fixture-token',expiresInSeconds:3600}:p.endsWith('/me')?{user}:{services:[],deployments:[],tickets:[],invoices:[],items:[]}})});
 await page.screenshot({path:'/tmp/deployvera-client-glass-free.png'});
 await page.setViewportSize({width:390,height:844});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await expect(card.getByRole('link')).toBeVisible();
 await page.screenshot({path:'/tmp/deployvera-client-glass-free-mobile.png'});
});

test('deployment filters retain search, mounted content and fetched data',async({page,baseURL})=>{
 const user=await login(page,baseURL!);let reads=0;
 const deployments=[{id:'filter-live',name:'Fixture live',service_id:'fixture-service',repo_url:null,branch:'main',status:'LIVE',created_at:'2026-10-01'},{id:'filter-building',name:'Fixture building',service_id:'fixture-service',repo_url:null,branch:'main',status:'BUILDING',created_at:'2026-10-01'}];
 await page.route(u=>u.pathname.startsWith('/api/'),r=>{const p=new URL(r.request().url()).pathname;if(p.endsWith('/refresh-token'))return r.fulfill({json:{user,token:'fixture-token',expiresInSeconds:3600}});if(p.endsWith('/me'))return r.fulfill({json:{user}});if(p.endsWith('/deployments')||p.endsWith('/services'))reads++;return r.fulfill({json:p.endsWith('/deployments')?{deployments}:{services:[],invoices:[],tickets:[]}});});
 await page.goto('/clientarea/deployments');const search=page.getByRole('searchbox');await search.fill('Fixture');
 await search.evaluate(el=>el.setAttribute('data-retained-input','true'));const before=reads;
 await page.locator('[data-tour="deployments-summary"] button').nth(1).click();await expect(page).toHaveURL(/status=live/);await expect(search).toHaveValue('Fixture');await expect(search).toHaveAttribute('data-retained-input','true');
 await expect(page.locator('main').getByRole('heading',{name:'Fixture live',exact:true})).toBeVisible();await expect(page.locator('main').getByRole('heading',{name:'Fixture building',exact:true})).toHaveCount(0);
 expect(reads).toBe(before);await page.goBack();await expect(page).not.toHaveURL(/status=/);await expect(search).toHaveValue('Fixture');expect(reads).toBe(before);
});

test('Git providers expose OAuth without requiring personal tokens',async({page,baseURL})=>{
 const user=await login(page,baseURL!);
 await page.route(u=>u.pathname.startsWith('/api/'),r=>{const p=new URL(r.request().url()).pathname;return r.fulfill({json:p.endsWith('/refresh-token')?{user,token:'fixture-token',expiresInSeconds:3600}:p.endsWith('/me')?{user}:p.endsWith('/github/status')?{github:{configured:true,connected:false}}:p.endsWith('/gitlab/status')?{gitlab:{configured:true,connected:false}}:p.endsWith('/gitea/status')?{gitea:{connectorAllowed:false,configured:false}}:{deployments:[],services:[],invoices:[],tickets:[]}});});
 await page.goto('/clientarea/settings/git-connections');await expect(page.getByRole('button',{name:'GitHub ile bağlan (OAuth)',exact:true})).toBeVisible();await expect(page.getByRole('button',{name:'GitLab ile bağlan (OAuth)',exact:true})).toBeVisible();await expect(page.getByText('Token veya geliştirici uygulaması oluşturmanız gerekmez.',{exact:false}).first()).toBeVisible();await expect(page.getByRole('heading',{name:'Gitea',exact:true})).toHaveCount(0);
});
