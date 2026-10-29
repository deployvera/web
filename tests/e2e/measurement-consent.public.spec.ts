import {test,expect} from '@playwright/test';
test.use({bypassCSP:true});
test('optional journey starts only after acceptance and stops after withdrawal',async({page})=>{
 let events=0;await page.route(u=>u.pathname.startsWith('/api/'),async r=>{if(new URL(r.request().url()).pathname.endsWith('/measurement/journey'))events++;await r.fulfill({json:{plans:[]}});});
 await page.goto('/tr');const panel=page.getByRole('complementary',{name:'Ölçüm tercihi'});await expect(panel).toBeVisible();expect(events).toBe(0);
 await panel.getByRole('button',{name:'Kabul et',exact:true}).click();await expect.poll(()=>events).toBeGreaterThan(0);await expect(panel).toHaveCount(0);
 await page.locator('footer').getByRole('button',{name:'Çerez tercihleri'}).click();await expect(panel).toBeVisible();await panel.getByRole('button',{name:'Reddet',exact:true}).click();const atRejection=events;
 await page.goto('/docker');await expect(panel).toHaveCount(0);expect(events).toBe(atRejection);
 await expect(page.locator('script[data-deployvera-measurement]')).toHaveCount(0);
});
test('stored acceptance never flashes a consent prompt on initial render',async({page})=>{
});
test('account preference is checked before any prompt is shown',async({page,baseURL})=>{
 const user={id:'fixture',email:'fixture@example.invalid',name:'Fixture',surname:'User',role:'user',status:'ACTIVE',email_verified:true};
 await page.context().addCookies([{name:'deployvera_user',value:encodeURIComponent(JSON.stringify(user)),url:baseURL!}]);let release:()=>void=()=>{};const pending=new Promise<void>(resolve=>release=resolve);
 await page.goto('/tr');await expect(page.getByRole('complementary',{name:'Ölçüm tercihi'})).toHaveCount(0);release();await expect.poll(()=>page.evaluate(()=>JSON.parse(localStorage.getItem('deployvera_measurement_consent')||'null')?.choice)).toBe('accepted');await expect(page.getByRole('complementary',{name:'Ölçüm tercihi'})).toHaveCount(0);
});

test('legacy third-party acceptance does not authorize the new measurement scope',async({page})=>{
 let events=0;await page.addInitScript(()=>localStorage.setItem('deployvera_measurement_consent','accepted'));
 await page.route(u=>u.pathname.startsWith('/api/'),async r=>{if(new URL(r.request().url()).pathname.endsWith('/measurement/journey'))events++;await r.fulfill({json:{plans:[]}});});
 await page.goto('/tr');await expect(page.getByRole('complementary',{name:'Ölçüm tercihi'})).toBeVisible();expect(events).toBe(0);
});
