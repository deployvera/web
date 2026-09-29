import assert from 'node:assert/strict';
import test from 'node:test';
import { cachedRead, clearReadCache, readCacheTtl } from '../../app/api/read-cache.ts';

test('read cache shares requests, expires and keeps session keys separate', async t => {
  clearReadCache();
  let now=1000, calls=0;
  t.mock.method(Date, 'now', () => now);
  const read=async()=>++calls;
  assert.deepEqual(await Promise.all([cachedRead('user-a:/services',10,read),cachedRead('user-a:/services',10,read)]),[1,1]);
  assert.equal(await cachedRead('user-a:/services',10,read),1);
  assert.equal(await cachedRead('user-b:/services',10,read),2);
  now+=11;
  assert.equal(await cachedRead('user-a:/services',10,read),3);
});

test('invalidation does not let an old in-flight response repopulate the cache', async () => {
  clearReadCache();
  let finish;
  const old=cachedRead('session:/services',1000,()=>new Promise(resolve=>{finish=resolve;}));
  clearReadCache();
  assert.equal(await cachedRead('session:/services',1000,async()=> 'new'), 'new');
  finish('old');
  await old;
  assert.equal(await cachedRead('session:/services',1000,async()=> 'unexpected'), 'new');
  clearReadCache();
  await assert.rejects(cachedRead('bad',1000,async()=> {throw Error('offline');}));
  assert.equal(await cachedRead('bad',1000,async()=> 'retry'), 'retry');
});

test('only selected read-only catalog and list endpoints are cached', () => {
  assert.equal(readCacheTtl('/plans?currency=USD',false),30000);
  assert.equal(readCacheTtl('/services',true),10000);
  for(const path of ['/services/secret/credentials','/me','/mfa','/sessions','/account/reauth','/deployments','/admin/services','/managed-databases'])assert.equal(readCacheTtl(path,true),0);
  assert.equal(readCacheTtl('/services',false),0);
});
