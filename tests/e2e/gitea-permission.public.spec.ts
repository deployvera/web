import {test,expect} from '@playwright/test';
for(const allowed of [false,true])test(`Gitea is ${allowed?'available':'absent'} according to account permission`,async({page,baseURL})=>{
 const user={id:'fixture-user',email:'fixture@example.invalid',name:'Fixture',role:'user',status:'ACTIVE',email_verified:true};
 await page.context().addCookies([{name:'deployvera_user',value:encodeURIComponent(JSON.stringify(user)),url:baseURL!}]);
 await page.addInitScript(()=>{localStorage.setItem('deployvera:panel-tour:v3','done');localStorage.setItem('deployvera_measurement_consent','rejected');});
 await page.route(u=>u.pathname.startsWith('/api/'),r=>{const p=new URL(r.request().url()).pathname;
 if(p.endsWith('/refresh-token'))return r.fulfill({json:{user,token:'fixture-token',expiresInSeconds:3600}});
 if(p.endsWith('/me'))return r.fulfill({json:{user}});
 if(p.endsWith('/gitea/status'))return r.fulfill({json:{gitea:{connectorAllowed:allowed,configured:true,connected:false,personalTokenAvailable:true}}});
 return r.fulfill({json:{services:[{id:'service',plan_id:'container-free',plan_kind:'CONTAINER',status:'ACTIVE',plan_name:'Free',max_deployments:1,deployment_count:0}],deployments:[],github:{configured:true,connected:false},gitlab:{configured:true,connected:false},items:[],sessions:[]}});
 });
 await page.goto('/clientarea/deployments/new?gitea=connected');
 await expect(page.getByRole('button',{name:'Herkese açık depo',exact:true})).toBeVisible();
 await expect(page.getByRole('button',{name:'Gitea deposu',exact:true})).toHaveCount(allowed?1:0);
 if(!allowed)await expect(page.locator('main')).not.toContainText(/Gitea/i);
 if(!allowed)await expect(page.locator('main')).not.toContainText(/Gitea/i);
});
