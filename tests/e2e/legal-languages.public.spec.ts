import {test,expect} from '@playwright/test';
import {LEGAL_DOCUMENTS} from '../../app/legal/documents';
import {LEGAL_TRANSLATIONS} from '../../app/legal/translations';
for(const lang of ['tr','en','de','fr','zh'] as const)test(`all ten legal documents provide complete ${lang} content`,async({page,baseURL})=>{
 test.setTimeout(60000);
 await page.context().addCookies([{name:'deployvera_lang',value:lang,url:baseURL!}]);
 await page.addInitScript(()=>localStorage.setItem('deployvera_measurement_consent','rejected'));
 for(const doc of LEGAL_DOCUMENTS){
  const response=await page.goto(`/legal/${doc.slug}`);expect(response?.status()).toBe(200);
  const rows=lang==='tr'?doc.sections:LEGAL_TRANSLATIONS[lang][doc.slug];const article=page.locator(`[data-legal-document="${doc.slug}"]`);
  await expect(article).toHaveAttribute('lang',lang);
  await expect(article.locator('section h2')).toHaveText(rows.map(s=>s.heading));
  await expect(article.locator('section p')).toHaveText(rows.flatMap(s=>s.body??[]));
  await expect(article.locator('section li span')).toHaveText(rows.flatMap(s=>s.list??[]));
  if(lang!=='tr')await expect(article).not.toContainText(/Eylül|E-posta:|Taraflar ve Konu|Sözleşmenin konusu/);
 }
 await page.setViewportSize({width:390,height:844});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
test('changing the site language updates the full legal text without leaving the document',async({page,baseURL})=>{
 await page.context().addCookies([{name:'deployvera_lang',value:'tr',url:baseURL!}]);
 await page.goto('/legal/terms-of-service');
 await page.getByRole('button',{name:'Dil',exact:true}).click();await page.getByRole('option',{name:'English',exact:true}).click();
 await expect(page.locator('article section h2').first()).toHaveText('1. Parties and Subject');await expect(page.locator('article')).toHaveAttribute('lang','en');
 expect(new URL(page.url()).pathname).toBe('/legal/terms-of-service');
});
