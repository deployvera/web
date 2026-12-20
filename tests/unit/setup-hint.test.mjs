import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {quickSetupPrice,primarySetupPrice,SETUP_PACKAGES_HREF,SETUP_PACKAGES,PRIMARY_SETUP_ID} from '../../app/data/setup-packages.ts';

test('setup hint shows the primary Go-live offer with the amount from the setup package table',()=>{
 assert.equal(PRIMARY_SETUP_ID,'golive');
 for(const c of ['TRY','USD','EUR']) assert.equal(primarySetupPrice(c),SETUP_PACKAGES.find(p=>p.id==='golive').prices[c]);
});
test('cheapest setup package price is still computed from the table, never converted setup package in each currency, never a converted price',()=>{
 assert.equal(quickSetupPrice('TRY'),1799);
 assert.equal(quickSetupPrice('USD'),49);
 assert.equal(quickSetupPrice('EUR'),49);
});
test('hint links to the setup package list, and that list has the matching anchor',async()=>{
 assert.equal(SETUP_PACKAGES_HREF,'/docker#setup-packages');
 const src=await readFile(new URL('../../app/components/setup-packages.tsx',import.meta.url),'utf8');
 assert.match(src,/id="setup-packages"/);
});
test('the resource slider shows the setup hint; the simplified homepage leaves it to the pricing page',async()=>{
 const home=await readFile(new URL('../../app/landing/nova/nova-home.tsx',import.meta.url),'utf8');
 const slider=await readFile(new URL('../../app/playful/resource-slider.tsx',import.meta.url),'utf8');
 assert.doesNotMatch(home,/SetupHint/);
 assert.match(slider,/!isFree && <SetupHint/);
});
