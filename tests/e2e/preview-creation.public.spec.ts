import {test,expect} from '@playwright/test';
test.use({bypassCSP:true,reducedMotion:'reduce'});
test('customer chooses an initial preview password; invalid input cannot create a deployment',async({page,baseURL})=>{
 const user={id:'fixture-user',email:'fixture@example.invalid',name:'Fixture',role:'user',status:'ACTIVE',email_verified:true};
 const service={id:'fixture-service',plan_id:'container-basic',plan_kind:'CONTAINER',status:'ACTIVE',plan_name:'Studio',max_deployments:1,app_quota:1,deployment_count:0};
 const requests:any[]=[];
 await page.context().addCookies([{name:'deployvera_user',value:encodeURIComponent(JSON.stringify(user)),url:baseURL!}]);
 await page.addInitScript(()=>{localStorage.setItem('deployvera:panel-tour:v3','done');localStorage.setItem('deployvera_measurement_consent','rejected')});
 await page.route(u=>u.pathname.startsWith('/api/'),r=>{
  const p=new URL(r.request().url()).pathname;
  if(p.endsWith('/refresh-token'))return r.fulfill({json:{user,token:'fixture',expiresInSeconds:3600}});
  if(p.endsWith('/me'))return r.fulfill({json:{user}});
  if(p.endsWith('/gitea/status'))return r.fulfill({json:{gitea:{connectorAllowed:false}}});
  if(p.endsWith('/services/fixture-service/deployments')&&r.request().method()==='POST'){
   requests.push(r.request().postDataJSON());return r.fulfill({status:503,json:{code:'PREVIEW_AUTH_UNAVAILABLE'}});
  }
  return r.fulfill({json:{services:[service],deployments:[],github:{configured:false,connected:false},gitlab:{configured:false,connected:false},items:[],sessions:[]}});
 });
 await page.goto('/clientarea/deployments/new');await page.locator('input[type=url]').fill('https://github.com/example/repository');
 await page.getByRole('button',{name:'Devam et'}).click();
 await expect(page.getByTestId('advanced-settings')).not.toHaveAttribute('open','');
 await page.getByText('Gelişmiş ayarlar',{exact:true}).click();
 await page.getByRole('checkbox',{name:'İlk yayından itibaren şifreyle koru',exact:true}).check();
 await expect(page.getByText('Kendi şifreni belirle veya güvenli bir şifre oluştur.',{exact:true})).toBeVisible();
 const password=page.locator('input[name=previewPassword]');const next=page.getByRole('button',{name:'Devam et'});
 await password.fill('short');await next.click();await expect(page.getByRole('alert').filter({hasText:'Şifreyi ve kullanıcı adını'})).toBeVisible();expect(requests).toHaveLength(0);
 await password.fill('ş'.repeat(37));await next.click();expect(requests).toHaveLength(0);await expect(page.locator('#preview-password-rules')).toContainText('(74/72)');
 await password.fill('Customer-selected-password-longer-than-32-characters');await next.click();
 await page.getByRole('button',{name:'Dağıtımı oluştur'}).click();await expect.poll(()=>requests.length).toBe(1);
 expect(requests[0].previewAuth).toEqual({enabled:true,username:'preview',password:'Customer-selected-password-longer-than-32-characters'});
 await expect(page).toHaveURL(/\/clientarea\/deployments\/new$/);
 await expect(page.getByRole('alert').filter({hasText:'Proje şifre koruması uygulanamadı. Dağıtım başlatılmadı;'})).toBeVisible();
});
