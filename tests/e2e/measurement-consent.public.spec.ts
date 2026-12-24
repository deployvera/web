import {test,expect} from '@playwright/test';
test.use({bypassCSP:true});
test('optional journey starts only after acceptance and stops after withdrawal',async({page})=>{
 let events=0;await page.route(u=>u.pathname.startsWith('/api/'),async r=>{if(new URL(r.request().url()).pathname.endsWith('/measurement/journey'))events++;await r.fulfill({json:{plans:[]}});});
 await page.goto('/tr');const panel=page.getByRole('complementary',{name:'Ölçüm tercihi'});await expect(panel).toBeVisible();expect(events).toBe(0);
 await expect(panel.getByRole('heading',{name:'Çerezlere izin veriyor musunuz?'})).toBeVisible();await expect(panel.locator('h2 + p + p')).toContainText('ürünü geliştirmek için');await expect(panel.locator('h2 + p + p')).not.toContainText('20');
 await panel.getByText('Ayrıntılar: tam olarak neyi ölçüyoruz?').click();await expect(panel.locator('ol li')).toHaveCount(25);await expect(panel).toContainText('25 aşamada yalnızca işlem türü, sonucu ve süresi ölçülür');
 await panel.getByRole('button',{name:'Kabul et',exact:true}).click();await expect.poll(()=>events).toBeGreaterThan(0);await expect(panel).toHaveCount(0);
 await page.locator('footer').getByRole('button',{name:'Çerez tercihleri'}).click();await expect(panel).toBeVisible();await panel.getByRole('button',{name:'Reddet',exact:true}).click();const atRejection=events;
 await page.goto('/docker');await expect(panel).toHaveCount(0);expect(events).toBe(atRejection);
 expect(await page.evaluate(()=>sessionStorage.getItem('deployvera_attribution'))).not.toBeNull();expect(await page.evaluate(()=>sessionStorage.getItem('deployvera_journey_session_v1'))).toBeNull();expect(await page.evaluate(()=>localStorage.getItem('deployvera_journey_last_visit'))).toBeNull();expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('deployvera_measurement_consent')||'null')?.choice)).toBe('rejected');
 await expect(page.locator('script[data-deployvera-measurement]')).toHaveCount(0);
});
test('stored acceptance never flashes a consent prompt on initial render',async({page})=>{
 await page.addInitScript(()=>{localStorage.setItem('deployvera_measurement_consent',JSON.stringify({choice:'accepted',policyVersion:'measurement-2026-12-08'}));(window as any).consentFlashes=0;new MutationObserver(()=>{if(document.querySelector('.measurement-choice'))(window as any).consentFlashes++;}).observe(document,{childList:true,subtree:true});});
 await page.route(u=>u.pathname.startsWith('/api/'),r=>r.fulfill({json:{plans:[]}}));await page.goto('/tr');await expect(page.getByRole('heading',{name:'Bilgisayarı kapatınca müşterinin botu da mı susuyor?'})).toBeVisible();expect(await page.evaluate(()=>(window as any).consentFlashes)).toBe(0);
});
test('account preference is checked before any prompt is shown',async({page,baseURL})=>{
 const user={id:'fixture',email:'fixture@example.invalid',name:'Fixture',surname:'User',role:'user',status:'ACTIVE',email_verified:true};
 await page.context().addCookies([{name:'deployvera_user',value:encodeURIComponent(JSON.stringify(user)),url:baseURL!}]);let release:()=>void=()=>{};const pending=new Promise<void>(resolve=>release=resolve);
 await page.route(u=>u.pathname.startsWith('/api/'),async r=>{const p=new URL(r.request().url()).pathname;if(p.endsWith('/measurement/consent')&&r.request().method()==='GET'){await pending;return r.fulfill({json:{choice:'accepted',policyVersion:'measurement-2026-12-08'}});}return r.fulfill({json:p.endsWith('/refresh-token')?{user,token:'fixture',expiresInSeconds:3600}:p.endsWith('/me')?{user}:{plans:[]}});});
 await page.goto('/tr');await expect(page.getByRole('complementary',{name:'Ölçüm tercihi'})).toHaveCount(0);release();await expect.poll(()=>page.evaluate(()=>JSON.parse(localStorage.getItem('deployvera_measurement_consent')||'null')?.choice)).toBe('accepted');await expect(page.getByRole('complementary',{name:'Ölçüm tercihi'})).toHaveCount(0);
});

test('legacy third-party acceptance does not authorize the new measurement scope',async({page})=>{
 let events=0;await page.addInitScript(()=>localStorage.setItem('deployvera_measurement_consent','accepted'));
 await page.route(u=>u.pathname.startsWith('/api/'),async r=>{if(new URL(r.request().url()).pathname.endsWith('/measurement/journey'))events++;await r.fulfill({json:{plans:[]}});});
 await page.goto('/tr');await expect(page.getByRole('complementary',{name:'Ölçüm tercihi'})).toBeVisible();expect(events).toBe(0);
});
