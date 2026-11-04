import{test,expect}from'@playwright/test';
test.use({bypassCSP:true,reducedMotion:'reduce',viewport:{width:390,height:844}});
test('database copy provides a complete URI after reauthentication with clear DATABASE_URL instructions',async({page,baseURL})=>{
 const user={id:'fixture-user',email:'fixture@example.invalid',role:'user',name:'Fixture',status:'ACTIVE',email_verified:true};const uri='postgresql://fixture:p%40ss@dv-fixture-pg:5432/app';let reads=0;
 await page.context().addCookies([{name:'deployvera_user',value:encodeURIComponent(JSON.stringify(user)),url:baseURL!}]);await page.addInitScript(()=>{localStorage.setItem('deployvera_measurement_consent','rejected');localStorage.setItem('deployvera:panel-tour:v3','done');Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async(value:string)=>{(window as any).__copiedDatabase=value}}})});
 await page.route(u=>u.pathname.startsWith('/api/'),async r=>{const path=new URL(r.request().url()).pathname;
 if(path.endsWith('/refresh-token'))return r.fulfill({json:{user,token:'fixture-token',expiresInSeconds:3600}});if(path.endsWith('/me'))return r.fulfill({json:{user}});
 if(path.endsWith('/account/reauth'))return r.fulfill({json:{token:'fixture-reauth',expiresInSeconds:300}});
 if(path.endsWith('/fixture-pg/connection')){reads++;expect(r.request().headers()['x-account-reauth']).toBe('fixture-reauth');return r.fulfill({json:{uri,variable:'DATABASE_URL'}})}
 if(path.endsWith('/managed-databases'))return r.fulfill({json:{databases:[{id:'fixture-pg',service_id:'service',service_label:'Fixture',engine:'POSTGRESQL',name:'Example database',database_name:'app',status:'RUNNING',service_status:'ACTIVE',internal_endpoint:{host:'dv-fixture-pg',port:5432,address:'dv-fixture-pg:5432',scope:'SERVICE'}}],quotaPerService:3}});
 return r.fulfill({json:{services:[],connections:[],deployments:[],invoices:[],tickets:[]}})});
 await help.getByRole('button',{name:'Tam bağlantıyı kopyala',exact:true}).click();expect(reads).toBe(0);const dialog=page.getByRole('dialog');await dialog.locator('input[type=password]').fill('fixture-account-password');await dialog.getByRole('button',{name:'Doğrula ve devam et'}).click();await expect(help.getByRole('status')).toContainText('DATABASE_URL');expect(await page.evaluate(()=>(window as any).__copiedDatabase)).toBe(uri);expect(reads).toBe(1);await expect(page.getByText(uri,{exact:true})).toHaveCount(0);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
