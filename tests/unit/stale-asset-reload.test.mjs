import test from 'node:test';
import assert from 'node:assert/strict';
import {claimReload,RELOAD_COOLDOWN_MS} from '../../app/stale-asset-reload.ts';

const memory=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v))};};

test('first stale-asset failure reloads, a second one within the cooldown does not',()=>{
 const store=memory();
 assert.equal(claimReload(store,1_000),true);
 assert.equal(claimReload(store,1_000+RELOAD_COOLDOWN_MS-1),false);
});
test('a later failure after the cooldown may reload again',()=>{
 const store=memory();
 claimReload(store,0);
 assert.equal(claimReload(store,RELOAD_COOLDOWN_MS),true);
});
test('a corrupt stored value does not block the reload forever',()=>{
 const store=memory();store.setItem('deployvera:stale-asset-reload','garbage');
 assert.equal(claimReload(store,5),true);
});
test('marketing HTML must be revalidated, never reused by time (stale page would request deleted /assets after a deploy)',async()=>{
 const {readFile}=await import('node:fs/promises');
 const src=await readFile(new URL('../../app/entry.server.tsx',import.meta.url),'utf8');
 assert.match(src,/"Cache-Control", "private, no-cache"/);
 assert.doesNotMatch(src,/private, max-age=/);
 const root=await readFile(new URL('../../app/root.tsx',import.meta.url),'utf8');
 assert.match(root,/installStaleAssetReload\(\);/);
});
