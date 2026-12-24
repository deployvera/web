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
 await page.goto('/clientarea/databases');const help=page.getByRole('region',{name:'Uygulamaya bağla'});await help.getByRole('button',{name:'Adım adım açıklama'}).click();await expect(help).toContainText('DATABASE_URL ortam değişkenine yapıştırın');await expect(help).toContainText('Ad alanına DATABASE_URL');await expect(help).toContainText('Değer alanına');await expect(help).toContainText('Başına http:// veya https:// eklemeyin');await expect(page.getByText('dv-fixture-pg:5432',{exact:true})).not.toBeVisible();
 await help.getByRole('button',{name:'Tam bağlantıyı kopyala',exact:true}).click();expect(reads).toBe(0);const dialog=page.getByRole('dialog');await dialog.locator('input[type=password]').fill('fixture-account-password');await dialog.getByRole('button',{name:'Doğrula ve devam et'}).click();await expect(help.getByRole('status')).toContainText('DATABASE_URL');expect(await page.evaluate(()=>(window as any).__copiedDatabase)).toBe(uri);expect(reads).toBe(1);await expect(page.getByText(uri,{exact:true})).toHaveCount(0);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test('Redis databases explain REDIS_URL, hide browser management and can be created from the engine list',async({page,baseURL})=>{
 const user={id:'fixture-user',email:'fixture@example.invalid',role:'user',name:'Fixture',status:'ACTIVE',email_verified:true};let created:any=null;
 await page.context().addCookies([{name:'deployvera_user',value:encodeURIComponent(JSON.stringify(user)),url:baseURL!}]);await page.addInitScript(()=>{localStorage.setItem('deployvera_measurement_consent','rejected');localStorage.setItem('deployvera:panel-tour:v3','done')});
 await page.route(u=>u.pathname.startsWith('/api/'),async r=>{const path=new URL(r.request().url()).pathname;
 if(path.endsWith('/refresh-token'))return r.fulfill({json:{user,token:'fixture-token',expiresInSeconds:3600}});if(path.endsWith('/me'))return r.fulfill({json:{user}});
 if(path.endsWith('/managed-databases')&&r.request().method()==='POST'){created=r.request().postDataJSON();return r.fulfill({json:{database:{id:'new-redis',service_id:'service',engine:'REDIS',name:created.name,database_name:'cache',status:'PROVISIONING',service_status:'ACTIVE',internal_endpoint:null}}})}
 if(path.endsWith('/managed-databases'))return r.fulfill({json:{databases:[{id:'fixture-redis',service_id:'service',service_label:'Fixture',engine:'REDIS',name:'Session cache',database_name:'session_cache',status:'RUNNING',service_status:'ACTIVE',internal_endpoint:{host:'dv-fixture-redis',port:6379,address:'dv-fixture-redis:6379',scope:'SERVICE'}}],quotaPerService:3}});
 if(path.endsWith('/services'))return r.fulfill({json:{services:[{id:'service',label:'Fixture',status:'ACTIVE',plan_id:'container-basic',plan_name:{tr:'Starter',en:'Starter'},plan_kind:'CONTAINER'}]}});
 return r.fulfill({json:{services:[],connections:[],deployments:[],invoices:[],tickets:[]}})});
 await page.goto('/clientarea/databases');
 await expect(page.getByText('Redis · session_cache')).toBeVisible();
 const help=page.getByRole('region',{name:'Uygulamaya bağla'});
 await help.getByRole('button',{name:'Adım adım açıklama'}).click();await expect(help).toContainText('REDIS_URL ortam değişkenine yapıştırın');await expect(help).toContainText('Ad alanına REDIS_URL');await expect(help).not.toContainText('DATABASE_URL');await expect(help).toContainText('redis://default:PASSWORD@HOST:6379/0');
 await expect(page.getByRole('button',{name:'Yönet'})).toHaveCount(0);
 await page.goto('/clientarea/databases?create=1');
 await expect(page.locator('select option[value="REDIS"]')).toHaveText('Redis');
});
