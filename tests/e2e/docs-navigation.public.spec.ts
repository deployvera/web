import {test,expect} from '@playwright/test';
for(const width of [390,1280])test(`main navigation exposes docs at ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:900});await page.emulateMedia({reducedMotion:'reduce'});
 await page.addInitScript(()=>localStorage.setItem('deployvera_measurement_consent','rejected'));
 await page.route(u=>u.pathname.startsWith('/api/'),r=>r.fulfill({json:{plans:[]}}));
 await page.goto('/tr');
 const nav=page.getByRole('navigation').first();
 if(width<1024)await nav.getByRole('button',{name:'Menüyü aç',exact:true}).click();
 const docs=nav.getByRole('link',{name:'Dokümanlar',exact:true});await expect(docs).toBeVisible();
 await docs.click();await expect(page).toHaveURL(/\/docs\/tr\/overview$/);
 await expect(page.getByRole('heading',{level:1,name:'DeployVera teknik dokümantasyonu'})).toBeVisible();
});
