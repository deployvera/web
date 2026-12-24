import {test,expect} from '@playwright/test';
test.use({bypassCSP:true,reducedMotion:'reduce'});
test('workspace requires scoped account reauthentication and supports terminal and file upload',async({page,baseURL})=>{
 const user={id:'workspace-owner',email:'fixture@example.invalid',name:'Fixture',role:'user',status:'ACTIVE',email_verified:true};
 const deployment={id:'workspace-a',name:'Workspace app',service_id:'service',repo_url:'https://github.com/example/app',branch:'main',port:4000,status:'LIVE',exposure:'PUBLIC',domain:'https://fixture.invalid',service_status:'ACTIVE',created_at:'2026-11-06'};
 const actions:any[]=[];let uploaded=false;
 await page.context().addCookies([{name:'deployvera_user',value:encodeURIComponent(JSON.stringify(user)),url:baseURL!}]);await page.addInitScript(()=>{localStorage.setItem('deployvera:panel-tour:v3','done');localStorage.setItem('deployvera_measurement_consent','rejected')});
 await page.route(u=>u.pathname.startsWith('/api/'),async route=>{
  const req=route.request(),p=new URL(req.url()).pathname;
  if(p.endsWith('/refresh-token'))return route.fulfill({json:{user,token:'fixture-token',expiresInSeconds:3600}});
  if(p.endsWith('/me'))return route.fulfill({json:{user}});
  if(p.endsWith('/account/reauth')){expect(req.postDataJSON()).toMatchObject({method:'POST',path:'/deployments/workspace-a/workspace'});return route.fulfill({json:{token:'fixture-reauth',expiresInSeconds:300}});}
  if(p.endsWith('/workspace')){
   const body=req.postDataJSON();actions.push(body);
   if(body.action==='authorize'){expect(req.headers()['x-account-reauth']).toBe('fixture-reauth');return route.fulfill({json:{token:'a'.repeat(64),expiresInSeconds:300}});}
   expect(body.workspaceToken).toBe('a'.repeat(64));expect(body.actor).toBeUndefined();expect(body.resource).toBeUndefined();
   if(body.action==='terminalOpen')return route.fulfill({json:{session:'own-session'}});
   if(body.action==='terminalRead')return route.fulfill({json:{data:body.cursor?'':Buffer.from('fixture terminal ready\r\n').toString('base64'),cursor:24,exited:false}});
   if(body.action==='list')return route.fulfill({json:{path:body.path,root:'/app',entries:[{name:'hello.txt',kind:'file',size:5},...(uploaded?[{name:'new.txt',kind:'file',size:11}]:[])]}});
   if(body.action==='upload'){expect(body.path).toBe('new.txt');expect(Buffer.from(body.data,'base64').toString()).toBe('new content');uploaded=true;}
   return route.fulfill({json:{saved:true}});
  }
  if(p.endsWith('/workspace-a')||p.endsWith('/workspace-a/sync'))return route.fulfill({json:{deployment}});
  return route.fulfill({json:{deployments:[],services:[],commits:[],builds:[],domains:[],items:[],databases:[],options:[],quota:{used:0,limit:3},connections:[],invoices:[],tickets:[],settings:{},security:{latest:null}}});
 });
 await page.goto('/clientarea/deployments/workspace-a#container-workspace');const card=page.getByTestId('container-workspace');await expect(page.getByRole('tab',{name:'Derlemeler ve günlükler',exact:true})).toHaveAttribute('aria-selected','true');expect(await card.evaluate(el=>el.parentElement?.previousElementSibling?.getAttribute('data-testid'))).toBe('container-logs');await expect(page.getByTestId('deployment-main-column').getByTestId('container-workspace')).toHaveCount(1);await card.getByRole('button',{name:'Bağlan',exact:true}).click();expect(actions).toHaveLength(0);
 const dialog=page.getByRole('dialog');await dialog.locator('input[type=password]').fill('fixture-account-password');await dialog.getByRole('button',{name:'Doğrula ve devam et'}).click();await expect(dialog).toHaveCount(0);await expect(card.locator('.xterm')).toHaveCount(1);
 await expect.poll(()=>actions.some(a=>a.action==='terminalOpen')).toBe(true);
 await card.locator('.xterm-helper-textarea').focus();await page.keyboard.type('pwd');await page.keyboard.press('Enter');await expect.poll(()=>actions.filter(a=>a.action==='terminalWrite').map(a=>a.data).join('')).toContain('pwd');
 await card.getByRole('button',{name:'Dosya yöneticisi',exact:true}).click();await expect(card.getByText('hello.txt',{exact:true})).toBeVisible();await expect.poll(()=>actions.some(a=>a.action==='terminalClose')).toBe(true);
 await card.locator('input[type=file]').setInputFiles({name:'new.txt',mimeType:'text/plain',buffer:Buffer.from('new content')});await expect(card.getByText('new.txt',{exact:true})).toBeVisible();
 await card.getByRole('button',{name:'Sil: hello.txt',exact:true}).click();await expect(page.getByRole('dialog')).toBeVisible();expect(actions.some(a=>a.action==='delete')).toBe(false);await page.keyboard.press('Escape');
 await page.setViewportSize({width:390,height:844});await card.scrollIntoViewIfNeeded();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await card.getByRole('button',{name:'Bağlantıyı kapat',exact:true}).click();await expect(card.getByRole('button',{name:'Bağlan',exact:true})).toBeVisible();
});
test('workspace shows a clear reason and a disabled button when the API reports no workspace broker',async({page,baseURL})=>{
 const user={id:'workspace-owner',email:'fixture@example.invalid',name:'Fixture',role:'user',status:'ACTIVE',email_verified:true};
 const deployment={id:'workspace-b',name:'Workspace app',service_id:'service',repo_url:'https://github.com/example/app',branch:'main',port:4000,status:'LIVE',exposure:'PUBLIC',domain:'https://fixture.invalid',service_status:'ACTIVE',workspace_broker_configured:false,created_at:'2026-11-06'};
 await page.context().addCookies([{name:'deployvera_user',value:encodeURIComponent(JSON.stringify(user)),url:baseURL!}]);await page.addInitScript(()=>{localStorage.setItem('deployvera:panel-tour:v3','done');localStorage.setItem('deployvera_measurement_consent','rejected')});
 await page.route(u=>u.pathname.startsWith('/api/'),async route=>{
  const p=new URL(route.request().url()).pathname;
  if(p.endsWith('/refresh-token'))return route.fulfill({json:{user,token:'fixture-token',expiresInSeconds:3600}});
  if(p.endsWith('/me'))return route.fulfill({json:{user}});
  if(p.endsWith('/workspace-b')||p.endsWith('/workspace-b/sync'))return route.fulfill({json:{deployment}});
  return route.fulfill({json:{deployments:[],services:[],commits:[],builds:[],domains:[],items:[],databases:[],options:[],quota:{used:0,limit:3},connections:[],invoices:[],tickets:[],settings:{},security:{latest:null}}});
 });
 await page.goto('/clientarea/deployments/workspace-b#container-workspace');const card=page.getByTestId('container-workspace');
 await expect(card.getByRole('button',{name:'Bağlan',exact:true})).toBeDisabled();
 const reason=card.getByTestId('workspace-unavailable');await expect(reason).toContainText('henüz etkinleştirilmemiştir');
 await expect(reason).not.toContainText(/vera|veyra/i);
});
