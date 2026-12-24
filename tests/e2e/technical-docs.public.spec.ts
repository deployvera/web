import {test,expect} from '@playwright/test';

test('technical reference is readable without JavaScript or sign-in',async({browser,baseURL})=>{
 const context=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844}});
 const page=await context.newPage();const response=await page.goto(baseURL+'/docs/en/overview');expect(response?.status()).toBe(200);
 await expect(page.getByRole('heading',{level:1,name:'DeployVera technical documentation'})).toBeVisible();
 await expect(page).toHaveTitle('DeployVera technical documentation — DeployVera Docs');
 await expect(page.locator('main')).toContainText('no automatic traffic-based idle sleep');
 await expect(page.locator('main')).toContainText('restore a backup file');
 await expect(page.locator('main')).toContainText('separate database quota');
 await expect(page.locator('html')).toHaveAttribute('lang','en');
 await context.close();
});

test('machine-readable references state actual database availability and backup limitations',async({request})=>{
 const facts=await request.get('/docs/platform.json');expect(facts.status()).toBe(200);expect(facts.headers()['content-type']).toContain('application/json');const body=await facts.json();
 expect(body.runtime.automaticIdleSleep).toBe(false);expect(body.postgresql.availability).toBe('available');expect(body.backups.selfServiceBackupDownload).toBe(true);expect(body.backups.selfServiceBackupDownloadEngines).toEqual(['postgresql']);expect(body.backups.selfServiceRestoreEngines).toEqual(['postgresql']);expect(body.backups.scheduledBackup.redis).toBe(false);
 const md=await request.get('/docs/en/backups.md');expect(md.status()).toBe(200);expect(md.headers()['content-type']).toContain('text/markdown');const text=await md.text();expect(text).toMatch(/^# Backups, exports and restoration\n\n/);expect(text).toContain('## Current customer-panel scope');expect(text).not.toContain('<html');
 const full=await request.get('/llms-full.txt');expect(full.status()).toBe(200);expect(await full.text()).toContain('DATABASE_URL');
 const index=await request.get('/llms.txt');expect(await index.text()).toContain('/docs/platform.json');
 expect((await request.get('/docs/en/not-a-document.md')).status()).toBe(404);
});

test('docs search and language navigation work without refetching platform data',async({page})=>{
 const trackingReads:string[]=[];page.on('request',r=>{if(/google-analytics|googletagmanager|\/journey(?:\/|$)/.test(r.url()))trackingReads.push(r.url())});
 const platformReads:string[]=[];page.on('request',r=>{if(new URL(r.url()).pathname.startsWith('/api/managed-databases'))platformReads.push(r.url())});
 await page.goto('/docs/tr/overview');await page.getByRole('searchbox',{name:'Dokümanlarda ara'}).fill('geri yükleme');
 const sidebar=page.getByRole('complementary');await expect(sidebar.getByRole('link',{name:'Yedekler, dışarı aktarma ve geri yükleme',exact:true})).toBeVisible();
 await sidebar.getByRole('link',{name:'Yedekler, dışarı aktarma ve geri yükleme',exact:true}).click();await expect(page).toHaveURL(/\/docs\/tr\/backups$/);
 await page.locator('header').getByRole('link',{name:'English'}).click();await expect(page.getByRole('heading',{level:1,name:'Backups, exports and restoration'})).toBeVisible();expect(platformReads).toEqual([]);expect(trackingReads).toEqual([]);await expect(page.getByRole('complementary',{name:'Measurement preference'})).toHaveCount(0);
});

for(const width of [320,390,1280])test(`technical documentation fits ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:900});await page.goto('/docs/en/quickstart');await expect(page.getByRole('heading',{level:1})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 if(width===1280||width===320)await page.screenshot({path:`/tmp/deployvera-docs-${width}.png`,fullPage:true});
});

test('compose migration guide is published in both languages, as markdown and in the machine-readable facts',async({page,request})=>{
 await page.goto('/docs/tr/compose-migration');
 await expect(page.getByRole('heading',{level:1,name:"Compose projesini DeployVera'ya uyarla"})).toBeVisible();
 await expect(page.getByRole('heading',{name:'Docker Compose şu an desteklenmiyor'})).toBeVisible();
 await expect(page.getByText('yönetilen Redis',{exact:false}).first()).toBeVisible();
 await page.goto('/docs/en/compose-migration');
 await expect(page.getByRole('heading',{level:1,name:'Adapt a Compose project to DeployVera'})).toBeVisible();
 const markdown=await request.get('/docs/en/compose-migration.md');expect(markdown.ok()).toBe(true);expect(await markdown.text()).toContain('depends_on');
 const facts=await (await request.get('/docs/platform.json')).json();
 expect(facts.dockerCompose.selfServiceSupported).toBe(false);expect(facts.managedDatabases.engines).toContain('redis');expect(facts.managedDatabases.redisPersistenceGuaranteed).toBe(false);
 const full=await (await request.get('/llms-full.txt')).text();expect(full).toContain('Adapt a Compose project to DeployVera');
});

test('plain HTML guide never suggests publishing the repository root',async({page,request})=>{
 await page.goto('/docs/tr/static-html');
 await expect(page.getByRole('heading',{level:1,name:'Düz HTML sitesi yayınla'})).toBeVisible();
 await expect(page.locator('main')).toContainText('/public');
 await page.goto('/docs/en/static-html');
 await expect(page.getByRole('heading',{level:1,name:'Deploy a plain HTML site'})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 const md=await request.get('/docs/en/static-html.md');expect(md.status()).toBe(200);const text=await md.text();
 expect(text).toContain('FROM nginx:alpine');expect(text).toContain('`/public`');
 expect(await (await request.get('/llms.txt')).text()).toContain('/docs/en/static-html');
 expect(await (await request.get('/docs/llms.txt')).text()).toContain('/docs/en/static-html.md');
 expect(await (await request.get('/sitemap.xml')).text()).toContain('/docs/tr/static-html');
});
