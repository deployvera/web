import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

 assert.equal(quickSetupPrice('TRY'),1799);
 assert.equal(quickSetupPrice('USD'),49);
 assert.equal(quickSetupPrice('EUR'),49);
});
test('hint links to the setup package list, and that list has the matching anchor',async()=>{
 assert.equal(SETUP_PACKAGES_HREF,'/docker#setup-packages');
 const src=await readFile(new URL('../../app/components/setup-packages.tsx',import.meta.url),'utf8');
 assert.match(src,/id="setup-packages"/);
});
 const home=await readFile(new URL('../../app/landing/nova/nova-home.tsx',import.meta.url),'utf8');
 const slider=await readFile(new URL('../../app/playful/resource-slider.tsx',import.meta.url),'utf8');
 assert.match(slider,/!isFree && <SetupHint/);
});
