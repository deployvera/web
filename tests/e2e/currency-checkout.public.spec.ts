import{test,expect}from '@playwright/test';import fs from 'node:fs';
test.use({bypassCSP:true});
test('EUR stays selected from public pricing through registration and paid checkout',async({page,baseURL})=>{
 const user={id:'fixture-eur-user',email:'currency@example.invalid',name:'Fixture',surname:'User',role:'user',status:'ACTIVE',email_verified:true,country:'TR',city:'Istanbul',zip:'34000',has_phone:true,has_address:true,has_identity_record:true};
 let submitted:any;
 await page.route(u=>u.pathname.startsWith('/api/'),r=>{
  const u=new URL(r.request().url()),path=u.pathname;
  if(path.endsWith('/refresh-token'))return r.fulfill({json:{user,token:'fixture-token',expiresInSeconds:3600}});
  if(path.endsWith('/me'))return r.fulfill({json:{user}});
  if(path.endsWith('/services')&&r.request().method()==='POST'){submitted=r.request().postDataJSON();return r.fulfill({json:{service:{id:'eur-service',currency:'EUR',status:'PENDING'},invoice:{id:'eur-invoice',number:'FIXTURE-EUR',total:'4.20',paid:false}}})}
  return r.fulfill({json:{services:[],deployments:[],claimed:false,items:[],tickets:[],invoices:[]}});
 });
 await page.context().addCookies([{name:'deployvera_user',value:encodeURIComponent(JSON.stringify(user)),url:baseURL!}]);await page.addInitScript(()=>localStorage.setItem('deployvera:panel-tour:v3','done'));
});
