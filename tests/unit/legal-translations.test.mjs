import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {createHash} from 'node:crypto';
import {COMPANY,LEGAL_DOCUMENTS} from '../../app/legal/documents.ts';
import {s} from '../../app/legal/translations/section.ts';
import {LEGAL_POLICY_VERSION} from '../../app/legal/policy-manifest.ts';
const numbers=text=>(text.match(/\d+(?:[.,]\d+)?/g)??[]).map(n=>n.replace(',','.'));
test('translations retain the accepted Turkish original and policy version',()=>{
 const hash=createHash('sha256').update(JSON.stringify(LEGAL_DOCUMENTS.map(d=>({slug:d.slug,sections:d.sections})))).digest('hex');
 // A changed original needs a translation review, not a silent stale fallback.
 assert.equal(hash,'e46cd35bf48f58c41a963a4add06fa7ff76f3378312dfbea25c28a6c5e59dbc7');
 assert.equal(LEGAL_POLICY_VERSION,'legal-cc2277368dd4548c');
});
for(const lang of ['en','de','fr','zh'])test(`every ${lang} legal document retains all clauses, paragraphs, bullets and numbers`,()=>{
 const source=readFileSync(new URL(`../../app/legal/translations/${lang}.ts`,import.meta.url),'utf8').replace(/^import .*;\n/gm,'').replace('export default','').trim().replace(/;$/,'');
 const translated=runInNewContext(`(${source})`,{C:COMPANY,s});
 assert.deepEqual(Object.keys(translated).sort(),LEGAL_DOCUMENTS.map(d=>d.slug).sort());
 for(const doc of LEGAL_DOCUMENTS){const rows=translated[doc.slug];assert.equal(rows.length,doc.sections.length,doc.slug);
  doc.sections.forEach((original,i)=>{const row=rows[i];assert.notEqual(row.heading,original.heading);assert.ok(row.heading.startsWith(`${i+1}.`));
   for(const key of ['body','list']){assert.equal(row[key]?.length??0,original[key]?.length??0,`${doc.slug}/${i}/${key}`);original[key]?.forEach((text,j)=>{assert.ok(row[key][j].length>8);assert.deepEqual(numbers(row[key][j]),numbers(text),`${doc.slug}/${i}/${key}/${j}`);});}
  });
 }
});
